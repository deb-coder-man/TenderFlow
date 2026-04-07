# TenderFlow Phase 5 — Launch Brief
**Date:** 2026-04-07  
**North Star Metric:** Successful Tender Completion Rate (STCR) — % of tenders reaching AWARDED status  
**Audience:** Founder + dev team handoff

---

## 1. ICP — Ideal Customer Profiles (ranked by acquisition ease)

### Persona 1 — Operations Manager at an SME (50–500 employees)
**Title:** Operations Manager / Office Manager / Procurement Lead  
**Company type:** Professional services firm, construction subcontractor, property management company, light manufacturing  
**Pain point:** Running tenders over email and spreadsheets. Vendor responses land in inboxes scattered across threads. Comparing bids means building a manual spreadsheet every time. No audit trail.  
**Why easiest to acquire:** Low barrier to try (no legal/IT approval needed), credit card on hand, immediate pain, decision-maker is the user. Job titles are easily targetable on LinkedIn. Product value is obvious in a single demo.  
**Acquisition channel:** LinkedIn organic (founder posts, "How I run RFQs" content) + direct outreach to operations job titles

---

### Persona 2 — Procurement Officer at an NGO or International Development Organisation
**Title:** Procurement Officer / Finance & Admin Manager  
**Company type:** NGO, INGO, development agency, humanitarian organisation  
**Pain point:** Donor compliance requires documented competitive procurement. They already follow a process but it lives in Word docs and emails. Audit evidence is painful to produce. Budget pressure means no enterprise procurement software.  
**Why second easiest:** High intent — they *must* run competitive tenders by policy, not by choice. Community is tightly networked (LinkedIn groups, Devex, Bond UK). "Zero-registration vendor submission" directly solves their field vendor problem where vendors have poor connectivity.  
**Acquisition channel:** Niche community content (Devex, Bond, OECD procurement forums) + outreach to NGO LinkedIn groups

---

### Persona 3 — Sourcing Manager at a Mid-Market Company
**Title:** Sourcing Manager / Category Manager / Indirect Procurement Manager  
**Company type:** Mid-market company (500–2,000 employees) without a full P2P suite (no SAP Ariba, Coupa)  
**Pain point:** Enterprise procurement tools are over-engineered and $50k+/year. They need structured competitive quoting for indirect categories (IT hardware, facilities, marketing). Current workaround is ad-hoc.  
**Why third:** Longer sales cycle. May need IT sign-off. Higher deal value (justifies patience). Harder to reach with organic content alone.  
**Acquisition channel:** G2/Capterra reviews + Google search ads on "RFQ software for small teams" + cold email to sourcing titles

---

## 2. Go-to-Market Strategy

### Primary Channel — Founder-Led Content on LinkedIn (highest ROI, near-zero CAC)
The ICP (operations managers, procurement officers) is dense on LinkedIn. Bootstrapped SaaS can compete here without budget.

**Content strategy:**
- Post 3x/week from the founder account. Mix: (1) procurement process tips, (2) behind-the-scenes build stories, (3) "we just launched X" milestone posts
- Angle: "Fair, fast procurement without the enterprise bloat"
- Every post ends with a soft CTA to the free tier — never a hard pitch
- Reply to every comment within 2 hours for the first 90 days. LinkedIn algorithm rewards this disproportionately.

**Why it works here:** Vendor bid submissions require zero registration. Buyers who see the product can immediately share a bid link to vendors — the vendor experience is a live demo. This is a natural conversation starter in a LinkedIn DM.

### Secondary Channel — Targeted Cold Outreach (1:1, not blasted)
- Build a list of 200 operations managers and procurement officers at NGOs and SMEs using LinkedIn Sales Navigator or Apollo.io
- Send 20 personalised outreach messages per week from the founder's personal account. Not a template blast — reference their organisation's actual work.
- Offer a 15-minute "we'll set up your first tender live on screen" onboarding call
- Target response rate: 15%. Target demo-to-signup conversion: 40%.

### Launch Sequencing

**Week 1 — Controlled Launch (Friends, Former Colleagues, Beta Users)**
- Deploy the homepage, pricing page, and waitlist/signup flow to production
- Personally email 50 people the founder knows who work in procurement or operations. Ask for 15-minute feedback sessions, not just signups.
- Post one "we launched" announcement on LinkedIn — founder personal account, not a company page
- Set up the PostHog activation funnel (see Section 7) so data starts flowing from day 1
- Goal: 20 signups, 5 tenders created, qualitative feedback on onboarding friction

