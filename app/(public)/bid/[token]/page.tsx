import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { BidForm } from '@/components/bid/BidForm'
import { Calendar, Tag, AlertTriangle } from 'lucide-react'
import type { Metadata } from 'next'

interface BidPageProps {
  params: Promise<{ token: string }>
}

export async function generateMetadata({ params }: BidPageProps): Promise<Metadata> {
  const { token } = await params

  const tenderVendor = await prisma.tenderVendor.findUnique({
    where: { responseToken: token },
    include: { tender: { select: { title: true } } },
  })

  return {
    title: tenderVendor?.tender.title
      ? `Submit Bid — ${tenderVendor.tender.title}`
      : 'Submit Bid',
    robots: { index: false, follow: false },
  }
}

/** Remaining days until deadline. Returns null if no deadline. */
function daysUntil(deadline: Date | null): number | null {
  if (!deadline) return null
  const diff = deadline.getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default async function BidPage({ params }: BidPageProps) {
  const { token } = await params

  const tenderVendor = await prisma.tenderVendor.findUnique({
    where: { responseToken: token },
    include: {
      tender: {
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          requirements: true,
          deadline: true,
          status: true,
          budget: true,
        },
      },
      vendor: {
        select: { name: true, email: true },
      },
    },
  })

  if (!tenderVendor) notFound()

  const { tender, vendor } = tenderVendor

  // Block access if tender is not ACTIVE
  const isClosed = tender.status !== 'ACTIVE'

  // Check if past deadline
  const daysLeft = daysUntil(tender.deadline)
  const isPastDeadline = daysLeft !== null && daysLeft < 0

  // Check if bid already submitted
  const existingBid = await prisma.bid.findUnique({
    where: {
      tenderId_vendorId: {
        tenderId: tender.id,
        vendorId: tenderVendor.vendorId,
      },
    },
    select: { quotedPrice: true, submittedAt: true },
  })

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric',
    })

  return (
    <div
      data-page="bid"
      className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-slate-50"
      style={{ fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' }}
    >
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 px-4 py-3" role="banner">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-500 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <path d="M4 16L8 8L12 13L15 9L18 16H4Z" fill="white" />
                <circle cx="17" cy="5" r="2.5" fill="white" opacity="0.7" />
              </svg>
            </div>
            <span className="text-sm font-bold text-slate-800">
              Tender<span className="text-teal-500">Flow</span>
            </span>
          </div>
          <span className="text-xs text-slate-400">Secure bid submission</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-12">

        {/* Tender info card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-5">
          {/* Category + deadline */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
              <Tag size={11} aria-hidden="true" />
              {tender.category}
            </span>
            {tender.deadline && !isPastDeadline && (
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                daysLeft !== null && daysLeft <= 3
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-amber-50 text-amber-600 border border-amber-200'
              }`}>
                <Calendar size={11} aria-hidden="true" />
                {daysLeft === 0
                  ? 'Due today'
                  : daysLeft === 1
                  ? '1 day left'
                  : `${daysLeft} days left`}
              </span>
            )}
          </div>

          <h1 className="text-lg font-bold text-slate-900 leading-snug mb-2">
            {tender.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
            {tender.description}
          </p>

          {tender.deadline && (
            <p className="text-xs text-slate-400 mt-3">
              Deadline: {formatDate(new Date(tender.deadline))}
            </p>
          )}
        </div>

        {/* Requirements */}
        {tender.requirements && (
          <details className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-5 group">
            <summary className="text-sm font-semibold text-slate-700 cursor-pointer list-none flex items-center justify-between">
              View requirements
              <span className="text-slate-400 text-xs group-open:rotate-90 transition-transform duration-150">
                &#9654;
              </span>
            </summary>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {tender.requirements}
            </p>
          </details>
        )}

        {/* GDPR Article 13 data disclosure */}
        <details className="bg-slate-50 rounded-2xl border border-slate-200 p-4 mb-5 text-xs text-slate-500">
          <summary className="cursor-pointer font-medium text-slate-600 list-none flex items-center justify-between select-none">
            Privacy &amp; data use
            <span className="text-slate-400 text-xs group-open:rotate-90 transition-transform duration-150">&#9654;</span>
          </summary>
          <div className="mt-3 space-y-2 leading-relaxed">
            <p><strong className="text-slate-700">Controller:</strong> The organisation that issued this tender is the data controller for your bid submission.</p>
            <p><strong className="text-slate-700">Purpose &amp; legal basis:</strong> Your name, email address, quoted price, and any notes you provide are collected solely to evaluate your bid for this tender. The legal basis is the performance of a pre-contractual arrangement (GDPR Art. 6(1)(b)).</p>
            <p><strong className="text-slate-700">Data processor:</strong> TenderFlow (the platform) processes this data on behalf of the controller under a Data Processing Agreement.</p>
            <p><strong className="text-slate-700">Retention:</strong> Your submission is retained for the duration of the procurement process and deleted in accordance with the controller&apos;s data retention policy, typically no longer than 3 years after tender closure.</p>
            <p><strong className="text-slate-700">Your rights:</strong> You have the right to access, rectify, erase, restrict processing of, and port your personal data. You may also object to processing. To exercise these rights, contact the issuing organisation directly.</p>
            <p><strong className="text-slate-700">Complaints:</strong> You have the right to lodge a complaint with your local data protection supervisory authority.</p>
          </div>
        </details>

        {/* Blocked states */}
        {(isClosed || isPastDeadline || existingBid) ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            {existingBid ? (
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 13l4 4L19 7" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h2 className="text-base font-bold text-slate-900">Bid already submitted</h2>
                <p className="text-sm text-slate-500">
                  You submitted a bid of{' '}
                  <span className="font-semibold text-slate-800">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                      Number(existingBid.quotedPrice.toString()),
                    )}
                  </span>{' '}
                  on {formatDate(new Date(existingBid.submittedAt))}.
                </p>
                <p className="text-xs text-slate-400">
                  Contact the buyer if you need to make changes.
                </p>
              </div>
            ) : (
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
                  <AlertTriangle size={22} className="text-amber-600" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {isPastDeadline ? 'Submission deadline has passed' : 'This tender is no longer accepting bids'}
                </h2>
                <p className="text-sm text-slate-500">
                  {isPastDeadline
                    ? `The deadline was ${formatDate(new Date(tender.deadline!))}.`
                    : 'The buyer has closed this tender. No further bids can be submitted.'}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Bid form */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="mb-5">
              <h2 className="text-base font-bold text-slate-900 mb-0.5">
                Submit your bid
              </h2>
              <p className="text-xs text-slate-500">
                For{' '}
                <span className="font-medium text-slate-700">{vendor.name}</span>
                {' '}· No account required
              </p>
            </div>
            <BidForm
              token={token}
              tenderTitle={tender.title}
              vendorName={vendor.name}
            />
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 mt-8">
          Powered by{' '}
          <a
            href="https://tenderflow.app"
            className="text-teal-500 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            TenderFlow
          </a>
          {' '}· Your submission is encrypted in transit
        </p>
      </main>
    </div>
  )
}
