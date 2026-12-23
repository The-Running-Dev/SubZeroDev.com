[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [ValidateNotNullOrEmpty()]
    [string]$SiteKey,

    [string]$Inbox
)

$ErrorActionPreference = 'Stop'
$generated = Join-Path $PSScriptRoot '../site/generated/contact-cloudflare'
if (-not $Inbox) {
    $previous = Join-Path $generated 'wrangler.jsonc'
    if (Test-Path -LiteralPath $previous) {
        $Inbox = (Get-Content -Raw -LiteralPath $previous | ConvertFrom-Json).vars.CONTACT_TO
    }
}
if ($Inbox -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$' -or $Inbox.EndsWith('.invalid')) {
    throw 'Pass the verified inbox address with -Inbox.'
}
if ($SiteKey -notmatch '^[A-Za-z0-9_-]+$') {
    throw 'Enter the public site key for the production Turnstile widget.'
}
if (-not $PSCmdlet.ShouldProcess('subzerodev-contact on subzerodev.com and www', 'Deploy Cloudflare Worker')) {
    return
}

$config = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'wrangler.example.jsonc') | ConvertFrom-Json
$config.main = Join-Path $PSScriptRoot 'contact.mjs'
$config.vars.CONTACT_TO = $Inbox
$config.vars.TURNSTILE_SITE_KEY = $SiteKey
$config.send_email[0].destination_address = $Inbox

$secret = Read-Host 'Turnstile secret key' -MaskInput
if ([string]::IsNullOrWhiteSpace($secret)) { throw 'Enter the production Turnstile secret key.' }
$workingDirectory = [IO.Directory]::CreateTempSubdirectory('subzerodev-contact-').FullName
$secretsFile = Join-Path $workingDirectory 'secrets.json'
$wranglerConfig = Join-Path $workingDirectory 'wrangler.json'
try {
    [IO.File]::WriteAllText($secretsFile, (@{ TURNSTILE_SECRET_KEY = $secret.Trim() } | ConvertTo-Json -Compress))
    $secret = $null
    $config | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $wranglerConfig -Encoding utf8

    npx --yes wrangler@4 deploy --config $wranglerConfig --secrets-file $secretsFile
    if ($LASTEXITCODE -ne 0) { throw "Wrangler deploy failed (exit code $LASTEXITCODE)." }
} finally {
    foreach ($path in @($secretsFile, $wranglerConfig)) {
        if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path }
    }
    [IO.Directory]::Delete($workingDirectory)
}

foreach ($origin in $config.vars.CONTACT_ORIGINS) {
    $health = Invoke-RestMethod -Uri "$origin/api/contact" -TimeoutSec 15
    if ($health.code -ne 'ready' -or $health.siteKey -cne $SiteKey) {
        throw "The contact endpoint is not ready at $origin."
    }
    Write-Host "Contact endpoint ready at $origin/api/contact"
}
