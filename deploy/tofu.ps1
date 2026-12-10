#requires -Version 7
<#
.SYNOPSIS
  Runs OpenTofu for SubZeroDev.com with credentials taken from your environment.
.DESCRIPTION
  Reads User-scope environment variables, never prints them, and sets them for this process only:
  CLOUDFLARE_API_TOKEN, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, TF_VAR_state_passphrase,
  TF_VAR_portainer_api_key, TF_VAR_cf_access_client_id, TF_VAR_cf_access_client_secret and
  TF_VAR_dispatch_app_client_id and DISPATCH_APP_KEY_PATH (the dispatch GitHub App's .pem, read
  into TF_VAR_dispatch_app_private_key). GITHUB_TOKEN falls back to `gh auth token`.
  The stack has no values of its own, so there is no var-file.
.EXAMPLE
  ./deploy/tofu.ps1 plan
  ./deploy/tofu.ps1 apply
#>
[CmdletBinding()]
param([Parameter(ValueFromRemainingArguments)][string[]]$TofuArguments)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$required = 'CLOUDFLARE_API_TOKEN', 'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY',
  'TF_VAR_state_passphrase', 'TF_VAR_portainer_api_key', 'TF_VAR_cf_access_client_id',
  'TF_VAR_cf_access_client_secret', 'TF_VAR_dispatch_app_client_id', 'DISPATCH_APP_KEY_PATH'
$missing = foreach ($name in $required) {
  # The saved User value wins: a terminal opened before it changed still holds the old one.
  $value = [Environment]::GetEnvironmentVariable($name, 'User')
  if (-not $value) { $value = [Environment]::GetEnvironmentVariable($name, 'Process') }
  if ($value) { Set-Item "env:$name" $value } else { $name }
}
if (-not $env:GITHUB_TOKEN) { $env:GITHUB_TOKEN = (gh auth token) }
if ($missing) { throw "Set these environment variables first: $($missing -join ', ')" }
if ($required -contains 'DISPATCH_APP_KEY_PATH') {
  if (-not (Test-Path -LiteralPath $env:DISPATCH_APP_KEY_PATH -PathType Leaf)) { throw 'DISPATCH_APP_KEY_PATH does not name a file.' }
  $env:TF_VAR_dispatch_app_private_key = Get-Content -LiteralPath $env:DISPATCH_APP_KEY_PATH -Raw
}


$env:AWS_ACCESS_KEY_ID = $env:R2_ACCESS_KEY_ID
$env:AWS_SECRET_ACCESS_KEY = $env:R2_SECRET_ACCESS_KEY
if (-not (Test-Path backend.hcl)) {
  Set-Content backend.hcl -Encoding utf8 -Value @(
    'bucket    = "subzerodev-tofu-state"'
    'key       = "apps/subzerodev-web.tfstate"'
    "endpoints = { s3 = `"https://$($env:R2_ACCOUNT_ID).r2.cloudflarestorage.com`" }")
}
if (-not (Test-Path (Join-Path .terraform 'terraform.tfstate'))) { tofu init '-backend-config=backend.hcl' | Out-Host }

tofu @TofuArguments
exit $LASTEXITCODE
