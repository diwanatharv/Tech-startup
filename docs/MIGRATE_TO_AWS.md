# Migrate Loadplot to AWS — one-day runbook

Follow top to bottom. Nothing here touches production until step 8. Keep
Cloud Run and Neon running for 48 hours after cutover as a rollback target.

## Prereqs

- `infra/aws/` applies cleanly: `cd infra/aws && terraform init && terraform validate` (done by CI).
- GitHub repo secrets in place: `AWS_OIDC_ROLE_ARN`, `AWS_REGION`, `ECR_REPOSITORY`, `ECS_CLUSTER`, `ECS_SERVICE`.
- `pg_dump`, `pg_restore`, `rclone`, `jq` installed locally.

## 1. AWS account

1. `https://portal.aws.amazon.com/billing/signup` → new account. Use a
   company credit card (or personal if solo).
2. Root user → **Security credentials** → turn on MFA (virtual MFA,
   Google/Microsoft/Authy app).
3. IAM → Users → **Create user** → `loadplot-admin`. Attach
   `AdministratorAccess` directly. Turn on MFA on this user too. Sign out of
   the root user and sign in as `loadplot-admin`. Do **not** use the root
   user again.
4. **Budget alert.** Billing → Budgets → Create → Zero-spend / Monthly cost.
   Threshold: $50 at 80 %, $100 at 100 %. Email yourself.

## 2. Apply Terraform

```sh
cd infra/aws
cp terraform.tfvars.example terraform.tfvars
# Fill in: region, db_password, admin_cidr
terraform init
terraform plan   # read the plan
terraform apply  # type "yes"
```

This creates:
- ECR repo `loadplot-api`
- ECS cluster `loadplot` + Fargate service `loadplot-api` (brief §5 note:
  ECS Express Mode with an ALB — ALB has its own ~ $18/month cost; see §Cost
  below)
- RDS Postgres 16 (db.t4g.micro, single AZ, 20 GB gp3)
- S3 bucket `loadplot-prod-<random-suffix>` with versioning + 30-day
  lifecycle
- Secrets Manager entries for DB password, IP hash salt, Resend API key
- CloudWatch log group `/loadplot/api` with 30-day retention
- IAM role for GitHub Actions OIDC trust (push to ECR + update ECS)

## 3. Push the image to ECR

```sh
export AWS_REGION=us-east-1
aws ecr get-login-password --region $AWS_REGION | \
  docker login --username AWS --password-stdin \
  $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com

docker build -t loadplot-api ./apps/api
docker tag loadplot-api:latest \
  $(terraform output -raw ecr_repository_url):$(git rev-parse HEAD)
docker push $(terraform output -raw ecr_repository_url):$(git rev-parse HEAD)
```

The ECS service is created with `image_tag = "latest"`. Update the task
definition revision to the digest you just pushed, or run the GitHub Action
`deploy-aws.yml` once to force a new deployment.

## 4. Database copy

### Option A — `pg_dump | pg_restore` (simple; ~5–30 min downtime)

```sh
# Lock the Neon branch read-only in the Neon dashboard first so writes stop.
pg_dump "$NEON_DATABASE_URL" -Fc -Z9 -f /tmp/loadplot.dump
pg_restore --no-owner --clean --if-exists \
  -d "$RDS_DATABASE_URL" /tmp/loadplot.dump
# Row-count sanity check
psql "$NEON_DATABASE_URL" -c "\\dt+ public.*" > /tmp/counts.neon
psql "$RDS_DATABASE_URL"  -c "\\dt+ public.*" > /tmp/counts.rds
diff /tmp/counts.neon /tmp/counts.rds   # expect empty
```

### Option B — logical replication (no downtime)

1. Enable `pglogical` or native `CREATE PUBLICATION` on Neon.
2. `CREATE SUBSCRIPTION` on RDS pointing at Neon.
3. Wait for `pg_stat_replication.replay_lag` = 0.
4. Promote RDS: stop writes to Neon, cut traffic to the new API.

## 5. File copy R2 → S3

```sh
rclone config   # add `r2` (S3) and `s3` (S3) remotes, reading the two
                # access keys from Cloudflare + AWS dashboards
rclone sync r2:loadplot-prod s3:$(terraform output -raw s3_bucket) --progress
# Verify count
rclone size r2:loadplot-prod
rclone size s3:$(terraform output -raw s3_bucket)   # should match
```

## 6. Move secrets to Secrets Manager

Terraform created empty secret versions. Fill them:

```sh
aws secretsmanager put-secret-value --secret-id loadplot/db-password --secret-string '<set-at-create>'
aws secretsmanager put-secret-value --secret-id loadplot/ip-hash-salt --secret-string $(openssl rand -hex 32)
aws secretsmanager put-secret-value --secret-id loadplot/resend-api-key --secret-string '<from resend>'
```

The ECS task definition already references these ARNs; no redeploy needed.

## 7. Smoke test on a temporary URL

Terraform outputs `alb_dns_name`. Hit:

```sh
curl -fsSL http://$(terraform output -raw alb_dns_name)/healthz
```

Then run the QA test brief (sections D, E, G) against
`http://$(terraform output -raw alb_dns_name)`.

## 8. Cutover

1. Cloudflare DNS → `api.loadplot.com` → change the CNAME target from the
   Cloud Run `*.run.app` host to the ALB DNS name. Proxy **off** (TLS
   terminates at the ALB with ACM).
2. Watch CloudWatch logs for 15 min. Any 5xx → **rollback (step 10)**.
3. Leave Cloud Run running for 48 h.

## 9. Monthly cost (ballpark, low traffic)

Assumes 10 000 requests/day, 5 GB storage, 1 GB egress.

| Item | $ / month |
| --- | ---: |
| ECS Fargate (1× 0.25 vCPU / 0.5 GB, scale-to-zero via Express Mode) | ~$5 |
| ALB (always-on; this is the floor cost per AWS) | ~$18 |
| RDS db.t4g.micro single-AZ (Free Tier year 1 = $0) | $0 (year 1) / ~$13 (after) |
| S3 (5 GB + requests) | ~$0.20 |
| Secrets Manager (3 secrets × $0.40) | $1.20 |
| CloudWatch (logs + metrics) | ~$2 |
| Data transfer out | ~$0.10 |
| **Total** | **~$26 / month year 1, ~$40 / month year 2+** |

(Cloudflare Pages + R2 + Neon free tiers cost ~$0 for comparable traffic.
AWS makes sense once you need VPC-level controls, SOC 2 evidence or
enterprise contracts.)

## 10. Rollback

1. Cloudflare DNS → `api.loadplot.com` CNAME → back to the Cloud Run host.
2. Confirm 200 from `/healthz` via `curl https://api.loadplot.com/healthz`.
3. Keep RDS + S3 up for 24 h in case you want to replay writes back to
   Neon via the same `pg_dump`/`rclone sync` in reverse. After 24 h,
   `terraform destroy` to shut it down.
