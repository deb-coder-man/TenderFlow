# TenderFlow AI — Phase 6 Operate Brief
## Operational Analytics and Monitoring Strategy

**Date:** 2026-04-07 | **Status:** ACTIVE — Operational Runbook for Solo Founder

---

## 1. PostHog Dashboard Setup

Build one dashboard called **"TenderFlow Operations"** on Day 1. Below are the four cards to create in order.

---

### Card 1: Activation Funnel (Priority: Critical)

**What it measures:** The 5-step funnel from signup to awarded tender. This is your single most important chart — it tells you where users fall off before reaching the North Star Metric.

**Chart type:** Funnel

**Setup steps:**
1. In PostHog, go to Insights → New Insight → Funnel
2. Add steps in order:
   - Step 1: Event = `user_signed_up`
   - Step 2: Event = `tender_created`
   - Step 3: Event = `vendor_invited`
   - Step 4: Event = `bid_submitted`
   - Step 5: Event = `tender_awarded`
3. Set conversion window to **30 days** (matches typical tender lifecycle)
4. Set funnel order to **Ordered** (not unordered — steps must happen in sequence)
5. Breakdown: none initially; add `$geoip_country_name` once you have 50+ users
6. Date range: Last 30 days, rolling
7. Save to dashboard as "Activation Funnel"

**Target conversion rates per step:**
- Step 1 → 2: 50% (signups who create a tender)
- Step 2 → 3: 70% (tenders that invite at least one vendor)
- Step 3 → 4: 50% (invited tenders that receive a bid)
- Step 4 → 5: 60% (bid tenders that are awarded)
- **Overall end-to-end STCR target: 21%** (0.5 × 0.7 × 0.5 × 0.6)

---

### Card 2: North Star Metric Trend — STCR (Priority: Critical)

**What it measures:** Weekly count of `tender_awarded` events as a proxy for Successful Tender Completion Rate. This is your growth line.

**Chart type:** Line chart (Trends)

**Setup steps:**
1. Go to Insights → New Insight → Trends
2. Series A: Event = `tender_awarded`, aggregation = **Total count**
3. Series B: Event = `tender_created`, aggregation = **Total count**
4. Series C: Formula = `A / B * 100` — label this "STCR %"
5. Date range: Last 90 days
6. Display: Weekly intervals
7. Save to dashboard as "North Star: STCR Weekly"

**Why Series B matters:** STCR as a ratio normalises for growth — a rising awarded count with a falling ratio means your funnel is degrading even as volume grows.

---

### Card 3: API Error Rate by Route (Priority: High)

**What it measures:** Volume of server-side errors surfaced via Sentry → PostHog integration (or direct PostHog error capture). This card catches silent failures before users report them.

**Chart type:** Bar chart (Trends), broken down by route

