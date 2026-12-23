#requires -Version 7.6
[CmdletBinding(SupportsShouldProcess)]
param(
    [string]$ConfigPath = (Join-Path $PSScriptRoot 'contact.variables.local.json'),
    [string]$AutomationPath = (Join-Path $PSScriptRoot '..' '..' 'SubZeroDev.Automation')
)

$ErrorActionPreference = 'Stop'
$repository = 'The-Running-Dev/SubZeroDev.com'
$environment = 'production'
$syncScript = Join-Path $AutomationPath 'Sync-RepositorySecrets.ps1'
$manifest = Join-Path $PSScriptRoot '..' '.github' 'secrets.json'

if (-not (Test-Path -LiteralPath $ConfigPath -PathType Leaf)) {
    throw "Copy deploy/contact.variables.example.json to $ConfigPath and fill in the two values."
}
if (-not (Test-Path -LiteralPath $syncScript -PathType Leaf)) {
    throw 'Pass -AutomationPath with the path to your SubZeroDev.Automation checkout.'
}

$config = Get-Content -Raw -LiteralPath $ConfigPath | ConvertFrom-Json -AsHashtable
if ($config -isnot [System.Collections.IDictionary]) {
    throw 'The Contact variables file must be a JSON object.'
}
$patterns = [ordered]@{
    CONTACT_CLOUDFLARE_ACCOUNT_ID = '^[0-9a-f]{32}$'
    CONTACT_TURNSTILE_SITE_KEY   = '^[A-Za-z0-9_-]+$'
}
foreach ($name in $config.Keys) {
    if ($name -cnotin $patterns.Keys) { throw "Unknown Contact variable in JSON: $name." }
}
foreach ($name in $patterns.Keys) {
    if ($config[$name] -isnot [string] -or $config[$name].Trim() -notmatch $patterns[$name]) {
        throw "Set $name to a valid value in $ConfigPath."
    }
}

& $syncScript -Repository $repository -ManifestPath $manifest -WhatIf:$WhatIfPreference

foreach ($name in $patterns.Keys) {
    if ($PSCmdlet.ShouldProcess("$repository ($environment environment)", "Set variable $name")) {
        $config[$name].Trim() | gh variable set $name -R $repository -e $environment | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "Could not set $name on the $environment environment." }
        Write-Host "Set $name on the $environment environment."
    }
}
