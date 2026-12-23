[CmdletBinding(SupportsShouldProcess)]
param(
    [string]$SiteKey = $env:CONTACT_TURNSTILE_SITE_KEY,
    [string]$Inbox = $env:CONTACT_INBOX,
    [ValidatePattern('^[0-9a-f]{40}$')]
    [string]$Revision,
    [switch]$NonInteractive
)

$ErrorActionPreference = 'Stop'
$generated = Join-Path $PSScriptRoot '../site/generated/contact-cloudflare'
if (-not $Inbox -and -not $NonInteractive) {
    $previous = Join-Path $generated 'wrangler.jsonc'
    if (Test-Path -LiteralPath $previous) {
        $Inbox = (Get-Content -Raw -LiteralPath $previous | ConvertFrom-Json).vars.CONTACT_TO
    }
}
if ($Inbox -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$' -or $Inbox.EndsWith('.invalid')) {
    throw 'Set CONTACT_INBOX or pass the verified address with -Inbox.'
}
if ($SiteKey -notmatch '^[A-Za-z0-9_-]+$') {
    throw 'Set CONTACT_TURNSTILE_SITE_KEY or pass -SiteKey for the production widget.'
}
if ($NonInteractive) {
    foreach ($name in 'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'CONTACT_TURNSTILE_SECRET_KEY') {
        if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) { throw "$name is required for CI deployment." }
    }
    if (-not $Revision) { throw 'Pass the release commit as -Revision for CI deployment.' }
}
if (-not $PSCmdlet.ShouldProcess('subzerodev-contact on subzerodev.com and www', 'Deploy Cloudflare Worker')) {
    return
}

$config = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'wrangler.example.jsonc') | ConvertFrom-Json
$config.main = Join-Path $PSScriptRoot 'contact.mjs'
$config.vars.CONTACT_TO = $Inbox
$config.vars.TURNSTILE_SITE_KEY = $SiteKey
if ($Revision) { $config.vars | Add-Member -NotePropertyName CONTACT_REVISION -NotePropertyValue $Revision }
$config.send_email[0].destination_address = $Inbox

$secret = $env:CONTACT_TURNSTILE_SECRET_KEY
if (-not $secret -and -not $NonInteractive) { $secret = Read-Host 'Turnstile secret key' -MaskInput }
if ([string]::IsNullOrWhiteSpace($secret)) { throw 'Enter the production Turnstile secret key.' }
$tempRoot = [IO.Path]::TrimEndingDirectorySeparator([IO.Path]::GetFullPath([IO.Path]::GetTempPath()))
$workingDirectory = [IO.Directory]::CreateTempSubdirectory('subzerodev-contact-')
if ($workingDirectory.Parent.FullName -cne $tempRoot) {
    throw 'The Wrangler working directory is outside the system temporary directory.'
}
$secretsFile = Join-Path $workingDirectory.FullName 'secrets.json'
$wranglerConfig = Join-Path $workingDirectory.FullName 'wrangler.json'
$deploymentError = $null
try {
    [IO.File]::WriteAllText($secretsFile, (@{ TURNSTILE_SECRET_KEY = $secret.Trim() } | ConvertTo-Json -Compress))
    $secret = $null
    $config | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $wranglerConfig -Encoding utf8

    npx --yes wrangler@4.176.2 deploy --config $wranglerConfig --secrets-file $secretsFile
    if ($LASTEXITCODE -ne 0) { throw "Wrangler deploy failed (exit code $LASTEXITCODE)." }
} catch {
    $deploymentError = $_
    throw
} finally {
    try {
        [IO.Directory]::Delete($workingDirectory.FullName, $true)
    } catch {
        if (-not $deploymentError) { throw }
        Write-Warning "Could not remove the temporary Wrangler directory: $($_.Exception.Message)"
    }
}

foreach ($origin in $config.vars.CONTACT_ORIGINS) {
    $ready = $false
    for ($attempt = 1; $attempt -le 6; $attempt++) {
        try {
            $health = Invoke-RestMethod -Uri "$origin/api/contact" -TimeoutSec 10 -MaximumRedirection 0
            $ready = $health.code -eq 'ready' -and $health.siteKey -ceq $SiteKey -and
                (-not $Revision -or $health.revision -ceq $Revision)
        } catch { $ready = $false }
        if ($ready) { break }
        if ($attempt -lt 6) { Start-Sleep -Seconds 5 }
    }
    if (-not $ready) { throw "The contact endpoint did not report readiness for this release at $origin." }
    Write-Host "Contact endpoint ready at $origin/api/contact"
}
