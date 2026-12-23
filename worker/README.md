# Contact Worker

The site posts to `/api/contact` on its own origin. The SubZeroDev.com production workflow deploys the Worker before dispatching the site image to SubZeroDev.Infra. It checks that both the apex and `www` report the release commit at `/api/contact`. A failure stops the site release and the Deploy job can be retried.

## Production setup

Create a Managed Turnstile widget in Cloudflare for `subzerodev.com` and `www.subzerodev.com`. In the SubZeroDev.com repository's **Settings → Environments → production**, configure:

| Kind | Name | Value |
|---|---|---|
| Variable | `CONTACT_CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| Variable | `CONTACT_TURNSTILE_SITE_KEY` | Public site key for the widget |
| Secret | `CONTACT_CLOUDFLARE_API_TOKEN` | Worker deploy token with Workers Scripts Edit on the account and Workers Routes Edit and Zone Read on `subzerodev.com` |
| Secret | `CONTACT_TURNSTILE_SECRET_KEY` | Secret key for the widget |
| Secret | `CONTACT_INBOX` | Verified destination address |

Cloudflare Email Sending uses the existing sender and verified inbox. All three categories go to that inbox, with the selected category in the subject.

After the production job succeeds, submit a test on the live Contact page and confirm receipt and Reply-To.

## Manual recovery

Authenticate Wrangler with a Worker deploy token or Cloudflare login. Run `pwsh -File worker/deploy.ps1 -SiteKey <public-site-key> -Inbox <verified-inbox> -Revision <live-commit>` from the revision you intend to deploy. The script prompts for the Turnstile secret if it is absent from the environment. If the private local Wrangler config already exists under `site/generated/contact-cloudflare`, you can omit `-Inbox`.
