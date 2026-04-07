# TenderFlow AI — Phase 0 Discovery Brief
## NEXUS-Full Pipeline | Aggregated Intelligence Report
**Date:** 2026-04-07 | **Status:** QUALITY GATE PASSED → Advancing to Phase 1

---

## QUALITY GATE ASSESSMENT

All 6 discovery agents completed. Evidence-based findings across all dimensions. No critical unknowns that block Phase 1. Three HIGH-PRIORITY flags handed to Phase 1 teams below.

**Phase 0 verdict: PROCEED TO PHASE 1**

---

## 1. MARKET (Trend Researcher)

- **TAM:** $9.8–10.7B (2025–2026), growing at 9.7% CAGR → $20–22B by 2034
- **RFQ/RFP sub-market:** $7.4B by 2031 at 15.83% CAGR — faster than overall procurement
- **SME segment:** 41% of market, growing faster than enterprise (9.77% CAGR)
- **TenderFlow SAM:** $1.5–2.5B; realistic 3-year SOM $15–80M depending on GTM

**Competitive landscape:**
- Tier 1 (SAP Ariba, Coupa, Jaggaer): $50K–2M+/year, implementation-heavy, not addressable at MVP
- Tier 2 (Tradogram, Procurify, ProcureDesk): PO-management tools, NOT tendering tools — structural gap
- **The tendering-first middle ($0–$1,500/month) is structurally empty**

**Underserved segments (in priority order):**
1. SMBs running 5–20 sourcing events/year with no dedicated procurement staff
2. Nonprofits with grant compliance requirements
3. Public sector / local government (NASPO/NIGP channel)
4. Mid-market companies in the "tool desert" ($50K–$500K annual procurement spend)

**Key trends for Phase 1 strategy:**
- Agentic AI sourcing is the biggest structural shift (73% of procurement orgs piloting AI by 2026)
- Supply chain resilience driving more frequent RFQ cycles (quarterly vs. annual)
- Platform consolidation pressure creating first-time formalization opportunities

---

## 2. USER RESEARCH (UX Researcher)

**Three validated personas:**

| Persona | Role | Key Need | Primary Fear |
|---|---|---|---|
| Marcus | SMB Ops Manager (25-person company) | Get quotes fast, no training required | Tool is built for "someone else" |
| Diana | Enterprise Procurement Officer (2,000-person company) | Auditability, vendor response rates | No ERP integration, no audit trail |
| Priya | Nonprofit Coordinator (12-person org) | Grant compliance documentation | "Am I doing this right?" |

**Top 5 UX risks (must address in Phase 2 design):**
1. **Vendor onboarding friction** — mandatory account creation will kill response rates
2. **Email deliverability confusion** — buyers can't distinguish disinterest from non-delivery
3. **Unstructured bid responses** — reproduces the spreadsheet problem TenderFlow solves
4. **Mobile bid submission** — vendor contacts are frequently mobile-first
5. **Empty state at first tender** — blank form causes abandonment for non-expert users

**6 UX principles for design team:**
1. Vendors must submit a bid in under 3 minutes with no account required
2. Every action has an obvious next step
3. Product absorbs complexity, doesn't expose it
4. Every procurement event produces a shareable paper trail without extra steps
5. Buyer confidence increases at every stage
6. Design for the invited vendor first when building bid features

---

## 3. LEGAL COMPLIANCE (Legal Compliance Checker)

### 10 PRE-LAUNCH BLOCKERS (must be resolved before any vendor data collected):

1. **Privacy Policy** — published, covering GDPR/CCPA/PIPEDA/Quebec Law 25
2. **Terms of Service with GDPR Article 28 DPA** — required before any EU customer onboards
3. **SCCs / EU-region database** — verify Neon's DPA; storing EU PII in US infra without SCCs violates GDPR Chapter V
4. **Internal Record of Processing Activities (RoPA)** — documented lawful basis for each processing activity
5. **Unsubscribe in every outgoing email** — CAN-SPAM + CASL + GDPR requirement
6. **Physical address + sender ID in all emails** — CAN-SPAM mandatory
7. **Cookie consent mechanism** — required if using any analytics (PostHog, GA4)
8. **CASL consent workflow** — for Canadian vendor invitations (penalties up to CAD $10M)
9. **Data breach response SOP** — GDPR 72-hour notification clock requires a documented process
10. **Affirmative ToS acceptance logged** — checkbox + timestamp during onboarding

**Risk summary:** Items 1–3 are genuine regulatory blockers. Items 4–10 are 1–2 day engineering/documentation tasks each. Total compliance cost: 20–40 hours legal + 5–10 days engineering.

---

## 4. COMPETITIVE FEEDBACK (Feedback Synthesizer)

**Top 3 critical complaints driving switching:**
1. **Archaic UI** — "Clunky, steep learning curve, impossible without formal training" (Ariba, Coupa, Jaggaer)
2. **Supplier/vendor portal is so bad, vendors REFUSE to use it** — Coupa Trustpilot: 98% 1-star from vendors; vendors describing it as a reason to decline business
3. **Incomparable quote formats** — Suppliers respond in their own format, forcing manual spreadsheet normalization

