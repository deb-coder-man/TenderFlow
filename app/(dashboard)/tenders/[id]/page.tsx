import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TenderStatusBadge } from '@/components/ui/TenderStatusBadge'
import { BidComparisonTable } from '@/components/tenders/BidComparisonTable'
import { VendorInvitePanel } from '@/components/tenders/VendorInvitePanel'
import { Calendar, DollarSign, Tag, FileText, ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'

interface TenderDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: TenderDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const tender = await prisma.tender.findUnique({
    where: { id },
    select: { title: true },
  })
  return { title: tender?.title ?? 'Tender Detail' }
}

export default async function TenderDetailPage({ params }: TenderDetailPageProps) {
  const { id } = await params
  const session = await auth()

  if (!session?.user) redirect('/login')

  const userId = session.user.id as string

  const tender = await prisma.tender.findUnique({
    where: { id },
    include: {
      bids: {
        include: {
          vendor: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { submittedAt: 'desc' },
      },
      tenderVendors: {
        include: {
          vendor: {
            select: { id: true, name: true, email: true },
          },
        },
      },
    },
  })

  if (!tender || tender.userId !== userId) notFound()

  const bids = tender.bids.map((b) => ({
    vendorId: b.vendorId,
    vendorName: b.vendor.name,
    vendorEmail: b.vendor.email,
    quotedPrice: b.quotedPrice,
    notes: b.notes,
    pdfUrl: b.pdfUrl,
    submittedAt: b.submittedAt,
  }))

  const invitedVendors = tender.tenderVendors.map((tv) => ({
    id: tv.vendor.id,
    name: tv.vendor.name,
    email: tv.vendor.email,
    responseToken: tv.responseToken,
    invitedAt: tv.invitedAt,
    hasBid: tender.bids.some((b) => b.vendorId === tv.vendor.id),
  }))

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back link */}
      <Link
        href="/tenders"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to tenders
      </Link>

      {/* Tender header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <TenderStatusBadge status={tender.status} />
              {tender.deadline && new Date(tender.deadline) > new Date() && (
                <span className="text-xs text-amber-600 font-medium bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                  Deadline:{' '}
                  {new Date(tender.deadline).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{tender.title}</h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">{tender.description}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 flex-shrink-0">
            {tender.status === 'DRAFT' && (
              <form action={`/api/tenders/${tender.id}/publish`} method="POST">
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
                >
                  Publish
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Metadata grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          {[
            {
              icon: Tag,
              label: 'Category',
              value: tender.category,
            },
            {
              icon: DollarSign,
              label: 'Budget',
              value: tender.budget
                ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                    Number(tender.budget.toString()),
                  )
                : 'Not specified',
            },
            {
              icon: Calendar,
              label: 'Deadline',
              value: tender.deadline
                ? new Date(tender.deadline).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })
                : 'No deadline',
            },
            {
              icon: FileText,
              label: 'Created',
              value: new Date(tender.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', year: 'numeric',
              }),
            },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                <Icon size={12} aria-hidden="true" />
                {label}
              </dt>
              <dd className="text-sm font-medium text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Requirements */}
        {tender.requirements && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Requirements</h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {tender.requirements}
            </p>
          </div>
        )}
      </div>

      {/* Vendor invite panel */}
      <section aria-labelledby="vendors-heading">
        <h2 id="vendors-heading" className="text-lg font-semibold text-slate-900 mb-4">
          Vendor Invitations
        </h2>
        <VendorInvitePanel
          tenderId={tender.id}
          tenderStatus={tender.status}
          invitedVendors={invitedVendors}
        />
      </section>

      {/* Bid comparison */}
      <section aria-labelledby="bids-heading">
        <h2 id="bids-heading" className="text-lg font-semibold text-slate-900 mb-4">
          Bid Comparison
        </h2>
        <BidComparisonTable bids={bids} tenderTitle={tender.title} />
      </section>
    </div>
  )
}
