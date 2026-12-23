# deploy

OpenTofu root that adopts the SubZeroDev.com stack (Portainer stack 12) through `modules/app` of SubZeroDev.Infra: a Cloudflare tunnel with the apex and `www` hostnames, the Portainer Git stack (`docker-compose.yml` + `compose.tunnel.yaml`) and the GitHub `production` environment. The apex `subzerodev.com` was an unproxied A record to the VPS (served by NPM); it is a proxied CNAME to the tunnel now.

State: R2 bucket `subzerodev-tofu-state`, key `apps/subzerodev-web.tfstate`, encrypted. Run everything through `deploy/tofu.ps1`; it reads credentials from your User environment variables and never prints them.

## First adoption

1. Merge the PR that adds this root to `main` (Portainer pulls the compose files from `main`).
2. Get the digest of the image `main` published: `ghcr.io/the-running-dev/subzerodev-com@sha256:...`.
3. `./deploy/tofu.ps1 plan -var "initial_image=ghcr.io/the-running-dev/subzerodev-com@sha256:<digest>"`. Expect: the stack replaced (about a minute of downtime, no volumes involved), the `www` record repointed to the tunnel, a tunnel, the GitHub environment, `INFRA_DISPATCH_APP_CLIENT_ID` and `INFRA_DISPATCH_APP_KEY`, `APP_SUBZERODEV_WEB` and `DEPLOY_ENABLED`.
4. Apply with the same `-var`. Check `https://www.subzerodev.com/__health.json`, then a second `plan` shows no changes.

## Deploys

A push to `main` builds the image. The `deploy` job in `.github/workflows/ci.yml` installs the Contact Worker and verifies the revision at both Contact endpoints before starting the Infra deploy workflow with the image digest. Infra pins the digest in the stack and polls `https://www.subzerodev.com/__health.json` until `revision` equals the commit. `DEPLOY_ENABLED` (set by this root) switches the job on. Configure the Contact credentials in the site's `production` environment using the [Worker setup](../worker/README.md).