**7 day-one product decisions (validated by user feedback):**
1. Zero-registration supplier responses — highest leverage decision
2. Structured response templates as core UX primitive (not a feature add-on)
3. 30-minute first-tender experience as a product metric
4. AI-assisted tender drafting (category-aware, not chatbot wrapper)
5. Supplier experience as first-class product surface
6. Auto-generated comparison matrix as end state of every tender
7. Transparent, published pricing — "no surprise renewals"

**What users actually love (delighters to replicate):**
- Spend visibility that works out of the box (Zip, Coupa analytics)
- Consumer-grade UX requiring no training manual (Zip praised as "far superior to enterprise software")
- Approval workflows that match how the org actually works
- Responsive, proactive customer support (ProcureDesk rated best in class)

---

## 5. ANALYTICS FRAMEWORK (Analytics Reporter)

**North Star Metric:** Successful Tender Completion Rate (STCR)
`(Tenders Closed with Vendor Selected / Total Tenders Created) × 100`
- MVP target: 60% STCR within 90 days of tender creation deadline
- Healthy state: 75%+

**Top 5 events to instrument from day one:**
1. `tender_published` — primary buyer activation event
2. `bid_submitted` — primary vendor activation event + leading STCR indicator
3. `tender_completed` — the North Star event
4. `vendor_invitation_sent` — tracks vendor funnel entry and AI effectiveness
5. `bid_flow_abandoned` (with `step_abandoned` property) — highest-value UX signal

**Analytics stack recommendation:** PostHog (primary — self-hostable, session recording, feature flags, free tier covers MVP) + GA4 (marketing attribution) + Stripe dashboard (revenue)

**MVP success gates:**
- 30 days: 5+ tenders reach completed status with vendor selected
- 60 days: 30% of orgs run 2+ tenders; NPS 25+
- 90 days: One tender >$100K contract value processed; MRR $8–15K

---

## 6. TECH STACK VALIDATION (Tool Evaluator)

**Overall verdict: Stack is sound. 3 critical pre-build fixes required.**

| Tool | Rating | Action Required |
|---|---|---|
| Next.js 14+ App Router | STRONG FIT | Pin version; handle async params on v15 |
| Tailwind + shadcn/ui | STRONG FIT | Toast → use Sonner consistently |
| Prisma | STRONG FIT | **CRITICAL: 2-connection-string setup required** |
| Neon PostgreSQL | STRONG FIT | **CRITICAL: Use @prisma/adapter-neon** |
| NextAuth v5 | ACCEPTABLE | **CRITICAL: JWT strategy required + type augmentation file** |
| Resend + react-email | STRONG FIT | Domain DNS verification (48hr lead time) |
| pdf-parse | **CONCERN** | Webpack fix required; scanned PDF fallback needed |
| OpenAI gpt-4o | STRONG FIT | `maxDuration = 60` on parse-pdf route |
| Vercel Blob | STRONG FIT | Use client-upload pattern for files >4.5MB |
| Vercel | STRONG FIT | Pro plan needed for >10s function timeouts |

**Critical fixes before first line of feature code:**
1. Add `DIRECT_URL` to `.env` + `directUrl` to `schema.prisma` + install `@prisma/adapter-neon`
2. Add `session: { strategy: "jwt" }` to NextAuth config
3. Create `types/next-auth.d.ts` with `id` and `role` type augmentation
4. Add `experimental.serverExternalPackages: ['pdf-parse']` to `next.config.js`
5. Add `CRON_SECRET` check to `/api/reminders/check`

**Missing tools to add to stack:**
- `@upstash/ratelimit` — rate limiting on public routes (security requirement)
- `@sentry/nextjs` — error monitoring (production errors invisible without this)
- `bcryptjs` (NOT `bcrypt` — native binding breaks on Vercel)
- `country-list` — for vendor country select
- `papaparse` + `@types/papaparse` — CSV import

**Cost at MVP scale (100 users, 50 tenders/month):** $8–15/month (OpenAI only). Everything else runs on free tiers.

---

## PHASE 1 HANDOFF PACKAGE

### For Studio Producer + Senior PM:
- Market gap confirmed: tendering-first, $0–$1,500/month segment is structurally empty
- Primary GTM motion: self-serve, SMB-first, then walk up-market
- 10 legal/compliance blockers must be scheduled into sprint plan before launch
- Recommended timeline: compress Phase 2 foundation to 1 week (stack is well-defined, no unknowns)

### For UX Architect:
- Design system priority order: vendor bid submission flow (mobile-first) → tender creation + template selection → bid comparison view → buyer dashboard
- 6 UX principles are design constraints, not aspirational ideals
- Must validate vendor submission flow with moderated usability tests before build

### For Brand Guardian:
- Product is general-purpose, not finance-specific — positioning must work for a cafe and an enterprise equally
- Core brand promise: "From RFQ to award in one place, without implementation consultants"
- Transparent pricing is a brand differentiator

### For Backend Architect:
- 5 critical pre-build fixes (see Section 6) must be resolved in day 1 of Phase 2 scaffolding
- Rate limiting is a security requirement, not optional
- Add `DIRECT_URL` to spec — current spec only has `DATABASE_URL`

### For Finance Tracker:
- MVP cost: ~$8–15/month operational
- Recommended pricing range: $99–$499/month per organization (fills structural gap between Tradogram ceiling and ProcureDesk floor)
- Vercel Pro ($20/month) should be budgeted from day one for real client deployments

---

*Phase 0 complete. All 6 agents passed quality gate. Advancing to Phase 1: Strategy.*
