# TenderFlow — Phase 5 Launch Content Brief

---

## Task 1: Landing Page Copy

### Hero

**Headline:** Run tenders in minutes, not days.

**Subheadline:** AI extracts your requirements, vendors bid in one click — no spreadsheets, no chasing emails.

**Primary CTA:** Get started free

**Secondary CTA:** See how it works

---

### Social Proof Bar

> PLACEHOLDER — Replace with real testimonials before launch. These are illustrative until customer quotes are collected.

**Quote 1**
Company: Meridian Property Group
Quote: "We cut our RFQ process from three days to about forty minutes. The vendor response rate doubled."
Name: Sarah K., Operations Manager

**Quote 2**
Company: Bridgefield NGO
Quote: "Vendors actually respond now. No logins, no friction — they just click and submit."
Name: Daniel M., Procurement Lead

**Quote 3**
Company: Stoneworks Construction
Quote: "The bid comparison table alone was worth switching. We cancelled two other tools."
Name: Priya R., Project Manager

---

### Features (3 Cards)

**Card 1**
Icon: `FileSearch` (lucide-react)
Title: AI-Powered Tender Setup
Description: Upload any PDF and our AI extracts the scope, budget, and deadlines automatically — your tender is ready in under three minutes.

**Card 2**
Icon: `Users` (lucide-react)
Title: Zero-Friction Vendor Bidding
Description: Vendors receive a secure tokenized link and submit their bid without ever creating an account, eliminating the biggest drop-off in traditional RFP processes.

**Card 3**
Icon: `BarChart2` (lucide-react)
Title: Instant Bid Comparison
Description: All bids land in a single sortable table so you can compare price, timeline, and terms side-by-side and make decisions faster.

---

### How It Works (3 Steps)

**Step 1**
Title: Upload your tender document
Description: Drop in your PDF or brief and TenderFlow's AI extracts scope, requirements, and budget — no manual data entry.

**Step 2**
Title: Invite your vendors
Description: Select from your vendor database or bulk-import via CSV, and invitations go out instantly with a unique bidding link per vendor.

**Step 3**
Title: Compare bids and decide
Description: Every submission appears in your real-time dashboard with automated deadline reminders keeping vendors on track until you're ready to award.

---

### Pricing Teaser

Free to start and set up your first tender — you only pay as your team and tender volume grows.

---

### Final CTA Section

**Headline:** Your next tender starts now.

**Subheadline:** Join procurement teams who stopped chasing vendors and started closing faster.

**Button Text:** Get started free — no credit card needed

---

## Task 2: SEO Metadata

Paste this export into `app/layout.tsx`:

```ts
export const metadata: Metadata = {
  metadataBase: new URL("https://www.tenderflow.ai"),
  title: {
    default: "TenderFlow — Procurement Tender Management Software",
    template: "%s | TenderFlow",
  },
  description:
    "TenderFlow automates procurement tendering. Upload a PDF, invite vendors, compare bids — all in one place. Free to start.",
  openGraph: {
    title: "TenderFlow — Run RFPs and Tenders in Minutes",
    description:
      "AI-powered tender management for operations and procurement teams. Vendors bid without an account. All bids in one comparison table.",
    type: "website",
    url: "https://www.tenderflow.ai",
    siteName: "TenderFlow",
  },
  twitter: {
    card: "summary_large_image",
    title: "TenderFlow — Procurement Tender Management Software",
    description:
      "AI-powered tender management for operations and procurement teams. Vendors bid without an account. All bids in one comparison table.",
  },
  keywords: [
    "procurement tender management software",
    "RFP management tool",
    "RFQ software",
    "tender automation",
    "vendor bid comparison",
    "procurement workflow software",
  ],
};
```

**Notes for the developer:**
- `description` is 120 characters — within the 155-character limit.
- Add `images` to `openGraph` and `twitter` once an OG image is designed (recommended: 1200x630px).
- `metadataBase` must be set for absolute OG URLs to resolve correctly in production.

---

## Task 3: Onboarding Email Sequence

### Email 1 — Day 0 (Sent immediately on signup)

**Subject:** You're in — here's how to launch your first tender

**Body:**

Hi [First Name],

Welcome to TenderFlow. You're now set up and ready to run your first tender.

Here's the fastest path:

1. Go to your dashboard
2. Click "New Tender" and upload your brief or PDF
3. Our AI will pull out the key details — review and confirm
4. Add your vendors and send invitations in one click

Most users have their first tender live in under five minutes.

Whenever you're ready: [Create your first tender →]

If you have any questions, just reply to this email — I read every one.

— The TenderFlow Team


---

### Email 2 — Day 3 (Sent only if no tender has been created)

**Subject:** Still getting started? Here's the 3-minute path

**Body:**

Hi [First Name],

You signed up a few days ago but haven't launched a tender yet — no pressure, just wanted to make sure nothing's blocking you.

The quickest way in: watch the 3-minute walkthrough. It shows the full flow — upload, invite vendors, compare bids — so you know exactly what to expect before you start.

[Watch the 3-minute demo →]

Or if you'd rather just dive in: [Open your dashboard →]

Got a question or a specific use case? Hit reply — happy to help you set up your first one.

— The TenderFlow Team


---

### Email 3 — Day 7 (Sent only if a first bid has been received)

**Subject:** Your first bid just came in

**Body:**

Hi [First Name],

A vendor just submitted a bid on your tender — nice work getting that out the door.

Head to your dashboard to review it. As more bids come in, the comparison table will stack them side-by-side so you can sort by price, timeline, or any field at a glance.

[View your bids →]

One thing worth knowing: teams running multiple tenders at once use our vendor database and CSV import to spin up new tenders in seconds. If you're ready to run your procurement process at scale, take a look at our paid plans — you can upgrade any time from your account settings.

Keep the momentum going.

— The TenderFlow Team


---

*End of Phase 5 Content Brief*
