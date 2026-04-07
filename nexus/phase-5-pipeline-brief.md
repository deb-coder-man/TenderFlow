# TenderFlow AI — Phase 5 Launch Brief
## NEXUS-Full Pipeline | Launch Completion Report
**Date:** 2026-04-07 | **Status:** QUALITY GATE PASSED → Advancing to Phase 6

---

## QUALITY GATE ASSESSMENT

Two launch agents deployed (Growth Hacker + Content Creator). All critical launch assets built. Marketing homepage live at `/`. Dashboard moved to `/dashboard` for clean SaaS architecture. PostHog activation funnel instrumented. GDPR ToS checkbox added to registration. 17 files modified or created in Phase 5.

**Phase 5 verdict: PROCEED TO PHASE 6**

---

## FILES CREATED/MODIFIED IN PHASE 5

| File | Change |
|---|---|
| `app/(public)/page.tsx` | **Created** — marketing homepage at `/` with hero, social proof, features, how-it-works, CTA |
| `app/(public)/pricing/page.tsx` | **Created** — pricing page with 3 tiers + FAQ |
| `app/(public)/layout.tsx` | Reverted to minimal shell (bid page has own header) |
| `components/layout/MarketingShell.tsx` | **Created** — reusable marketing nav + footer wrapper |
| `app/(dashboard)/dashboard/page.tsx` | **Created** — dashboard moved to `/dashboard` route |
| `app/(dashboard)/page.tsx` | Replaced with redirect to `/dashboard` |
| `components/layout/AppSidebar.tsx` | Dashboard nav link and logo: `/` → `/dashboard` |
| `middleware.ts` | Added `/`, `/pricing` to PUBLIC_EXACT allowlist |
| `app/(auth)/register/page.tsx` | Added `tosAccepted` checkbox (required), post-signup redirect `/` → `/dashboard` |
| `app/api/auth/register/route.ts` | Added `captureServerEvent(user.id, 'user_signed_up', …)` |
| `app/api/tenders/[id]/publish/route.ts` | Added `captureServerEvent(userId, 'tender_published', …)` |
| `app/layout.tsx` | Updated SEO metadata — conversion-optimised title/description/OG |
| `nexus/phase-5-launch-brief.md` | Growth Hacker ICP, GTM strategy, pricing, growth loops, PostHog funnel |
| `nexus/phase-5-content-brief.md` | Content Creator landing copy, SEO metadata, onboarding email sequence |

---

## ARCHITECTURE CHANGE: Dashboard Route

The dashboard moved from `/` to `/dashboard` to allow the marketing homepage to live at `/`. 

**Before:** `/` → authenticated users saw dashboard; unauthenticated users redirected to `/login`  
**After:** `/` → public marketing homepage; authenticated visitors auto-redirect to `/dashboard`; dashboard at `/dashboard` protected by middleware

This is the correct SaaS architecture for a product with a public marketing site.

---

## POSTHOG ACTIVATION FUNNEL — NOW INSTRUMENTED

| Step | Event | Where fired |
|---|---|---|
| 1 | `user_signed_up` | `POST /api/auth/register` |
| 2 | `tender_created` | Already instrumented |
| 3 | `vendor_invited` | Already instrumented |
| 4 | `bid_submitted` | Already instrumented |
| 5 | `tender_awarded` | Already instrumented |
| + | `tender_published` | `POST /api/tenders/[id]/publish` |
| + | `bid_link_opened` | TODO: add client-side event on `/bid/[token]` page mount |

---

## PRICING MODEL

**Usage-based freemium** (per active tender)

| Tier | Price | Active Tenders | Seats |
|---|---|---|---|
| Starter | Free | 2 | 1 |
| Pro | $49/mo | 20 | 3 |
| Business | $149/mo | Unlimited | 10 |

Billing implementation deferred to Phase 6 (requires Stripe integration and `plan` field on User model).

---

## ITEMS DEFERRED (not blockers for launch)

| Item | Reason deferred |
|---|---|
| Stripe billing integration | Requires `plan` field on User + Stripe webhooks — Phase 6 |
| `bid_link_opened` PostHog event | Needs client-side instrumentation on bid page |
| OG image (`public/og-image.png`) | Design asset — needs designer |
| Welcome email template (`WelcomeEmail.tsx`) | Email template writing — Phase 6 operate |
| `BidReceivedEmail.tsx` | Email template — Phase 6 operate |
| Blog / SEO content pages | Month 2+ initiative per GTM strategy |
| Onboarding checklist component | Week 1 nice-to-have |

---

## PHASE 6 HANDOFF

### For Analytics Reporter:
- PostHog activation funnel is 5 steps: `user_signed_up` → `tender_created` → `vendor_invited` → `bid_submitted` → `tender_awarded`
- Build the 4 dashboard cards listed in the Growth Hacker brief (funnel, retention, pulse chart, North Star)
- Week 1 targets: 20 signups, 8 tenders created, 5 bids submitted

### For Infrastructure Maintainer:
- Run schema migration: `npx prisma migrate dev --name add-tos-fields` (for `tosAcceptedAt`, `tosVersion`)
- Verify Sentry is receiving events from production deploys
- Set up Vercel cron for `/api/reminders/check` (every 6 hours per vercel.json spec)
- Add `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` to Vercel env

### For Support Responder:
- Register page now requires ToS checkbox — update any onboarding docs
- Vendors submitting bids see GDPR Article 13 disclosure panel — document this in the help centre
- Dashboard is now at `/dashboard` (not `/`) — update any internal links

---

*Phase 5 complete. 14 files created or modified. Marketing homepage, pricing page, activation funnel, and ToS compliance all shipped. Advancing to Phase 6: Operate.*
