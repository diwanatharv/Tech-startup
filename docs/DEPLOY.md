# Deploy (free tier)

One-time setup for the Cloudflare + Cloud Run + Neon + R2 stack per brief §4.
Do the dashboard clicks in this order; I cannot create resources for you.

## 1. Cloudflare

Create account at `https://dash.cloudflare.com/sign-up` if none.

1. **DNS** — add `loadplot.com` (or whatever domain) to Cloudflare. Change the
   nameservers at your registrar to the ones Cloudflare shows. Wait for
   "Active" (usually minutes).
2. **Pages project** — Workers & Pages → Create → Pages → "Direct upload".
   Project name: `loadplot`. Don't connect a git repo — the GitHub Actions
   workflow does the deploy.
3. **R2 bucket** — R2 → Create bucket → `loadplot-prod` in a region close to
   you. Copy the S3 access key ID + secret (Manage R2 API tokens → Create
   API token → "Object Read & Write"). Save for step 6.
4. **API token for Pages deploys** — My Profile → API Tokens → Create Token →
   template "Edit Cloudflare Pages". Account: the one with the Pages project.
   Save the token. Also note your Account ID (shown at the top of any
   Pages/R2 page).
5. **Budget alert** — Workers & Pages → the project → Settings. Free plan
   gives 100 000 requests/day; no card required until you add a bound. Set a
   notification at 80 % of the free quota.

## 2. Google Cloud (for Cloud Run)

Create account at `https://console.cloud.google.com`.

1. Create a new project (e.g. `loadplot-prod`). Note the project ID.
2. Enable: Cloud Run, Artifact Registry, Secret Manager.
3. **Service account** — IAM & Admin → Service accounts → Create. Name
   `loadplot-deploy`. Grant: `Cloud Run Admin`, `Artifact Registry Writer`,
   `Service Account User`. Create JSON key, download. Save for GitHub.
4. **$5 budget alert** — Billing → Budgets & alerts → Create budget. Scope
   to the project, amount $5, send email at 50 %, 90 %, 100 %.

## 3. Neon (database)

Create account at `https://neon.tech`. Create a project named `loadplot` in
AWS region closest to the Cloud Run region picked above (e.g. `us-east-1`).
Copy the connection string (Dashboard → Connection Details → Pooled / Direct
→ Postgres). Save as `API_DATABASE_URL`.

## 4. Resend (email, Phase 2)

Create account at `https://resend.com`. Verify the sending domain (DNS
records in Cloudflare). Create API key with "Sending access". Save as
`RESEND_API_KEY`.

## 5. Sentry (error tracking, Phase 6)

Create account at `https://sentry.io`. Create two projects: `loadplot-web`
(Next.js) and `loadplot-api` (FastAPI). Copy both DSNs.

## 6. GitHub secrets

In the GitHub repo → Settings → Secrets and variables → Actions:

**Repository secrets**
- `CLOUDFLARE_API_TOKEN` — step 1.4
- `CLOUDFLARE_ACCOUNT_ID` — step 1.4
- `NEXT_PUBLIC_API_BASE` = `https://api.loadplot.com`
- `NEXT_PUBLIC_SITE_URL` = `https://loadplot.com`
- `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` = `loadplot.com` (or empty)
- `GCP_SA_KEY` — contents of the JSON from step 2.3
- `API_DATABASE_URL` — step 3
- `API_ALLOWED_ORIGINS` = `https://loadplot.com`
- `API_IP_HASH_SALT` — rotate each deploy via `openssl rand -hex 32`

**Repository variables**
- `GCP_PROJECT_ID`, `GCP_REGION`, `CLOUD_RUN_SERVICE`

## 7. First deploy

Push to `main`. The `deploy-api.yml` + `deploy-web.yml` workflows take over.
Watch the Actions tab. Cloud Run prints the URL; map it to
`api.loadplot.com` in Cloudflare DNS (CNAME → the `*.run.app` hostname, with
proxy **off** so TLS terminates at Cloud Run).

Cloudflare Pages assigns `loadplot.pages.dev`. Map `loadplot.com` to it in
Pages → Custom domains → Add.

## 8. Rotate / revoke

- Cloudflare: Pages API token → regenerate; R2 token → create new, delete
  old.
- GCP: Service account → rotate key; re-paste `GCP_SA_KEY`.
- Neon: new role + password; update `API_DATABASE_URL`.
- Paddle (Phase C): keys live in Paddle dashboard; webhook secret shown once.