**Weeks 2–4 — Content Engine + Direct Outreach**
- Publish first 3 LinkedIn posts. Topic 1: "Why procurement email chains are a liability (and what we built instead)". Topic 2: "The vendor who can't register for yet another portal — we solved this". Topic 3: case study from a Week 1 beta user if one is willing.
- Begin cold outreach sequence (20 messages/week)
- Submit to ProductHunt for a launch day in Week 3. Schedule for a Tuesday. Prep 5 "hunter" supporters who will upvote and comment in the first hour.
- List on SaaS directories: BetaList, SaaS Hub, There's An AI For That (AI angle: PDF-to-tender extraction), Futurepedia
- Goal: 75 total signups, 15 tenders created, first paying customer

**Month 2+ — Compound and Optimise**
- Analyse PostHog funnel. Identify the biggest drop-off step. Fix it before adding more top-of-funnel volume.
- If tender_created → vendor_invited drop-off is >40%, build a "quick start" vendor import guide or in-app tooltip sequence
- Introduce the referral mechanic (see Growth Loops section)
- Begin SEO content: target "RFQ template", "how to run an RFP", "vendor comparison spreadsheet" — these are high-intent, low-competition queries
- Reach out to 3 procurement consultants or freelancers who advise NGOs/SMEs. Offer a revenue share or affiliate deal. They refer clients; you pay 20% of first year ARR.
- Goal: first $1,000 MRR, 10+ completed tenders (AWARDED status)

---

## 3. Pricing Recommendation

**Model: Usage-Based Freemium**

**Justification:**  
- Freemium removes all friction for the primary acquisition motion (founder outreach + LinkedIn). No credit card barrier means 3–5x higher signup-to-activation conversion vs paid-only.
- Usage-based (per active tender) aligns cost with value delivered. A buyer running 1 tender/year pays less than one running 20 — which is fair and reduces churn from low-volume users.
- Per-seat pricing would penalise the NGO persona (they want to invite many vendors, not add many internal seats). Usage-based is the right fit for this workflow.
- The current schema supports this cleanly: tenders are the natural billing unit.

**Tiers:**

| Tier | Name | Price | Limits | Target persona |
|------|------|-------|--------|----------------|
| Free | Starter | $0/mo | 2 active tenders, 5 vendors per tender, 1 user seat | Individuals, pilots, small NGOs |
| Paid | Pro | $49/mo | 20 active tenders, unlimited vendors, 3 user seats, PDF AI extraction, reminder emails | Operations managers at SMEs |
| Paid | Business | $149/mo | Unlimited tenders, unlimited vendors, 10 user seats, priority support, CSV bulk import, custom branding on bid page | Procurement teams, mid-market |

**Notes for implementation:**
- "Active tender" = status is ACTIVE or CLOSED but not yet AWARDED/archived. DRAFT tenders do not count against the limit.
- The Starter tier must include enough to reach AWARDED on at least 1 tender — the free experience must prove the North Star metric or upgrades won't happen.
- Add a soft upgrade prompt when a Starter user attempts to create a 3rd tender, not a hard block. Show "You've used 2/2 free tenders — upgrade to Pro for $49/mo" with a one-click checkout link.

---

## 4. Launch Assets Needed

These are the files/pages a developer needs to build before launch. Ordered by priority.

### Blocker (must exist before any public traffic)

1. `app/(public)/page.tsx` — Public homepage/landing page. Hero, value proposition ("Create a tender in 5 minutes, collect bids without vendor registration"), 3 feature highlights, social proof placeholder, single CTA to `/register`. Must have `export const metadata` with OG image.

2. `app/(public)/pricing/page.tsx` — Pricing page rendering the three tiers above. Static. Include a FAQ section addressing "what counts as an active tender" and "can I cancel anytime". Links to `/register?plan=pro` etc. with query param for pre-selecting plan at registration.

3. `public/og-image.png` — 1200x630 Open Graph image. Used by the existing `metadata.openGraph` in `app/layout.tsx`. Without this, every LinkedIn/Twitter share shows a blank preview.

### High Priority (Week 1)

