# TenderFlow AI — Phase 1 Strategy Brief
## NEXUS-Full Pipeline | Aggregated Strategy Report
**Date:** 2026-04-07 | **Status:** QUALITY GATE PASSED → Advancing to Phase 2

---

## QUALITY GATE ASSESSMENT

All 7 strategy agents completed. Architecture defined, sprint plan sequenced, financial model validated, design system specified, feature priority order locked. No critical unknowns blocking Phase 2 foundation work.

**Phase 1 verdict: PROCEED TO PHASE 2**

---

## 1. BRAND IDENTITY (Brand Guardian)

**Tagline:** "Run a fair process. Fast."

**Brand positioning:** General-purpose procurement infrastructure — works for a 12-person nonprofit, a 200-person manufacturer, and a 2,000-person enterprise without adjustment. Not a finance tool. Not an enterprise procurement suite. A tendering workflow product anyone can learn in an afternoon.

**Brand promise:** From RFQ to award in one place, without implementation consultants or surprise renewal fees.

**Color system:**
| Token | Hex | Use |
|---|---|---|
| Trust Blue (primary) | `#1E5FCC` | Primary actions, nav, buyer-facing CTAs |
| Amber (accent) | `#F59E0B` | Urgency, deadlines, warnings |
| Teal (vendor) | `#0EA5A0` | All vendor-facing surfaces (`/bid/*`) |
| Slate-900 | `#0f172a` | Dark mode backgrounds |

**Design system primary palette (UX Architect spec):**
- Primary action: `#14b8a6` (teal-500) with `#0d9488` hover
- Accent: `#f59e0b` amber (used sparingly for deadlines/urgency)
- Success: `#22c55e` | Warning: `#f59e0b` | Destructive: `#ef4444`
- Dark mode: bg `#0f172a` / surface `#1e293b` / border `#334155`

**Typography:** Inter (buyer app) / system-ui fallback (vendor bid page for fastest mobile load)

**Voice principles:** Direct, plain-language, no procurement jargon. Confidence over formality. Never say "leverage" or "streamline."

---

## 2. PRODUCT ARCHITECTURE (Backend Architect)

### Tech Stack (locked)
- **Framework:** Next.js 14+ App Router
- **Database:** Neon PostgreSQL + Prisma + `@prisma/adapter-neon`
- **Auth:** NextAuth v5, Credentials provider, JWT strategy (required)
- **Email:** Resend + react-email
- **AI:** OpenAI gpt-4o (PDF parsing + email generation)
- **Storage:** Vercel Blob (client-upload pattern for files >4.5MB)
- **Analytics:** PostHog (primary) + GA4 (marketing attribution)
- **Error monitoring:** Sentry (`@sentry/nextjs`)
- **Rate limiting:** `@upstash/ratelimit` on public `/bid/[token]` route

### Data Model (Prisma schema)
```prisma
model User { id, email, passwordHash, name, organizationName, role(ADMIN/USER), createdAt }
model Tender { id, title, description, category, requirements, userId, status, budget, deadline, createdAt }
model Vendor { id, userId, name, email, phone, address, country, website, categoryTags, certifications, yearsInBusiness, notes }
model TenderVendor { tenderId, vendorId (composite PK), responseToken(unique), invitedAt, reminderSentAt }
model Bid { tenderId, vendorId (@@unique), quotedPrice, notes, pdfUrl, submittedAt }
```

### 10 API Routes (all with Zod validation)
| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth/[...nextauth]` | ALL | — | NextAuth handler |
| `/api/tenders` | POST | Yes | Create tender |
| `/api/tenders/[id]/vendors` | POST | Yes | Add vendors to tender |
| `/api/tenders/[id]/send-emails` | POST | Yes | Send invitations via Resend |
| `/api/parse-pdf` | POST | Yes | OpenAI PDF extraction (`maxDuration = 60`) |
| `/api/vendors` | GET, POST | Yes | List / create vendors |
| `/api/vendors/import` | POST | Yes | CSV bulk import |
| `/api/bid/[token]` | GET, POST | No | Public tokenized bid submission |
| `/api/reminders/check` | POST | CRON_SECRET | Send deadline reminders |
| `/api/upload` | POST | Yes | Vercel Blob upload handler |

### Critical Day-1 Pre-Build Fixes (must complete before any feature code)
1. Add `DIRECT_URL` to `.env` + `directUrl` to `schema.prisma` + `@prisma/adapter-neon`
2. Add `session: { strategy: "jwt" }` to NextAuth config
3. Create `types/next-auth.d.ts` — augment `id: string` + `role` on Session and JWT
4. Add `serverExternalPackages: ['pdf-parse']` to `next.config.js`
5. Add `CRON_SECRET` Bearer header guard to `/api/reminders/check`

---

## 3. DESIGN SYSTEM (UX Architect)

### Information Architecture
```
/                    → redirect to /login or / (dashboard)
(auth)               no sidebar, centered card
  /login             Credential login — buyer only
  /register          Account creation — buyer only
