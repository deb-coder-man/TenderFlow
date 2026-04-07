# TenderFlow AI — Phase 6: Infrastructure Operations & Support Runbook

**Date:** 2026-04-07 | **Status:** LIVE PRODUCTION REFERENCE

---

## 1. Pre-Launch Deployment Checklist

Run these steps in order. Do not proceed to the next step until the current one is confirmed.

### Step 1 — Confirm local environment is clean

```bash
cd /Users/davesmachine/Documents/Projects/TenderFlow
git status
# Expect: clean working tree (all Phase 4/5 fixes committed)
```

### Step 2 — Run the pending Prisma migration (local dev first)

The `tosAcceptedAt` + `tosVersion` fields added in Phase 4 are in `schema.prisma` but the migration file has not been generated yet.

```bash
# Generate the migration file and apply it to your local/dev Neon branch
npx prisma migrate dev --name add-tos-fields
```

This creates `prisma/migrations/<timestamp>_add-tos-fields/migration.sql`. Commit that file before deploying.

```bash
git add prisma/migrations/
git commit -m "chore: add migration for tosAcceptedAt and tosVersion fields"
```

### Step 3 — Verify all 17 environment variables are set in Vercel

```bash
# Install Vercel CLI if not present
npm i -g vercel

# Link to the project (repo-level link for safety)
vercel link --repo
# Select team: team_crSS8L5b8xzYyC7BkqffYL9U
# Select project: prj_KC3QWM8eDglBxhqwY6B5Zhl9ubR1

# List all env vars currently configured
vercel env ls
```

Cross-reference the output against the 17 required vars in Section 2. Any missing var must be added:

```bash
vercel env add VARIABLE_NAME production
# Paste the value when prompted
```

### Step 4 — Add Upstash Redis vars (confirmed pending)

These two are not yet in Vercel. Add both to `production` AND `preview` environments:

```bash
vercel env add UPSTASH_REDIS_REST_URL production
vercel env add UPSTASH_REDIS_REST_TOKEN production

vercel env add UPSTASH_REDIS_REST_URL preview
vercel env add UPSTASH_REDIS_REST_TOKEN preview
```

### Step 5 — Create `vercel.json` with cron configuration

Create the file at the project root (see Section 4 for the exact content):

```bash
# File content is specified in Section 4.
# After creating vercel.json:
git add vercel.json
git commit -m "chore: add vercel.json with cron for reminders/check"
```

### Step 6 — Verify Resend DNS records are propagated

Log into https://resend.com/domains and confirm the sending domain shows all three records as verified:

- SPF record (`v=spf1 include:amazonses.com ~all` or Resend equivalent)
- DKIM record (CNAME pointing to Resend's key)
- DMARC record (`v=DMARC1; p=none; rua=mailto:...`)

If any record is unverified, do not proceed — emails sent from an unverified domain will land in spam or be rejected outright.

DNS propagation check (substitute your sending domain):

```bash
dig TXT yourdomain.com +short
dig TXT resend._domainkey.yourdomain.com +short
dig TXT _dmarc.yourdomain.com +short
```

### Step 7 — Pull environment variables locally for final build test

```bash
vercel env pull .env.local
# This writes all Vercel env vars to .env.local for local validation

# Run a production build locally to catch any env or compile errors
npm run build
```

Expect zero errors. If the build fails, fix before deploying.

### Step 8 — Run the production Prisma migration against the live Neon database

**Do not use `migrate dev` against production.** Use `migrate deploy`:

```bash
# .env.local now contains the production DATABASE_URL and DIRECT_URL
# prisma migrate deploy reads DATABASE_URL automatically
npx prisma migrate deploy
```

Confirm output shows: `1 migration applied` (the `add-tos-fields` migration).

### Step 9 — Deploy to production

```bash
vercel --prod
```

Watch the build output. The Sentry source map upload will run automatically during build (requires `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` in Vercel env — add these now if not present, see note in Section 2).

### Step 10 — Smoke test the live deployment

```bash
# Replace with your production domain
PROD_URL=https://tenderflow.yourdomain.com

# 1. Homepage loads
curl -s -o /dev/null -w "%{http_code}" $PROD_URL
# Expect: 200

# 2. Login page
curl -s -o /dev/null -w "%{http_code}" $PROD_URL/login
# Expect: 200

# 3. Auth-protected route redirects to login
curl -s -o /dev/null -w "%{http_code}" -L $PROD_URL/dashboard
# Expect: 200 (redirected to /login)

# 4. Cron endpoint rejects unauthenticated requests
curl -s -o /dev/null -w "%{http_code}" -X POST $PROD_URL/api/reminders/check
# Expect: 401

# 5. Cron endpoint accepts valid CRON_SECRET
curl -s -o /dev/null -w "%{http_code}" \
  -X POST \
  -H "Authorization: Bearer YOUR_CRON_SECRET" \
  $PROD_URL/api/reminders/check
# Expect: 200 with JSON body containing tendersChecked/sent/failed
```

### Step 11 — Verify cron is registered

```bash
vercel inspect prj_KC3QWM8eDglBxhqwY6B5Zhl9ubR1 --token $VERCEL_TOKEN | grep -A5 cron
# OR check Vercel dashboard: Settings > Cron Jobs
```

### Step 12 — Verify Sentry is receiving events

In the Sentry dashboard, trigger a test error or check that the deployment sourcemap upload appeared in the release feed. Confirm both `tenderflow-client` and `tenderflow-server` (or however you named the Sentry project) show the new release.

---

## 2. Environment Variable Reference Table

| Variable | Where to get the value | Build-time? | Runtime? | Example format |
|---|---|---|---|---|
| `DATABASE_URL` | Neon dashboard > Project `neon-violet-arrow` > Connection string > **Pooled** connection (pgbouncer=true) | No | Yes | `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require&pgbouncer=true` |
| `DIRECT_URL` | Neon dashboard > same project > **Direct** connection (no pgbouncer) | No | Yes | `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `AUTH_SECRET` | Generate once: `openssl rand -base64 32` | No | Yes | `K3z8...` (44-char base64 string) |
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys | No | Yes | `sk-proj-...` |
| `RESEND_API_KEY` | https://resend.com/api-keys | No | Yes | `re_...` |
| `RESEND_FROM_EMAIL` | The verified sending address on your Resend domain | No | Yes | `noreply@yourdomain.com` |
| `BLOB_READ_WRITE_TOKEN` | Vercel dashboard > Storage > Blob store linked to this project > Token | No | Yes | `vercel_blob_rw_...` |
| `CRON_SECRET` | Generate once: `openssl rand -hex 32` | No | Yes | `a3f9...` (64-char hex string) |
| `UPSTASH_REDIS_REST_URL` | Upstash console > Redis database > REST API section | No | Yes | `https://us1-xxx.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash console > Redis database > REST API section | No | Yes | `AXxx...` |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog dashboard > Project Settings > Project API Key | Yes | Yes | `phc_...` |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog dashboard > Project Settings > API Host | Yes | Yes | `https://us.i.posthog.com` |
| `NEXT_PUBLIC_APP_URL` | Your production domain (no trailing slash) | Yes | Yes | `https://tenderflow.yourdomain.com` |
| `SKIP_ENV_VALIDATION` | Set to `1` only during Vercel build if env vars are injected post-build | Build only | No | `1` |
| `SENTRY_AUTH_TOKEN` | https://sentry.io/settings/account/api/auth-tokens/ — needs `project:releases` + `org:read` scopes | Yes (source maps) | No | `sntrys_...` |
| `SENTRY_ORG` | Sentry organisation slug | Yes | No | `your-org-slug` |
| `SENTRY_PROJECT` | Sentry project slug | Yes | No | `tenderflow` |

**Notes:**

- Variables prefixed `NEXT_PUBLIC_` are inlined into the client bundle at build time. Changing them requires a redeploy — a runtime update is not sufficient.
- `DATABASE_URL` must use the **pooled** endpoint (pgbouncer) for all application queries. `DIRECT_URL` is used only by Prisma Migrate for DDL operations that are incompatible with connection pooling.
- `SKIP_ENV_VALIDATION=1` is safe to set in Vercel's build environment if `@t3-oss/env-nextjs` blocks the build due to missing vars during the build phase. Remove it once all vars are confirmed present.
- Sentry vars (`SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`) are consumed only by the Sentry webpack plugin during `next build`. They do not need to be available at runtime.

---

## 3. Neon Database Operations

### 3.1 Migrations: `migrate deploy` vs `migrate dev`

| Command | When to use | What it does |
|---|---|---|
| `npx prisma migrate dev --name <name>` | Local development only | Generates a new migration SQL file, applies it, regenerates the Prisma client. **Never run against production** — it can reset the database if migrations are out of sync. |
| `npx prisma migrate deploy` | Production / CI | Applies all pending migration files in `prisma/migrations/` in order. Non-destructive. Safe against a live database. |
| `npx prisma migrate status` | Anytime | Shows which migrations are applied and which are pending. Run this before `deploy` to confirm expectations. |
| `npx prisma db push` | Prototyping only | Pushes schema changes without creating a migration file. Never use in production — changes are not reproducible. |

**Standard production migration procedure:**

```bash
# 1. Check current migration state
DATABASE_URL="<production pooled URL>" npx prisma migrate status

# 2. Apply pending migrations
DATABASE_URL="<production pooled URL>" DIRECT_URL="<production direct URL>" npx prisma migrate deploy

# 3. Confirm
DATABASE_URL="<production pooled URL>" npx prisma migrate status
# Expect: "All migrations have been applied"
```

If your `.env.local` already contains the production `DATABASE_URL` and `DIRECT_URL` (from `vercel env pull`), you can omit the inline env overrides.

### 3.2 Neon Branching Strategy for Hotfixes

Neon branches are copy-on-write snapshots. Use them to test schema changes against a real copy of production data before applying to main.

**Before any risky migration:**

```bash
# Create a branch from the production main branch
# (use Neon MCP tool or CLI — substitute your project ID)
# Neon project: neon-violet-arrow

# Via Neon CLI (install: npm i -g neonctl)
neonctl branches create \
  --project-id <neon-project-id> \
  --name hotfix-$(date +%Y%m%d) \
  --parent main

# Get the connection string for the new branch
neonctl connection-string \
  --project-id <neon-project-id> \
  --branch hotfix-$(date +%Y%m%d) \
  --database-name neondb \
  --role-name <db-role>
```

**Test migration on the branch:**

```bash
DATABASE_URL="<branch pooled URL>" DIRECT_URL="<branch direct URL>" npx prisma migrate deploy
# Verify the migration applied cleanly and data is intact
```

**Apply to production only after branch validation passes.**

**Delete the branch after use** to avoid accumulating idle compute:

```bash
neonctl branches delete hotfix-$(date +%Y%m%d) --project-id <neon-project-id>
```

**Branch strategy summary:**

- `main` — production database. Only `prisma migrate deploy` and application writes touch this branch.
- `hotfix-YYYYMMDD` — short-lived branch for testing a specific migration. Created from `main`, deleted within 24 hours.
- `dev` (optional, persistent) — team development branch. Recreate weekly or before major schema changes.

### 3.3 Manual Backup Snapshot Before Risky Migrations

Neon provides continuous branching (effectively point-in-time restore), but taking an explicit `pg_dump` before destructive DDL gives you a portable snapshot that does not depend on Neon's infrastructure.

```bash
# Requires pg_dump >= 15 (match your Neon Postgres version)
# Use the DIRECT_URL (not pooled) for pg_dump

pg_dump \
  --no-acl \
  --no-owner \
  --format=custom \
  --file="tenderflow-backup-$(date +%Y%m%d-%H%M%S).dump" \
  "<production DIRECT_URL>"

# Verify the dump is valid
pg_restore --list tenderflow-backup-*.dump | head -20
```

Store the `.dump` file in a location outside Neon (e.g., local disk or a separate S3 bucket) before running the migration.

**To restore from a dump if a migration goes wrong:**

```bash
# Create a fresh Neon branch first, then restore into it
pg_restore \
  --no-acl \
  --no-owner \
  --dbname="<branch DIRECT_URL>" \
  tenderflow-backup-YYYYMMDD-HHMMSS.dump
```

Alternatively, use Neon's point-in-time restore from the dashboard (Project > Restore) to roll `main` back to any timestamp within the retention window (default 7 days on Free, 30 days on paid plans).

---

## 4. Vercel Cron Configuration

The reminder route handler is a `POST` endpoint guarded by `Authorization: Bearer <CRON_SECRET>`. Vercel Cron sends this header automatically when you declare the cron in `vercel.json`.

**The route comment in `app/api/reminders/check/route.ts` suggests `0 8 * * *` (daily at 08:00 UTC). The task specification requires every 6 hours. Use the 6-hour schedule below.**

Create `/Users/davesmachine/Documents/Projects/TenderFlow/vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/reminders/check",
      "schedule": "0 */6 * * *"
    }
  ]
}
```

This fires at 00:00, 06:00, 12:00, and 18:00 UTC every day.

**How Vercel delivers the cron request:**

- Vercel sends a `POST` to `/api/reminders/check` with the header `Authorization: Bearer <CRON_SECRET>`.
- The value of `CRON_SECRET` is read from the environment variable configured in the Vercel dashboard — you do not hardcode it in `vercel.json`.
- The route's existing guard (`if (authHeader !== \`Bearer ${env.CRON_SECRET}\``) handles verification correctly — no changes to the route are needed.

**Important constraints:**

- Cron jobs are only invoked on production deployments, not preview deployments.
- The route has `export const maxDuration = 60` which is the maximum for Vercel's Hobby plan Serverless Functions. On Pro plan this can be raised to 300 seconds if the reminder batch grows large.
- Cron invocations count against your Vercel Function execution quota.

**Verifying cron registration after deploy:**

```bash
vercel inspect --token $VERCEL_TOKEN $(vercel ls --json | jq -r '.[0].uid') 2>/dev/null \
  || open https://vercel.com/team_crSS8L5b8xzYyC7BkqffYL9U/tenderflow/settings/crons
```

Check the Vercel dashboard at Settings > Cron Jobs to confirm the path and schedule appear.

---

## 5. Scaling Thresholds

### Neon PostgreSQL

| Condition | Action |
|---|---|
| Approaching 512 MB storage (Free tier limit) | Upgrade to Launch ($19/mo) — 10 GB storage, 1 compute |
| Compute auto-suspends too aggressively causing cold start latency > 2s | Upgrade to Launch and set minimum compute to 0.25 CU (prevents full suspend) |
| Concurrent connections > 100 or connection errors under load | Neon's built-in pgBouncer handles pooling; ensure `DATABASE_URL` uses `?pgbouncer=true`. If still saturating, upgrade to Scale ($69/mo) which supports autoscaling compute |
| Query p99 > 500ms on Sentry or custom metrics | Enable Neon query insights (Launch+), identify slow queries with `pg_stat_statements`, add indexes |
| > 3 GB storage or > 200 concurrent users active on the DB | Upgrade to Scale tier ($69/mo) — autoscaling 0.25–8 CU, 50 GB storage |

### Vercel

| Condition | Action |
|---|---|
| > 100 GB bandwidth/month | Vercel Hobby bandwidth is 100 GB/mo. Upgrade to Pro ($20/seat/mo) before this limit is reached to avoid throttling |
| Function execution time consistently > 10s | Upgrade to Pro (max duration 300s for Serverless, configurable in `vercel.json`) |
| > 6,000 build minutes/month (Hobby limit) | Upgrade to Pro (24,000 minutes included) |
| Need cron jobs with frequency < 1 minute | Pro plan required for sub-minute cron |
| Team members need to deploy (Hobby = 1 user) | Upgrade to Pro |
| DDoS or high-traffic event expected | Enable Vercel's Attack Challenge Mode from the Firewall tab (Pro feature) |

### Upstash Redis

| Condition | Action |
|---|---|
| > 10,000 commands/day (Free tier limit is ~10k/day on the shared database) | Upgrade to Pay-as-you-go ($0.2/100k commands) or Pro ($10/mo — 1M commands) |
| Rate limit sliding window requires sub-100ms response globally | Upstash's global replication (available on Pro) reduces latency outside primary region |
| Stored data > 256 MB (Free limit) | Upgrade to Pay-as-you-go; TenderFlow's rate limit keys are ephemeral (TTL-based) so storage growth is negligible unless you add caching |

### Resend

| Condition | Action |
|---|---|
| > 3,000 emails/month (Free tier limit) | Upgrade to Starter ($20/mo — 50,000 emails/mo) |
| Need email open/click tracking | Starter plan required |
| > 50,000 emails/month | Upgrade to Pro ($90/mo — 100,000 emails/mo) |
| Reminder emails spike (large batch of active tenders near deadline) | Monitor Resend dashboard for send rate; Free tier also has a 100 emails/day rate limit — upgrade before running any bulk sends |

---

## 6. Cost Estimation

All figures are in USD and based on public pricing as of April 2026. Vercel costs assume a single-seat Pro deployment where required.

### Tier (a): 0–50 users

At this scale, all services stay within their free tiers.

| Service | Plan | Monthly cost |
|---|---|---|
| Vercel | Hobby (free) | $0 |
| Neon PostgreSQL | Free (0.5 CU, 512 MB storage, 1 project) | $0 |
| Upstash Redis | Free (10k commands/day, 256 MB) | $0 |
| Resend | Free (3,000 emails/mo) | $0 |
| Vercel Blob | Free (1 GB storage, 1 GB bandwidth) | $0 |
| OpenAI gpt-4o | ~$0.01–0.05/PDF parse + ~$0.01/email draft. At 50 users with ~5 tenders each: ~500 AI calls | ~$5–15 |
| Sentry | Developer (free, 5k errors/mo, 10k transactions/mo) | $0 |
| PostHog | Free (1M events/mo) | $0 |
| **Total** | | **~$5–15/mo** |

### Tier (b): 50–500 users

Active usage begins to push past free tier limits on Vercel (bandwidth) and Resend (email volume). OpenAI costs scale with tender activity.

| Service | Plan | Monthly cost |
|---|---|---|
| Vercel | Pro ($20/seat) — needed for bandwidth and team access | $20 |
| Neon PostgreSQL | Launch ($19/mo — 10 GB, no suspend) | $19 |
| Upstash Redis | Pay-as-you-go (~500k commands/mo at $0.2/100k) | ~$1 |
| Resend | Starter ($20/mo — 50k emails/mo) | $20 |
| Vercel Blob | Free tier likely sufficient; at 500 users with PDFs: ~5 GB | $0–2 |
| OpenAI gpt-4o | ~5,000 AI calls/mo (parsing + email drafts) at avg $0.03/call | ~$150 |
| Sentry | Team ($26/mo — 50k errors, 100k transactions) | $26 |
| PostHog | Free (1M events/mo comfortably covers 500 users) | $0 |
| **Total** | | **~$236–238/mo** |

OpenAI is the dominant cost driver at this tier. If costs exceed budget, consider caching parsed PDF results in the `Tender` model to avoid re-parsing the same document.

### Tier (c): 500–2,000 users

At this scale you need Neon's autoscaling tier, higher OpenAI spend, and Sentry's Business plan for higher-volume error tracking.

| Service | Plan | Monthly cost |
|---|---|---|
| Vercel | Pro ($20/seat, ~3 seats) | $60 |
| Neon PostgreSQL | Scale ($69/mo — autoscaling 0.25–8 CU, 50 GB storage) | $69 |
| Upstash Redis | Pro ($10/mo — 1M commands/mo) | $10 |
| Resend | Pro ($90/mo — 100k emails/mo) | $90 |
| Vercel Blob | ~25 GB storage + bandwidth at $0.03/GB | ~$3–8 |
| OpenAI gpt-4o | ~20,000 AI calls/mo at avg $0.03/call | ~$600 |
| Sentry | Team ($26/mo is sufficient up to ~500k transactions) | $26 |
| PostHog | Free (1M events/mo; at 2,000 active users approaching limit — monitor) | $0–42 |
| **Total** | | **~$858–905/mo** |

At 2,000 users, OpenAI remains the dominant cost (~65% of total). Key optimization levers: (1) cache `parsedRequirements` on the Tender model to skip re-parsing; (2) use `gpt-4o-mini` for email draft generation where lower quality is acceptable (10x cheaper); (3) implement a user-facing "generate" button rather than auto-generating on every view.

---

## Operational Runbook Quick Reference

### Incident: deployment is broken, need to roll back

```bash
# List recent deployments
vercel ls --limit 10

# Promote a previous known-good deployment to production
vercel promote <deployment-url-or-id> --scope team_crSS8L5b8xzYyC7BkqffYL9U
```

### Incident: database migration failed mid-deploy

```bash
# Check migration status
DATABASE_URL="<prod URL>" npx prisma migrate status

# If a migration is partially applied (rare with Neon transactions):
# Restore from the pg_dump taken in pre-flight Step 8
# OR use Neon point-in-time restore from dashboard
```

### Incident: rate limiter is blocking legitimate traffic

```bash
# Upstash Redis — inspect rate limit keys
# Keys follow the pattern used by @upstash/ratelimit
# Connect via Upstash REST API or console and delete the offending key

curl -X DELETE \
  "$UPSTASH_REDIS_REST_URL/del/<rate-limit-key>" \
  -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

### Routine: rotate CRON_SECRET

```bash
# 1. Generate new secret
NEW_SECRET=$(openssl rand -hex 32)

# 2. Update in Vercel
echo $NEW_SECRET | vercel env rm CRON_SECRET production --yes
vercel env add CRON_SECRET production <<< $NEW_SECRET

# 3. Redeploy to pick up new env var
vercel --prod

# 4. Store new secret in your password manager — the old value is now invalid
```

### Routine: check cron execution logs

```bash
vercel logs --filter=function:/api/reminders/check --since=24h
```

---

*TenderFlow Infrastructure Runbook — maintained by Infrastructure Maintainer agent*
*Project: prj_KC3QWM8eDglBxhqwY6B5Zhl9ubR1 | Org: team_crSS8L5b8xzYyC7BkqffYL9U*