4. `app/(public)/layout.tsx` — Layout wrapper for public pages (homepage, pricing, terms, privacy). Needs a marketing nav (logo, "Pricing", "Sign in", "Get started" CTA button) and a footer (links to /terms, /privacy, contact email). Currently missing — terms/privacy pages render without any nav chrome.

5. `components/waitlist/WaitlistForm.tsx` + `app/api/waitlist/route.ts` — Email capture form for visitors not ready to register. Stores email to DB (add a `Waitlist` model to Prisma schema) and sends a confirmation via Resend. Allows launch on ProductHunt before full onboarding is polished.

6. `app/(public)/lp/[slug]/page.tsx` — Dynamic landing page for channel-specific variants ("for NGOs", "for construction", "for property managers"). Each slug maps to a JSON config with tailored headline, sub-headline, and feature callouts. Enables A/B testing messaging per ICP without separate deploys.

### Important (Week 2)

7. `components/onboarding/OnboardingChecklist.tsx` — In-dashboard checklist shown to new users: "Create your first tender", "Invite a vendor", "Collect your first bid". Drives activation. Dismissible. State stored in `localStorage` or a new `UserOnboarding` DB table.

8. `app/(dashboard)/settings/billing/page.tsx` — Billing settings page. Shows current plan, usage (tenders used / limit), and a link to Stripe Customer Portal or upgrade CTA. Even on free plan this page must exist so users can see their limits.

9. `emails/WelcomeEmail.tsx` — React Email template sent on registration via Resend. Contains the onboarding checklist as email content, links to `/tenders/new`, and the founder's direct email for questions. Critical for activation.

10. `emails/BidReceivedEmail.tsx` — Transactional email to the buyer when a `bid_submitted` event fires. Links directly to the tender's bid comparison page. This is the "aha moment" delivery email — it must exist before launch.

### SEO / Discovery (Month 2)

11. `app/sitemap.ts` — Next.js sitemap route. Include `/`, `/pricing`, `/terms`, `/privacy`, and any future blog/content routes. Automatically submitted to Google Search Console on deploy.

12. `app/(public)/blog/[slug]/page.tsx` + `content/blog/` — MDX-based blog for SEO content. First three articles: "RFQ template free download", "How to compare vendor bids fairly", "Procurement process checklist for NGOs".

---

## 5. Key Metrics and Targets

All targets assume a bootstrapped launch with no paid advertising spend in the first 90 days.

### Week 1
| Metric | Target |
|--------|--------|
| Signups | 20 |
| Tenders created | 8 |
| Vendors invited (total across all tenders) | 25 |
| Bids submitted | 5 |
| STCR | Not meaningful yet — track as leading indicator only |
| Revenue | $0 (freemium launch) |

### Month 1
| Metric | Target |
|--------|--------|
| Signups (cumulative) | 100 |
| Tenders created (cumulative) | 35 |
| Tenders reaching AWARDED status | 5 |
| STCR | 14% (5/35) — baseline to improve from |
| Paying customers | 3 |
| MRR | $150 |
| Bid submission rate (invited vendors who bid) | 30% |

### Month 3
| Metric | Target |
|--------|--------|
| Signups (cumulative) | 400 |
| Tenders created (cumulative) | 180 |
| Tenders reaching AWARDED status | 45 |
| STCR | 25% |
| Paying customers | 20 |
| MRR | $1,200 |
| CAC (blended) | <$30 (founder time only, no paid ads) |
| LTV estimate (Pro, 12-month avg) | $480 — LTV:CAC ratio 16:1 |
| Activation rate (signup → first tender created within 7 days) | 45% |

---

## 6. Growth Loops

### Loop 1 — Vendor Bid Submission as a Distribution Channel (built-in, zero cost)

**How it works:**
Every time a buyer on TenderFlow invites vendors, those vendors receive a personalised email with a bid link. The bid submission page (`/bid/[token]`) already displays the TenderFlow logo and the footer text "Powered by TenderFlow · tenderflow.app". Every vendor who submits a bid is exposed to the brand.

Vendors are buyers too. A vendor submitting bids for construction services likely also issues their own tenders for subcontractors, materials, and services.

**The loop:**
1. Buyer creates tender → invites 5 vendors
2. Each vendor sees TenderFlow branding on the bid page
3. Vendor clicks "tenderflow.app" link in footer → lands on homepage → signs up
4. New buyer creates tender → invites vendors → loop repeats

