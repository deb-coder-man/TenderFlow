# TenderFlow AI — Build Prompt for AI Coding Assistant

## Overview

Build a production-quality full-stack MVP called **TenderFlow AI** — a web application that automates the procurement tendering process for any organization that needs to solicit and manage bids from vendors or suppliers. The product is used by procurement managers, operations teams, and purchasing departments across industries — from a cafe sourcing coffee beans to an enterprise managing multi-vendor RFPs.

**Primary user persona:** A procurement manager or operations lead who receives or drafts an RFQ/RFP document (PDF), needs to notify all relevant vendors, track their bid submissions, and report response progress to leadership — all within a defined procurement deadline.

**What success looks like for the MVP:**
- A user can upload an RFQ/RFP PDF, have it parsed automatically, invite vendors via AI-drafted emails, and see a live bid tracking dashboard — end to end — without touching code.

---

## Tech Stack (Non-Negotiable for MVP)

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14+ (App Router) | Full-stack in one codebase, Server Actions, API Routes, RSC |
| Styling | Tailwind CSS + shadcn/ui | Polished components without custom CSS overhead |
| ORM | Prisma | Type-safe DB access, easy migrations, excellent DX |
| Database | PostgreSQL via Neon (serverless) | Free tier, serverless-friendly, works with Prisma |
| Auth | NextAuth.js v5 (Auth.js) | Credential + OAuth support, session management built in |
| Email | Resend (with react-email templates) | Modern API, generous free tier, React component emails |
| PDF Parsing | pdf-parse (npm) | Server-side PDF text extraction, no external service needed |
| AI | OpenAI API (gpt-4o) | Document extraction + email generation |
| File Storage | Vercel Blob | Simple, integrated blob storage for uploaded PDFs |
| Deployment | Vercel | Zero-config deployment, native Next.js support |

Do not use plain React + Express. Do not use raw fetch for DB queries. Use the stack above exactly.

---

## Project Structure

```
tenderflow/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx               # Sidebar + nav shell
│   │   ├── page.tsx                 # Dashboard home
│   │   ├── tenders/
│   │   │   ├── page.tsx             # List all tenders
│   │   │   ├── new/page.tsx         # Create new tender
│   │   │   └── [id]/page.tsx        # Single tender detail + management
│   │   ├── vendors/
│   │   │   ├── page.tsx             # Vendor list
│   │   │   └── [id]/page.tsx        # Vendor detail
│   │   └── analytics/page.tsx
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── tenders/route.ts
│       ├── tenders/[id]/route.ts
│       ├── vendors/route.ts
│       ├── vendors/[id]/route.ts
│       ├── bids/route.ts
│       ├── upload/route.ts          # PDF upload → Vercel Blob
│       ├── parse-pdf/route.ts       # PDF text → OpenAI extraction
│       └── send-emails/route.ts     # Generate + send via Resend
├── components/
│   ├── ui/                          # shadcn/ui generated components
│   ├── dashboard/                   # Dashboard-specific components
│   ├── tenders/                     # Tender form, tender card, etc.
│   ├── vendors/                     # Vendor table, import modal
│   └── emails/                      # react-email templates
├── lib/
│   ├── prisma.ts                    # Prisma client singleton
│   ├── openai.ts                    # OpenAI client + helper functions
│   ├── auth.ts                      # NextAuth config
│   ├── resend.ts                    # Resend client
│   └── validations.ts               # Zod schemas
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── .env.local.example
└── README.md
```

---

## Database Schema

Define the following in `prisma/schema.prisma`. Use `cuid()` for all IDs. Use `@updatedAt` on all update timestamps.

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String?
  passwordHash String?
  role         Role     @default(USER)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  tenders      Tender[]
}

enum Role {
  ADMIN
  USER
}

