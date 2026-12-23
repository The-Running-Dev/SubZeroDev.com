# Contact Worker

The site posts to `/api/contact` on its own origin. Deploy the Worker before merging the site update. The Worker routes only the Contact API on the apex and `www`. GitHub Actions still publishes the site.

1. In Cloudflare, create a Managed Turnstile widget for `subzerodev.com` and `www.subzerodev.com`. Copy the site key and secret key.
2. Authenticate Wrangler in PowerShell with a Cloudflare login or a token for Workers deployment and routes. The Email Sending token used by the local preview has a different scope.
3. Run `pwsh -File worker/deploy.ps1 -SiteKey <public-site-key> -Inbox <verified-inbox>`. If you already have the local Wrangler config in `site/generated/contact-cloudflare`, the script reads the inbox from it when you omit `-Inbox`. Enter the Turnstile secret at the masked prompt.
4. Confirm the script reports readiness on both hostnames, then release the React site. Submit a test on the live Contact page and confirm receipt and Reply-To in the verified inbox.

Cloudflare Email Sending uses the existing sender and verified inbox. All three categories go to that inbox, with the selected category in the subject.