**Setup steps:**
1. Go to Insights → New Insight → Trends
2. Series A: Event = `$exception` (PostHog's built-in exception event from the JS SDK), filter where `$exception_type` does not contain `ResizeObserver`
3. Add breakdown by `$current_url` or `$pathname`
4. Date range: Last 7 days, daily intervals
5. Save to dashboard as "Client-Side Error Rate by Page"

**For server-side errors (Sentry is primary):** Create a second Trend insight:
1. Series A: Custom event `api_error` if you add server-side PostHog capture on 500 responses (recommended — see Section 3 for Sentry as primary)
2. Alternatively, PostHog's HogQL query below surfaces this from logs:

```sql
SELECT
  properties.$pathname as route,
  count() as errors
FROM events
WHERE event = '$exception'
  AND toDate(timestamp) >= today() - 7
GROUP BY route
ORDER BY errors DESC
LIMIT 20
```

Save to dashboard as "Server Error Rate by Route (7d)"

---

### Card 4: Bid Submission Volume and Rate-Limit Hits (Priority: High)

**What it measures:** Daily bid submission attempts vs. successful submissions. A gap between attempts and successes indicates either rate-limit throttling of legitimate users or validation failures.

**Chart type:** Line chart with two series

**Setup steps:**
1. Go to Insights → New Insight → Trends
2. Series A: Event = `bid_submitted`, aggregation = Total count, label "Successful Bids"
3. Series B: Add a second event series — if you instrument a `bid_rate_limited` event (recommended, see Section 5), add it here. Label "Rate Limited"
4. Date range: Last 14 days, daily intervals
5. Save to dashboard as "Bid Submission Health"

**Recommended instrumentation addition** to `app/api/bid/[token]/route.ts` — add after the 429 response block:

```typescript
// Inside the rate-limit block, after returning 429:
await captureServerEvent('anonymous', 'bid_rate_limited', {
  ip_hash: Buffer.from(ip).toString('base64').slice(0, 8), // partial hash, not raw IP
  token_prefix: token.slice(0, 4),
})
```

This gives you the data for Card 4 Series B without storing raw IPs in PostHog.

---

## 2. Key Operational Metrics — Weekly Tracking Table

Review these every Monday morning. The table covers your full operational surface: product health, infrastructure, and business outcomes.

| Metric | Data Source | Query / Method | Healthy Threshold | Alert Threshold |
|---|---|---|---|---|
| **STCR (North Star)** | PostHog | `tender_awarded` / `tender_created` over 30d rolling | > 18% | < 10% for two consecutive weeks |
| **Signup → Tender conversion** | PostHog Funnel | Step 1→2 of activation funnel, 7d window | > 45% | < 30% |
| **Tender → Vendor invited conversion** | PostHog Funnel | Step 2→3 of activation funnel | > 65% | < 50% |
| **Bid submission success rate** | PostHog | `bid_submitted` / (bid page loads) | > 80% | < 60% |
| **Cron job execution** | Vercel Cron logs + response body | `tendersChecked`, `sent`, `failed` fields in response JSON | `failed` = 0 | `failed` > 0 OR no execution log in 25h |
| **P50 API latency — tender routes** | Vercel Analytics or Sentry Performance | Median response time for `/api/tenders*` | < 400ms | > 1500ms |
| **P99 API latency — bid submission** | Sentry Performance | 99th percentile for `POST /api/bid/[token]` | < 2000ms | > 5000ms |
| **Rate-limit hit rate** | Upstash console (Analytics tab) | Requests blocked / total requests on `tenderflow:bid` prefix | < 2% | > 15% in any 1h window |
| **Sentry 500 error count** | Sentry Issues | Filter: level=error, last 7d, unresolved | < 5 new issues/week | > 20 new issues/week OR any spike > 10x baseline in 1h |
| **Neon connection errors** | Sentry + Vercel logs | Prisma error code `P1001`, `P1002`, `P1008` | 0 | Any single occurrence in a 10-min window |
| **Email delivery rate** | Resend dashboard | Delivered / (Delivered + Bounced + Failed) | > 95% | < 85% |
| **New signups (weekly)** | PostHog | `user_signed_up` count, last 7d | Baseline × 0.8 | < 50% of prior 4-week average |
| **Blob upload errors** | Sentry | Errors in `POST /api/upload` route | 0 | > 3 in any 24h window |
| **PDF parse success rate** | Sentry + PostHog | Errors in `POST /api/parse-pdf` vs. total calls | > 90% | < 75% |

---

## 3. Sentry Alert Configuration

Create these alerts under Sentry → Alerts → Create Alert Rule. All alerts should notify via email for a solo founder setup; add Slack channel if/when applicable.

---

### Alert 1: Bid Submission 500 Errors

**Purpose:** The bid submission route is the most critical public-facing endpoint. Vendors cannot be expected to retry — a 500 here means a lost bid.

| Field | Value |
|---|---|
| Trigger | `issue.category:error AND url:*/api/bid/* AND level:error` |
| Condition | Number of events > **3** in **5 minutes** |
| Action | Email + (optional) Slack `#alerts` channel |
| Severity | Critical |
| Resolve | Automatically when count drops below threshold for 10 minutes |

---

### Alert 2: Neon / Prisma Connection Failures

**Purpose:** Neon serverless connections can time out during cold starts or under connection pool exhaustion. A run of Prisma `P1001`/`P1002` errors means all write operations are failing silently (the bid route catches and returns 500).

| Field | Value |
|---|---|
| Trigger | Error message contains `Can't reach database server` OR `Connection timed out` OR Prisma error code `P1001` OR `P2024` (connection pool timeout) |
| Condition | Number of events > **2** in **3 minutes** |
| Action | Email immediately |
| Severity | Critical |
| Note | Sentry's `prismaIntegration()` in `sentry.server.config.ts` is already configured to capture these as spans — slow queries (>100ms) also surface here |

---

### Alert 3: Send-Emails Route Timeout / Failure

**Purpose:** `POST /api/tenders/[id]/send-emails` has `maxDuration: 60`. If Resend is slow or the vendor list is large, it can time out. Users see no feedback when this silently fails.

| Field | Value |
|---|---|
| Trigger | Errors in transaction matching `*/api/tenders/*/send-emails*` |
| Condition | Error rate > **20%** over **10 minutes** |
| Action | Email |
| Severity | High |

---

### Alert 4: Parse-PDF AI Failures

**Purpose:** `POST /api/parse-pdf` calls OpenAI. A spike in failures means the AI-assisted tender creation flow is broken — users fall back to manual entry and likely churn at higher rates.

| Field | Value |
|---|---|
| Trigger | Errors in `*/api/parse-pdf*` OR errors containing `OpenAI` in the message |
| Condition | Number of events > **5** in **15 minutes** |
| Action | Email |
| Severity | High |

---

### Alert 5: Spike in Overall 5xx Errors

**Purpose:** Catch generalised degradation across any route — useful for detecting deployment regressions immediately after a deploy.

| Field | Value |
|---|---|
| Trigger | `level:error` across all server-side transactions |
| Condition | Number of events > **50** in **10 minutes** (adjust baseline after 2 weeks of data) |
| Action | Email immediately |
| Severity | Critical |
| Note | Cross-reference with Vercel deployment timestamps — a spike 3–5 minutes after a new deployment is almost always a regression |

---

### Alert 6: Performance — Slow Prisma Queries

**Purpose:** `prismaIntegration()` captures queries exceeding 100ms. Slow queries compound under concurrent users and often precede connection pool exhaustion.

| Field | Value |
|---|---|
| Trigger | Sentry Performance → Alert on `db.query` spans with `p95 > 500ms` |
| Condition | Any transaction with database span > **1000ms** |
| Action | Email (weekly digest acceptable for P95 alerts) |
| Severity | Warning |

---

## 4. Cron Job Health — `/api/reminders/check`

### Expected Execution Pattern

The route is configured to run at `0 8 * * *` (08:00 UTC daily, per the comment in the route file). It runs as a `POST` with `maxDuration: 60`.

**Healthy execution log output:**
```json
{
  "tendersChecked": 3,
  "sent": 4,
  "failed": 0,
  "message": "4 reminder(s) sent, 0 failed across 3 urgent tender(s)."
}
```

**Also healthy (no tenders in window):**
```json
{
  "tendersChecked": 0,
  "sent": 0,
  "failed": 0,
  "message": "0 reminder(s) sent, 0 failed across 0 urgent tender(s)."
}
```

### What to Verify Weekly

1. **Vercel Cron execution log:** Go to Vercel Dashboard → Project → Functions → Cron Jobs. Verify a row exists for today with status `200`. A `401` means `CRON_SECRET` is missing or rotated without updating the env var. A `504` means the function timed out — check how many vendors are being processed.

2. **`failed` field in response:** The route logs individual failures via `console.error("[reminders/check] Failed to send reminder...")`. In Vercel, go to Functions → Logs, filter by `/api/reminders/check`. Any `[reminders/check] Failed` line in the output means Resend rejected or timed out on a specific vendor.

3. **`reminderSentAt` not being set:** If the route succeeds but `prisma.tenderVendor.update` fails (e.g., brief DB connectivity issue), a vendor will receive duplicate reminders on the next run. Check the `TenderVendor.reminderSentAt` column via Prisma Studio or Neon console if duplicate complaints arise.

### What Failure Looks Like

| Failure mode | Observable signal | Root cause |
|---|---|---|
| 401 response | Cron log shows `401` | `CRON_SECRET` env var missing, wrong, or not redeployed after rotation |
| 504 timeout | Cron log shows `504` | Resend is slow + large vendor batch; `maxDuration: 60` exceeded |
| Silent skip | No cron log entry at all | Cron schedule not in `vercel.json`, or Vercel cron paused after prolonged free-tier overrun |
| `failed > 0` | Response body `"failed": N` | Resend API key expired, domain not verified, or Resend rate limit hit |
| Duplicate reminders | Vendor complaint | `prisma.tenderVendor.update` failed after `resend.emails.send` succeeded; partial state |

### Recovery Steps

**401:** Re-add `CRON_SECRET` to Vercel env, trigger a redeployment. Manually invoke via `curl -X POST https://tenderflow.app/api/reminders/check -H "Authorization: Bearer <secret>"` to backfill missed day.

**504:** Break large batches into smaller chunks, or switch from `Promise.allSettled` (parallel) to sequential processing with a per-email timeout. Short-term: manually invoke the route during off-hours when Resend is less loaded.

**Silent skip:** Verify `vercel.json` contains the cron entry:
```json
{
  "crons": [
    { "path": "/api/reminders/check", "schedule": "0 8 * * *" }
  ]
}
```
Note: Vercel cron for Hobby plan is limited. Confirm you are on Pro if cron is business-critical.

**Duplicate reminders:** Run a targeted Prisma query to audit `reminderSentAt` nulls for tenders that have passed their deadline. Backfill with `prisma.tenderVendor.updateMany` to prevent re-sends.

---

## 5. Rate Limiting Monitoring — `/api/bid/[token]`

### Configuration Recap

The rate limiter uses Upstash Redis with a **sliding window of 10 requests per 60 seconds per IP**, prefixed `tenderflow:bid`. Analytics mode is enabled (`analytics: true`), which means Upstash logs per-key request counts to its own dashboard.

### Where to Monitor

**Upstash Console → Redis instance → Analytics tab:**
- "Requests" graph: total requests to the `tenderflow:bid` prefix over time
- "Rate Limit Hits": count of `429` responses — this is your primary signal
- Top keys by request volume: reveals specific IP addresses driving volume

### Metrics to Watch

| Metric | How to see it | Normal | Anomalous |
|---|---|---|---|
| Total requests to `tenderflow:bid` prefix | Upstash Analytics | Proportional to `bid_submitted` PostHog count × 1.1 (retries) | > 3× `bid_submitted` count suggests bots or UI retry loops |
| Rate-limit block count (429s) | Upstash Analytics "Blocked" metric | < 2% of total requests | > 10% of total requests in any 1h window |
| Unique IPs hitting the limit | Upstash top-keys list | Spread across many IPs | 1–3 IPs responsible for > 50% of requests |
| Redis connection latency | Upstash Console → Metrics | < 5ms P99 | > 50ms sustained (degraded Redis instance) |

### What Anomalous Traffic Looks Like

**Scenario A — Credential stuffing / token scanning:** A single IP or small subnet hammers multiple tokens rapidly. Signal: Upstash top-keys shows one IP at 10 req/60s (hitting the limit) continuously across many different tokens. The 429 responses are working, but the noise in logs is high. Response: add IP to Vercel Firewall blocklist.

**Scenario B — Legitimate vendor retry loop:** A vendor's network has high latency and their browser retries the bid submission. Signal: one IP generating 2–4 requests per minute, all to the same token. The rate limit is not triggering but `bid_submitted` shows duplicates. Response: the route's Prisma `P2002` unique constraint catch handles this gracefully — confirm the 409 response is being returned (not 500).

**Scenario C — Shared office NAT — Multiple vendors, one IP:** Several vendors at the same company submit from the same NAT IP. With a 10 req/60s limit, this is fine for a normal tender. Signal: you start seeing 429s from PostHog `bid_rate_limited` events (if instrumented per Section 1 Card 4) clustered around tender deadline time. Response: increase the limit to 20/60s, or switch to a token-based identifier (the bid token itself) rather than IP. The `getClientIp` function already falls back gracefully to `"anonymous"` if headers are missing — do not remove this fallback.

**Scenario D — Upstash outage:** Redis returns errors. The `bidRatelimit.limit(ip)` call throws. Because the rate-limit check runs before DB work in the route, an Upstash outage will cause all bid submissions to return 500. Signal: Sentry spike in 500 errors on `/api/bid/*` coinciding with Upstash status page degradation. Response: wrap the `bidRatelimit.limit` call in a try/catch and fail open (allow the request) on Redis errors — add this as a hardening task.

---

## 6. Monthly Operate Checklist

Review weekly tasks every Monday; monthly tasks on the first Monday of each month.

```markdown
## Weekly Tasks (every Monday)

- [ ] Check PostHog Activation Funnel — note any step with >5pp drop vs. prior week
- [ ] Review STCR trend line — is the weekly `tender_awarded` count growing or flat?
- [ ] Open Sentry Issues → filter "New this week" → triage anything unresolved
- [ ] Check Vercel Cron log for `/api/reminders/check` — confirm 200 status every day
- [ ] Check Upstash Analytics — review rate-limit block count and top offending IPs
- [ ] Check Resend dashboard — delivery rate, bounces, spam complaints
- [ ] Scan Vercel Function logs for any `[reminders/check] Failed` lines

## Monthly Tasks (first Monday of month)

- [ ] Review Neon database size and connection pool usage — check for table bloat on `Bid` and `TenderVendor`
- [ ] Rotate `CRON_SECRET` if > 90 days old — update Vercel env and redeploy
- [ ] Review Sentry performance dashboard — identify any P95 latency regressions vs. prior month
- [ ] Pull full funnel data from PostHog for the past 30 days — document STCR in a changelog
- [ ] Review PostHog user cohorts — identify high-value users (>3 tenders awarded) for case study outreach
- [ ] Check Vercel usage dashboard — functions invocation count, bandwidth, and cron execution against plan limits
- [ ] Archive resolved Sentry issues — prevent dashboard noise accumulating
```

---

## 7. Incident Response Playbook

### Incident (a): Sentry Spike in 500 Errors on Bid Submission

**Trigger signal:** Sentry Alert 1 fires (>3 errors in 5 minutes on `/api/bid/*`). Vendors may be messaging you directly — they cannot submit bids.

**Severity:** P0 — every minute of downtime means potentially missed tender submissions.

**Response steps:**

1. **Verify scope (2 minutes):** Open Sentry Issues → filter by `/api/bid/`. Check if errors are concentrated on one token (isolated tender) or all tokens (systemic). Check the error message — is it a Prisma error, a Resend error, or an unhandled exception?

2. **Check Neon status (2 minutes):** If the error is a Prisma connection error (`P1001`, `P1008`, `P2024`), go to https://neon.tech/status. If Neon is degraded, the fix is to wait — Neon auto-recovers. Post a status update on your status page if you have one.

3. **Check for deployment regression (1 minute):** In Vercel Dashboard, check if the error spike began within 5 minutes of a new deployment. If yes, immediately run `vercel rollback` to the previous deployment from the CLI.

4. **Inspect the specific error (5 minutes):** Click into the Sentry issue. The `beforeSend` hook in `sentry.server.config.ts` has already stripped auth headers. Look at the stack trace — is it in `createBid`, `getBidByToken`, or the rate-limiter?

5. **Manual workaround for affected vendor (if needed):** If a specific vendor cannot submit and the fix will take >30 minutes, use Prisma Studio or the Neon SQL console to manually insert a `Bid` record with their `quotedPrice` and `notes` — confirm the `@@unique([tenderId, vendorId])` constraint first.

6. **Post-incident:** After resolution, add a Sentry breadcrumb to the `catch` block in the bid route to capture the raw error for future debugging. Write a one-line post-mortem in your changelog.

---

### Incident (b): Cron Reminder Job Stops Firing

**Trigger signal:** You notice (or a user reports) that vendor reminder emails stopped arriving. Alternatively, you check the Vercel Cron logs on Monday and see no executions in the past 24+ hours.

**Severity:** P1 — silent failure. Tenders may close without reminders going out, reducing bid volume.

**Response steps:**

1. **Confirm the absence (2 minutes):** Go to Vercel Dashboard → Project → Settings → Cron Jobs. Check the last execution timestamp and status code. If the last execution was >26 hours ago, the job has silently stopped.

2. **Check `vercel.json` (2 minutes):** Confirm the cron entry exists:
   ```json
   { "path": "/api/reminders/check", "schedule": "0 8 * * *" }
   ```
   If it is missing, add it and redeploy. This is the most common cause.

3. **Check `CRON_SECRET` (2 minutes):** Go to Vercel → Environment Variables. Confirm `CRON_SECRET` exists and is set for the Production environment. If it was recently rotated, the new value needs a redeployment to take effect (env vars are baked at build time for server functions).

4. **Manual backfill (5 minutes):** Run the cron manually to backfill any missed day:
   ```bash
   curl -X POST https://tenderflow.app/api/reminders/check \
     -H "Authorization: Bearer <CRON_SECRET_VALUE>"
   ```
   Check the response body for `failed` count. If `failed > 0`, check Resend API key validity.

5. **Verify Resend (3 minutes):** Go to Resend dashboard → API Keys. Confirm the key used in `RESEND_API_KEY` env var is active. If the key was rotated or revoked, generate a new one, update the Vercel env var, and redeploy.

6. **Check Vercel plan cron limits:** On the Hobby plan, cron jobs are limited to once per day. On Pro, they run on schedule. If you exceeded the Hobby plan's cron limit, upgrade or restructure the cron cadence.

---

### Incident (c): Neon Database Connection Failures

**Trigger signal:** Sentry Alert 2 fires (Prisma `P1001`/`P2024` errors). Multiple routes returning 500. The app is effectively down for all authenticated operations.

**Severity:** P0 — all database-backed routes fail. Bid submission, tender management, and vendor operations all return 500.

**Response steps:**

1. **Check Neon status page (1 minute):** Go to https://neon.tech/status. If there is an active incident, your only action is to wait and monitor. Post a customer-facing status update.

2. **Check connection string (2 minutes):** Go to Neon Console → your project → Connection Details. Verify the `DATABASE_URL` (pooled, for Prisma) and `DIRECT_URL` (direct, for migrations) are both present in Vercel env vars. A common failure is `DIRECT_URL` being set to the same value as `DATABASE_URL` — these must be different for the Neon serverless driver to work correctly.

3. **Check connection pool exhaustion (3 minutes):** Go to Neon Console → Monitoring → Active connections. If you are at the connection limit for your Neon plan (10 for free, 100 for Launch), the `@prisma/adapter-neon` pooler is exhausted. Short-term: restart the Neon compute endpoint from the console (causes a 30-second outage but resets connections). Long-term: implement Prisma's `$connect`/`$disconnect` lifecycle management or use PgBouncer.

4. **Verify the Neon driver configuration (3 minutes):** The project uses `@prisma/adapter-neon` with `driverAdapters` preview feature. Check `lib/prisma.ts` — confirm the adapter is instantiated with `neonConfig.fetchConnectionCache = true` (reduces cold-start latency). If the adapter was recently updated, check for breaking changes in the `@neondatabase/serverless` changelog.

5. **Emergency failover (if Neon is down >30 minutes):** Enable Neon's read replica if on a paid plan, and point `DATABASE_URL` to the replica for read-only operations. Write operations (bid submission, tender creation) will fail — communicate this to users via status page. For bid submission specifically, consider a temporary static response: "We're experiencing a brief outage. Your bid link remains valid — please try again in 15 minutes."

6. **Post-incident:** After Neon recovers, run `prisma db push` (not `migrate deploy`) to verify schema alignment. Check for any failed writes during the outage — bids that were attempted but not persisted will not show in PostHog (the `bid_submitted` event fires after a successful `createBid` call, so PostHog data is reliable as a "what succeeded" log). Cross-reference Sentry 500 errors in the outage window against PostHog `bid_submitted` events to identify any affected vendors.

---

## Appendix: Quick Reference Links

| Resource | URL / Location |
|---|---|
| PostHog dashboard | https://us.posthog.com/project/{YOUR_PROJECT_ID}/dashboard |
| Sentry issues | https://sentry.io/organizations/{ORG}/issues/ |
| Vercel dashboard | https://vercel.com/dashboard |
| Vercel cron logs | Vercel Dashboard → Project → Functions → Cron Jobs |
| Neon console | https://console.neon.tech |
| Upstash console | https://console.upstash.com |
| Resend dashboard | https://resend.com/emails |
| Neon status | https://neon.tech/status |
| Upstash status | https://status.upstash.com |

---

*Phase 6 Operate brief complete. Written for solo-founder operational cadence. All alert thresholds should be recalibrated after 4 weeks of production data.*