model Tender {
  id                  String         @id @default(cuid())
  name                String
  estimatedValue      Decimal        @db.Decimal(18, 6)  # Estimated contract value / budget
  deadline            DateTime
  status              TenderStatus   @default(DRAFT)
  pdfUrl              String?                            # Vercel Blob URL
  extractedData       Json?                              # Raw OpenAI extraction output
  requirements        String?                            # Plain text summary of what is being procured
  eligibilityCriteria String?                            # Vendor qualification requirements
  createdAt           DateTime       @default(now())
  updatedAt           DateTime       @updatedAt
  createdBy           User           @relation(fields: [createdById], references: [id])
  createdById         String
  bids                Bid[]
  vendors             TenderVendor[]
}

enum TenderStatus {
  DRAFT
  ACTIVE
  CLOSED
  CANCELLED
}

model Vendor {
  id              String         @id @default(cuid())
  name            String
  email           String         @unique
  contactPerson   String?
  country         String
  categoryTags    String[]       # e.g. ["IT Equipment", "Catering", "Construction"]
  certifications  String[]       # e.g. ["ISO 9001", "FSC Certified"]
  yearsInBusiness Int?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt
  bids            Bid[]
  tenders         TenderVendor[]
}

model TenderVendor {
  tender          Tender   @relation(fields: [tenderId], references: [id])
  tenderId        String
  vendor          Vendor   @relation(fields: [vendorId], references: [id])
  vendorId        String
  responseToken   String?  @unique  # UUID for tokenized bid submission link
  invitedAt       DateTime?
  reminderSentAt  DateTime?

  @@id([tenderId, vendorId])
}