**K-factor potential:** If 1 in 20 vendor contacts converts to a buyer account, and each tender invites an average of 6 vendors, each new buyer generates 6 vendor impressions × 5% conversion = 0.3 secondary signups. K-factor = 0.3 at launch. Grows as average vendors-per-tender increases. This does not require any code changes — only ensure the "Powered by TenderFlow" link on `/bid/[token]` routes to the marketing homepage, not the app root.

**Lever to pull:** Add a single line below the BidForm submit button confirmation screen: "Run your own procurement process on TenderFlow — free to start." Link to `/register`. This is the `BidConfirmation` component (`components/bid/BidConfirmation.tsx`). One line of copy, compounding impact.

---

### Loop 2 — Bid Comparison Email as a Referral Trigger (requires small feature addition)

**How it works:**
When a buyer receives bids, they need to share the comparison with colleagues or a finance approver who is not in TenderFlow. Today this happens by forwarding a screenshot or copy-pasting into a spreadsheet.

**The loop:**
1. Buyer receives bids → wants to share comparison with their CFO or board
2. TenderFlow sends or the buyer generates a "Bid Summary Report" — a read-only, shareable URL (`/tenders/[id]/report?token=[shareToken]`) or a formatted PDF
3. The CFO/colleague receives a polished procurement report branded with TenderFlow
4. CFO recognises the product → next time they need a tender, they already know TenderFlow
5. Word-of-mouth referral within the buyer's organisation or network

**What needs to be built:** A `shareToken` field on the `Tender` model (one-time generated UUID), a read-only report route, and a "Share this comparison" button on the BidComparisonTable. The Resend email infrastructure is already in place.

**Why this is a strong loop:** Finance approvers and CFOs are exactly the economic buyers for upgrading from Starter to Pro. They see the output before they know the product — the report sells the upgrade without a sales call.

---

## 7. PostHog Activation Funnel

Define this as a funnel in PostHog UI: Insights → Funnels. Use the events exactly as named in the codebase.

### 5-Step Funnel: Signup → STCR

| Step | PostHog Event | Description | Healthy conversion |
|------|--------------|-------------|-------------------|
| 1 | `user_signed_up` | User completes `/register` form — account created. This event should be fired from `app/api/auth/register/route.ts` using `captureServerEvent`. If not yet instrumented, add it. | Baseline (100%) |
| 2 | `tender_created` | User creates their first tender (DRAFT or ACTIVE). Already instrumented. Measures onboarding activation — did they do the core action? | Target: 50% of signups |
| 3 | `vendor_invited` | At least one vendor is invited to that tender. Already instrumented. Measures whether the buyer completed the workflow setup. | Target: 70% of tender creators |
| 4 | `bid_submitted` | At least one vendor submits a bid on that tender. Already instrumented. This is the key value delivery moment — the buyer receives something of value. | Target: 50% of tenders with invited vendors |
| 5 | `tender_awarded` | Buyer marks the tender as AWARDED. Already instrumented. This is the North Star — STCR. | Target: 60% of tenders with bids |

### Overall funnel target (Month 3):
signup → tender_created: 50%  
tender_created → vendor_invited: 70%  
vendor_invited → bid_submitted: 50%  
bid_submitted → tender_awarded: 60%  
**End-to-end STCR from signup: ~10.5%** — the funnel product of the above. Every 100 signups should produce ~10-11 awarded tenders.

### Additional PostHog instrumentation needed before launch:

- `user_signed_up` — fire from `POST /api/auth/register` using `captureServerEvent(newUser.id, 'user_signed_up', { organizationName, plan: 'starter' })`
- `tender_published` — fire when tender status transitions from DRAFT → ACTIVE (the `POST /api/tenders/[id]/publish` endpoint). Distinct from `tender_created`. Tracks whether draft tenders get activated.
- `bid_link_opened` — fire a client-side event on the `/bid/[token]` page mount. Measures vendor engagement rate (vendor opened link / vendor received email).

### PostHog dashboard to build on day 1:
1. The 5-step funnel above, filtered to `last 30 days`
2. A retention cohort: users who created a tender on Day 0, did they return within Day 7?
3. A bar chart of `tender_created` events per day — the pulse metric
4. A single number card: unique users who fired `tender_awarded` this month — the North Star on the wall