(dashboard)          Protected, sidebar + header shell — buyer only
  /                  Dashboard home — metrics, active tenders, Recharts
  /tenders           Tender list
  /tenders/new       New tender wizard (PDF upload + AI extraction)
  /tenders/[id]      Tender detail — bid tracking, invite flow, comparison
  /vendors           Vendor database — searchable, filterable, CSV import
  /vendors/[id]      Vendor profile — history, bid participation, tags
  /analytics         Analytics — STCR, bid range, trend charts
(public)             No auth, mobile-first — vendor facing
  /bid/[token]       Bid submission — tokenized, expires at deadline
```

### Component Architecture
- **Shared:** `AppSidebar`, `AppHeader`, `DataTable`, `StatCard`, `EmptyState`, `FileUpload`, `ConfirmDialog`
- **Tender:** `TenderCard`, `TenderForm`, `TenderStatusBadge`, `BidComparisonTable`
- **Vendor:** `VendorCard`, `VendorForm`, `CSVImportModal`, `QualificationBadge`
- **Bid:** `BidForm` (mobile-first, zero registration), `BidConfirmation`, `BidDeadlineCountdown`
- **Email (react-email):** `VendorInvitationEmail`, `ReminderEmail`

### UX Constraints (non-negotiable design rules)
1. Vendors submit in under 3 minutes, zero account required
2. Every action has an obvious next step (no dead ends)
3. Product absorbs complexity — never expose raw data
4. Every tender auto-generates a shareable paper trail
5. Buyer confidence must increase at every stage
6. Design for the invited vendor first on all bid features

### Typography + Spacing
- 16px base, Inter, 4px grid spacing system
- Dark mode supported via CSS custom properties and `data-theme` attribute
- Vendor bid page uses `system-ui` (no Inter load for fastest mobile render)

---

## 4. FEATURE PRIORITY ORDER (Sprint Prioritizer)

### Priority Matrix
| Feature | Priority Score | Build Order |
|---|---|---|
| Compliance (10 legal items) | 21.5 | 1 — gates everything |
| Bid Submission (tokenized, zero-login) | 21.0 | 2 — North Star driver |
| Tender Creation (PDF + AI extract) | 19.5 | 3 — core entity |
| Vendor Management (CRUD + CSV) | 16.0 | 4 — feeds invitations |
| AI Communication System (email + reminders) | 13.0 | 5 |
| Vendor Qualification Checks | 13.0 | 6 — low complexity |
| Dashboard (RSC + Recharts) | 11.5 | 7 |
| Analytics Instrumentation (PostHog) | 11.5 | 8 — before real users |

**Critical path:** Compliance → Tender Creation → Vendor Management → Bid Submission → Dashboard

### MoSCoW for MVP
**Must:** Auth, Tender CRUD, Vendor CRUD, Bid Submission (tokenized), AI email invitation, Compliance pages (ToS/Privacy/Cookie consent), PostHog instrumentation
**Should:** PDF parsing + AI extraction, CSV import, Vendor qualification checks, Deadline reminders (cron), Dashboard with STCR
**Could:** Recharts bid comparison visualization, Admin role, Bid PDF attachment
**Won't (MVP):** CSV export, Bid likelihood score, Multi-org support, Mobile app, Webhook integrations

---

## 5. SPRINT PLAN (Senior PM)

### Velocity Assumptions
- Solo developer: double all estimates
- Two-person team (FSE + DevOps/QA): add 30% coordination overhead
- Task sizing: 30–90 minutes each; 4–5 tasks/developer/day
- Resend DNS propagation (48hr): must initiate by Sprint 1 Day 2

### 7-Week Sprint Schedule
| Week | Sprint | Goal | Milestone |
|---|---|---|---|
| 1 | Sprint 1 | Scaffolding + Phase 0 fixes | Dev env working end-to-end |
| 2 | Sprint 2 | Auth + Tender CRUD + Vendor CRUD | Authenticated user can create tenders and manage vendors |
| 3 | Sprint 3 | PDF Upload + Parse + Compliance Sprint | PDF → AI extraction working; legal docs drafted |
| 4 | Sprint 4 | Email System + Bid Submission | Full invitation → bid flow functional |
| 5 | Sprint 5 | Dashboard + Qualification Checks | Dashboard live with real data |
| 6 | Sprint 6 | Polish + Compliance Integration + QA | Compliance integrated; mobile-first verified |
| 7 | Sprint 7 | Hardening + Seed + Deployment | Production-ready Vercel deploy; QA sign-off |

### Hard Blockers (must resolve in order)
1. Neon dual-URL Prisma setup → blocks ALL queries
2. NextAuth JWT config + type augmentation → blocks ALL auth routes
3. Resend DNS propagation (48hr lead time) → blocks live email
4. `pdf-parse` webpack fix → blocks PDF feature
5. Compliance items 1–3 (Privacy Policy, ToS/DPA, SCC) → regulatory gate before collecting vendor data

---

## 6. FINANCIAL MODEL (Finance Tracker)

### Pricing: Flat Monthly Tiers
| Tier | Price | Tenders/month | Users | Target Persona |
|---|---|---|---|---|
| Starter | $99/mo | 5 | 3 | Marcus — SMB Ops Manager |
| Growth | $249/mo | 20 | 10 | Mid-market procurement team |
| Pro | $499/mo | Unlimited | Unlimited | Diana — Enterprise; Priya — Nonprofit |

**Go-to-market:** 14-day free trial (no credit card required). Transparent public pricing page is a brand differentiator.

### Unit Economics
| Metric | MVP Stage | Mature |
|---|---|---|
| Blended ACV | ~$2,988 | ~$3,588 |
| Monthly churn | 6% | 3% |
| LTV | $2,671 | $6,233 |
| CAC (self-serve) | $160 | $160 |
| CAC (outbound) | $800–1,200 | $800 |
| LTV:CAC ratio | 16.7:1 (self-serve) | 39:1 (mature) |
| Payback period | 1.6 months | 1.3 months |

### Infrastructure Cost at MVP Scale (100 users, 50 tenders/month)
**$8–15/month** (OpenAI only; Neon/Vercel/PostHog/Resend all free tiers)

### 12-Month Revenue Targets
- **Break-even (Conservative):** Month 8 at 40 paying customers (~$9,960 MRR)
- **Realistic:** 90 customers by Month 12 → $22,410 MRR
- **Optimistic:** 200 customers → $49,800 MRR

### 6 Weekly Financial KPIs
1. New paying customers (weekly)
2. Trial-to-paid conversion rate (target: 15–25%)
3. MRR and MRR growth rate
4. Average Revenue Per Account (ARPA)
5. Net Revenue Retention (target: >100% by Month 6)
6. CAC by channel (self-serve vs outbound)

---

## 7. STUDIO PLAN (Studio Producer)

### Master Timeline (12 weeks)
- **Weeks 1–7:** Build (7 sprints per Senior PM plan above)
- **Week 8:** Internal QA + hardening + seed data
- **Weeks 9–10:** Beta with 3–5 invited orgs
- **Week 11:** Legal/compliance final review + Vercel Pro deployment
- **Week 12:** Public launch + Growth/Marketing activation

### Top 3 Risks (Phase 1 risk register)
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Resend deliverability — emails land in spam | HIGH | HIGH | Domain warm-up, SPF/DKIM/DMARC records, Resend reputation monitoring |
| PDF parsing quality — scanned PDFs fail | MEDIUM | HIGH | Fallback extraction prompt; warn user; allow manual field entry |
| Vendor adoption — vendors refuse tokenized links | MEDIUM | HIGH | Email preview mode, mobile-first form, 3-minute benchmark testing |

### Communication Cadence
- Daily: async standup (written, async)
- Weekly: sprint review + demo (Fridays)
- Bi-weekly: stakeholder sync
- Gate reviews: end of each sprint before advancing

---

## PHASE 2 HANDOFF PACKAGE

### For DevOps Automator:
- Vercel Pro required from day one (>10s function timeouts for PDF routes)
- Neon project creation + two connection strings (pooled + direct) on first deploy
- Cron job configuration: `/api/reminders/check` with `CRON_SECRET` header
- PostHog API key must be in env before first deploy

### For Frontend Developer:
- shadcn/ui components exclusively (Sonner for toasts, not legacy Toast)
- Mobile-first required on all `/bid/*` routes
- `react-hook-form` + Zod for every form
- Design tokens in `app/globals.css` per UX Architect spec above

### For Backend Architect (Phase 2 scaffolding):
- Day 1 tasks 1.1–1.5 are pre-build blockers — nothing else starts until these are done
- `lib/prisma.ts`, `lib/auth.ts`, `types/next-auth.d.ts`, `lib/env.ts` are the four foundation files
- `lib/openai.ts` exports: `parseTenderDocument(text)` + `generateInvitationEmail(context)`

### For Infrastructure Maintainer:
- Rate limiting required on `/bid/[token]` (Upstash) before beta
- Sentry error monitoring configured before any real users onboard
- `BLOB_READ_WRITE_TOKEN` required; use client-upload pattern for files >4.5MB

---

*Phase 1 complete. All 7 agents passed quality gate. Advancing to Phase 2: Foundation.*