model Bid {
  id           String   @id @default(cuid())
  tender       Tender   @relation(fields: [tenderId], references: [id])
  tenderId     String
  vendor       Vendor   @relation(fields: [vendorId], references: [id])
  vendorId     String
  quotedPrice  Decimal  @db.Decimal(18, 6)  # The vendor's submitted bid amount
  notes        String?                       # Vendor's proposal notes
  pdfUrl       String?                       # Optional uploaded quote PDF
  submittedAt  DateTime @default(now())

  @@unique([tenderId, vendorId])
}
```

---

## Authentication

Use NextAuth.js v5 (Auth.js) with the Credentials provider for MVP.

**Required flows:**
1. **Register** — `/register`: Email + password form. Hash password with `bcryptjs` (12 rounds). Store in `User` table. Redirect to `/` on success.
2. **Login** — `/login`: Email + password. Validate against DB. Issue session. Redirect to dashboard.
3. **Session protection** — All `/app/(dashboard)/*` routes must redirect to `/login` if no valid session. Implement this in `middleware.ts` using `auth()` from NextAuth.

Do not implement OAuth providers in MVP. Add a placeholder comment where Google OAuth would be configured.

**Security requirements:**
- Never return `passwordHash` in any API response.
- Validate all form inputs with Zod before processing.
- Use `httpOnly` cookies for session tokens (NextAuth default behavior — do not override).

---

## Feature Specifications

### Feature 1: Tender Creation

**User flow:**
1. User navigates to "Tenders" and clicks "New Tender"
2. Fills in: Tender Name (required), Estimated Contract Value / Budget (required, positive decimal), Response Deadline (required, must be a future date), optional PDF upload of the RFQ or RFP document
3. On submit, tender is saved with status `DRAFT`
4. If PDF uploaded: file goes to Vercel Blob, then `/api/parse-pdf` is called server-side

**PDF Parsing — exact implementation:**

In `/api/parse-pdf/route.ts`:
1. Fetch the PDF from Vercel Blob using the stored URL
2. Use `pdf-parse` to extract raw text from the buffer
3. Send the extracted text to OpenAI with this exact system prompt:

```
You are a procurement document parser. Extract the following fields from the RFQ or RFP document text provided. Return a valid JSON object with exactly these keys:
- "estimatedValue": number (estimated contract value or budget, or null if not found)
- "deadline": string (ISO 8601 date string for the bid submission deadline, or null if not found)
- "requirements": string (plain text summary of what is being procured — goods, services, or works — or null if not found)
- "eligibilityCriteria": string (plain text summary of vendor qualification requirements such as certifications, minimum years in business, or geographic constraints, or null if not found)
- "summary": string (2-3 sentence plain English summary of the procurement)

Return only valid JSON. Do not include markdown code fences. If a field cannot be determined, set it to null.
```

4. Parse the JSON response. If parsing fails, log the error and store `extractedData` as `{ error: "Extraction failed", raw: <openai_response_text> }`. Do not throw — handle gracefully.
5. Update the `Tender` record with `extractedData`, `requirements`, and `eligibilityCriteria` from parsed output.
6. Return `{ success: true, extractedData }` to the client.

**Use model:** `gpt-4o`. Set `temperature: 0`, `max_tokens: 500`.

---

### Feature 2: Vendor Management

**List view** (`/vendors`):
- Paginated table (25 per page) with columns: Name, Email, Contact Person, Country, Category Tags, Actions
- Search bar filtering on name or email (client-side for MVP, debounced 300ms)
- "Add Vendor" button opens a slide-over panel (shadcn Sheet component)
- "Import CSV" button — see below

**Add/Edit form fields:**
- Name (required, string)
- Email (required, valid email format via Zod)
- Contact Person (optional, string)
- Country (required, select dropdown with country list)
- Category Tags (multi-select: "IT Equipment", "Catering", "Construction", "Logistics", "Professional Services", "Raw Materials", "Facilities")
- Certifications (multi-select: "ISO 9001", "ISO 27001", "FSC Certified", "Fair Trade", "Other")
- Years in Business (optional, positive integer)

**Deduplication:**
- On create: check if email already exists. If yes, return HTTP 409 with message: "A vendor with this email already exists."
- On import: skip duplicates silently, return a summary of how many were imported vs. skipped.

**CSV Import:**
- Accept `.csv` files with columns: `name,email,contact_person,country,category_tags`
- Parse with `papaparse` in the browser before sending to API
- Validate each row with Zod before insert
- Show a preview modal before confirming import: display row count, list first 5 rows, show validation errors if any rows are malformed

---

### Feature 3: AI Communication System

**Email generation flow:**

When a user clicks "Send Invitations" on a tender:
1. User selects which vendors to invite (checkbox table, "Select All" supported)
2. User clicks "Generate Draft" — calls `/api/send-emails` with `action: "preview"`
3. API generates one representative email using OpenAI with this prompt:

```
You are a professional procurement communications writer. Write a formal but approachable email inviting a vendor to submit a bid for a procurement tender.

Tender details:
- Tender name: {tenderName}
- Estimated contract value / budget: {estimatedValue}
- Bid submission deadline: {deadline}
- What is being procured: {requirements}
- Vendor qualification requirements: {eligibilityCriteria}

Write a subject line and email body. Use {vendorName} as a placeholder for personalization. The tone should be professional, clear, and concise. Do not include legal disclaimers (the legal team adds those separately). Return a JSON object with keys "subject" and "body".
```

4. Display the generated email in an editable preview modal (shadcn Dialog with a textarea for the body and an input for the subject)
5. User can edit freely, then clicks "Send to All Selected"
6. API personalizes each email by replacing `{vendorName}` with the actual vendor name, then sends via Resend
7. Update `TenderVendor.invitedAt` for all successfully sent records
8. Show a toast notification: "Invitations sent to X vendors"

**Automated reminders:**
- Add a `GET /api/reminders/check` route that, when called, finds all vendors who: (a) were invited more than 3 days ago, (b) have not yet submitted a bid, (c) have not received a reminder yet
- Send a reminder email to each (use a simpler template, not AI-generated for MVP)
- Update `reminderSentAt`
- This route is designed to be called by a Vercel Cron Job — add the cron config to `vercel.json`:

```json
{
  "crons": [{ "path": "/api/reminders/check", "schedule": "0 9 * * *" }]
}
```

**Use model for email generation:** `gpt-4o`. Set `temperature: 0.7`, `max_tokens: 600`.

---

### Feature 4: Bid Submission

Vendors submit their bids via a **public tokenized link** (no login required):

1. When invitations are sent, generate a unique `responseToken` (use `crypto.randomUUID()`) per `TenderVendor` record and store it
2. Include the link `https://your-domain.com/bid/{responseToken}` in the invitation email
3. `/bid/[token]/page.tsx` — public page, no auth required:
   - Fetches tender and vendor info from the token
   - Displays the tender name, what is being procured, estimated contract value, and submission deadline
   - Shows a bid submission form with:
     - Quoted Price (required, positive decimal — the vendor's proposed price)
     - Proposal Notes (optional, textarea — vendor can describe their approach, terms, or differentiators)
     - Quote PDF Upload (optional — vendor can attach a formal quote document)
   - On submit: creates a `Bid` record; shows confirmation: "Your bid has been submitted successfully."
   - If token already has a submitted bid: show "You have already submitted a bid for this tender." — do not allow resubmission
4. Tokens expire when the tender `deadline` passes — if a vendor tries to use an expired link, show "This tender has closed. The bid submission window has ended."

---

### Feature 5: Dashboard

Route: `/` (dashboard home)

**Metric cards (top row):**
- Total Active Tenders
- Total Vendors
- Overall Response Rate (bids received / total vendors invited × 100, across all active tenders)
- Bid Range (across all active tenders: display minimum quoted price, maximum quoted price, and average quoted price)

**Charts (use Recharts, already a shadcn/ui dependency):**
1. **Daily Bid Activity** — line chart, last 14 days, x-axis: date, y-axis: number of bids submitted per day.
2. **Bid Distribution by Tender** — donut chart showing share of total bids received broken down by active tender.

**Per-tender progress section:**
- For each ACTIVE tender, show a card with: tender name, deadline, a progress bar (bids received / total vendors invited), lowest bid received so far (or "No bids yet"), and a "View Details" link.

**Data:** All dashboard data must be fetched server-side using React Server Components. Use Prisma queries directly in the page component. Do not create API routes for dashboard data.

---

### Feature 6: Vendor Qualification Checks

Implement these as Zod validation + server-side checks, not UI-only:

1. **Qualification filtering:** Maintain a qualification check function in `lib/compliance.ts`. When generating invitations for a tender that has `eligibilityCriteria` set, flag vendors who do not meet minimum qualification thresholds. For MVP, check two configurable rules:

   ```ts
   // lib/compliance.ts
   export const MINIMUM_YEARS_IN_BUSINESS = 2;  // Vendors with fewer years are flagged

   export const REQUIRED_CERTIFICATIONS: string[] = [];
   // Populated per-tender from extractedData — e.g. ["ISO 9001"]
   // Vendors missing required certifications are flagged
   ```

   When invitations are generated, skip vendors who fail these checks and include them in a "flagged" list returned to the UI. Show a warning: "X vendors were excluded because they do not meet the qualification requirements for this tender."

2. **Duplicate bid submissions:** Enforced at DB level via the `@@unique([tenderId, vendorId])` constraint on `Bid`. API must handle Prisma's unique constraint error (code `P2002`) and return HTTP 409 with a clear message.

3. **Invalid quoted price:** When a vendor submits a bid, validate that `quotedPrice` is a positive decimal greater than zero server-side. Return HTTP 400 if violated.

---

## Error Handling Standards

Apply consistently across all API routes:

```ts
// Standard API response shape
type ApiSuccess<T> = { success: true; data: T }
type ApiError = { success: false; error: string; code?: string }

// In every route handler:
try {
  // ... logic
  return NextResponse.json({ success: true, data: result })
} catch (error) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { success: false, error: 'Validation failed', details: error.flatten() },
      { status: 400 }
    )
  }
  if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
    return NextResponse.json(
      { success: false, error: 'Duplicate entry', code: 'DUPLICATE' },
      { status: 409 }
    )
  }
  console.error('[API Error]', error)
  return NextResponse.json(
    { success: false, error: 'Internal server error' },
    { status: 500 }
  )
}
```

All OpenAI calls must be wrapped in try/catch. If the OpenAI call fails, log the error and return a degraded response (e.g., a pre-written fallback email template) rather than crashing the request.

---

## UI Requirements

**Layout:**
- Fixed sidebar (240px wide) with navigation links: Dashboard, Tenders, Vendors, Analytics
- Top header bar with: page title, user avatar + name, sign out button
- Main content area with consistent padding (`p-6`)

**Component standards:**
- Use shadcn/ui components exclusively — do not write raw HTML buttons, inputs, or modals
- Run `npx shadcn@latest add` for required components: button, input, label, card, table, dialog, sheet, select, badge, progress, toast, avatar, dropdown-menu, tabs
- All data tables use the shadcn/ui Table component with proper `<thead>`, `<tbody>`, `<th>`, `<td>` structure
- All forms use react-hook-form + Zod resolver for validation

**Loading states:**
- Every async operation must show a loading state. Use shadcn Skeleton components for initial data loads. Use a spinner (Loader2 icon from lucide-react with `animate-spin`) for button actions.

**Empty states:**
- Every list/table must render a styled empty state when there is no data (centered icon + heading + subtext + CTA button where applicable)

**Responsive:**
- Sidebar collapses to a hamburger menu on screens below `md` breakpoint
- Cards reflow to single column on mobile
- Tables become horizontally scrollable on mobile (wrap in `overflow-x-auto`)

---

## Environment Variables

Create `.env.local.example` with all required variables. The app must not start if required variables are missing — add a startup check in `lib/env.ts` using the `@t3-oss/env-nextjs` package:

```
# Database
DATABASE_URL=                    # Neon PostgreSQL connection string

# Auth
NEXTAUTH_SECRET=                 # Generate with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=                  # sk-...

# Resend
RESEND_API_KEY=                  # re_...
RESEND_FROM_EMAIL=               # e.g. noreply@yourdomain.com

# Vercel Blob
BLOB_READ_WRITE_TOKEN=           # From Vercel Blob settings

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Setup & Seed Instructions

The `README.md` must include exact steps to run locally:

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.local.example .env.local
# (Fill in values)

# 3. Run database migrations
npx prisma migrate dev --name init

# 4. Seed with demo data
npx prisma db seed

# 5. Start development server
npm run dev
```

The seed file (`prisma/seed.ts`) must create:
- 1 demo user: `demo@tenderflow.ai` / password `demo1234`
- 2 tenders (one ACTIVE, one DRAFT) — use realistic procurement scenarios: e.g., "Office Coffee Bean Supply — Q3 2026" and "IT Hardware Refresh — Laptops and Monitors"
- 20 vendors across 5 countries with varied category tags and certifications (include at least 3 vendors with fewer than 2 years in business and at least 2 vendors missing common certifications to demonstrate qualification filtering)
- 10 bids with varied quoted prices on the active tender to demonstrate the bid range metrics and donut chart

---

## MVP Scope Boundaries

**In scope — build this:**
- Everything described above

**Explicitly out of scope for MVP — do not build:**
- Multi-tenancy or organization accounts
- Role-based access control (add a comment stub where RBAC would hook in)
- Vendor-facing portal beyond the bid submission page
- Audit log / activity history
- Webhook integrations
- Real-time updates (polling every 30 seconds is acceptable for dashboard)
- Two-factor authentication
- Email open/click tracking
- Bid comparison or scoring matrix (a natural v2 feature)
- Reverse auction mechanics

**Optional bonus features (only if all core features are complete):**
- CSV export of vendor bid data for a given tender (use `json2csv`)
- Bid likelihood score: after a vendor submits their first bid, use a simple heuristic (faster submission + lower price relative to budget = higher score) stored on the vendor record — do not call OpenAI for this
- Admin role: users with `role: ADMIN` can see all tenders created by all users; regular users only see their own

---

## Code Quality Standards

- TypeScript strict mode enabled (`"strict": true` in `tsconfig.json`)
- No `any` types — use `unknown` and narrow with type guards
- All Prisma queries in `lib/` helper functions, not inline in components or route handlers
- All environment variable access through the validated `env.ts` module — never `process.env.X` directly in components
- Every file has a single responsibility — no files longer than 200 lines
- Use Server Actions for form mutations where possible; fall back to API Routes for complex multi-step operations (email sending, PDF parsing)
- Add a comment block at the top of every non-trivial function explaining: what it does, what it expects, and what it returns
- No console.log in production paths — use a simple `lib/logger.ts` wrapper that only logs when `NODE_ENV !== 'production'`
