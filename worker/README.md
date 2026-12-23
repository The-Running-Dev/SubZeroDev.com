# Contact Worker

The site posts to `/api/contact` on its own origin. The SubZeroDev.com production workflow deploys the Worker before dispatching the site image to SubZeroDev.Infra. It checks that both the apex and `www` report the release commit at `/api/contact`. A failure stops the site release and the Deploy job can be retried.

## Production setup

Create a Managed Turnstile widget in Cloudflare for `subzerodev.com` and `www.subzerodev.com`. Add these values to the **SubZeroDev** Bitwarden Secrets Manager project under the exact names from [the manifest](../.github/secrets.json):

| Bitwarden key | Value |
|---|---|
| `CONTACT_CLOUDFLARE_API_TOKEN` | Worker deploy token with Workers Scripts Edit on the account and Workers Routes Edit and Zone Read on `subzerodev.com` |
| `CONTACT_TURNSTILE_SECRET_KEY` | Secret key for the widget |
| `CONTACT_INBOX` | Cloudflare-verified recipient used by the local email-delivery test |

Use PowerShell 7.6 or later with `bws` on PATH and `gh` signed in as a repository admin. From the SubZeroDev.com checkout, copy the example:

```powershell
Copy-Item deploy/contact.variables.example.json deploy/contact.variables.local.json
```

Fill in the Cloudflare account ID and **public** Turnstile site key in `deploy/contact.variables.local.json`, then run:

```powershell
./deploy/Set-ContactSettings.ps1 -WhatIf
./deploy/Set-ContactSettings.ps1
```

The script calls SubZeroDev.Automation's `Sync-RepositorySecrets.ps1` for both the Bitwarden secrets and the local JSON variables. Both go to the GitHub `production` environment. Use a SubZeroDev.Automation checkout that includes PR #54. It defaults to a sibling checkout; pass `-AutomationPath` if yours is elsewhere.

To import credentials already set as local environment variables, add `-ImportSecretsFromEnvironment`. To import from a private file, pass `-LocalSecretsPath <path>` with a flat JSON object keyed by the names above. Both options write to Bitwarden and verify the stored values before updating GitHub. They require a Bitwarden machine-account token with write access to the project. Automation uses `BWS_ACCESS_TOKEN` or prompts for it locally.

Cloudflare Email Sending uses the existing sender and verified inbox. All three categories go to that inbox, with the selected category in the subject.

After the production job succeeds, submit a test on the live Contact page and confirm receipt and Reply-To.

## Manual recovery

Authenticate Wrangler with a Worker deploy token or Cloudflare login. Run `pwsh -File worker/deploy.ps1 -SiteKey <public-site-key> -Inbox <verified-inbox> -Revision <live-commit>` from the revision you intend to deploy. The script prompts for the Turnstile secret if it is absent from the environment. If the private local Wrangler config already exists under `site/generated/contact-cloudflare`, you can omit `-Inbox`.
