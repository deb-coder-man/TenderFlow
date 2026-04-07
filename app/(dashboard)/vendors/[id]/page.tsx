import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatDate, formatCurrency, getInitials } from '@/lib/utils'
import {
  Mail,
  Globe,
  MapPin,
  Award,
  Briefcase,
  Phone,
  FileText,
  ChevronLeft,
  Pencil,
} from 'lucide-react'
import type { Metadata } from 'next'

interface VendorDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: VendorDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return { title: 'Vendor' }

  const vendor = await prisma.vendor.findFirst({
    where: { id, userId: session.user.id as string },
    select: { name: true },
  })

  return { title: vendor ? vendor.name : 'Vendor' }
}

export default async function VendorDetailPage({ params }: VendorDetailPageProps) {
  const { id } = await params
  const session = await auth()
  const userId = session!.user!.id as string

  // Fetch vendor with bid history, scoped to the authenticated user
  const vendor = await prisma.vendor.findFirst({
    where: { id, userId },
    include: {
      bids: {
        include: {
          tender: {
            select: { id: true, title: true, status: true },
          },
        },
        orderBy: { submittedAt: 'desc' },
      },
    },
  })

  if (!vendor) {
    notFound()
  }

  const initials = getInitials(vendor.name)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back nav */}
      <Link
        href="/vendors"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors"
      >
        <ChevronLeft size={14} aria-hidden="true" />
        All Vendors
      </Link>

      {/* Profile card */}
      <section
        aria-label="Vendor profile"
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          {/* Avatar + core info */}
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/15 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-primary-600">{initials}</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{vendor.name}</h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2">
                <a
                  href={`mailto:${vendor.email}`}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-500 transition-colors"
                >
                  <Mail size={13} aria-hidden="true" />
                  {vendor.email}
                </a>

                {vendor.phone && (
                  <a
                    href={`tel:${vendor.phone}`}
                    className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-500 transition-colors"
                  >
                    <Phone size={13} aria-hidden="true" />
                    {vendor.phone}
                  </a>
                )}

                {vendor.country && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin size={13} aria-hidden="true" />
                    {vendor.country}
                  </span>
                )}

                {vendor.yearsInBusiness !== null && vendor.yearsInBusiness !== undefined && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <Briefcase size={13} aria-hidden="true" />
                    {vendor.yearsInBusiness} yr{vendor.yearsInBusiness !== 1 ? 's' : ''} in business
                  </span>
                )}

                {vendor.website && (
                  <a
                    href={
                      vendor.website.startsWith('http')
                        ? vendor.website
                        : `https://${vendor.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-primary-500 hover:text-primary-hover transition-colors"
                  >
                    <Globe size={13} aria-hidden="true" />
                    Website
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:flex-shrink-0">
            <Link
              href={`/vendors/${id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </Link>
          </div>
        </div>

        {/* Tags + certifications */}
        {(vendor.categoryTags.length > 0 || vendor.certifications.length > 0) && (
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col gap-4">
            {vendor.categoryTags.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Category Tags
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {vendor.categoryTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-full font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {vendor.certifications.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Certifications
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {vendor.certifications.map((cert) => (
                    <span
                      key={cert}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs rounded-full font-medium"
                    >
                      <Award size={10} aria-hidden="true" />
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        {vendor.notes && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Notes
            </p>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {vendor.notes}
            </p>
          </div>
        )}
      </section>

      {/* Bid history */}
      <section aria-label="Bid history" className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
          <div className="w-7 h-7 rounded-lg bg-primary-500/10 flex items-center justify-center">
            <FileText size={14} className="text-primary-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Bid History</h2>
            <p className="text-xs text-slate-500">
              {vendor.bids.length} {vendor.bids.length === 1 ? 'bid' : 'bids'} submitted
            </p>
          </div>
        </div>

        {vendor.bids.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <FileText size={18} className="text-slate-400" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-slate-600">No bids yet</p>
            <p className="text-xs text-slate-400 mt-1">
              This vendor has not submitted any bids.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Tender
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Quoted Price
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Submitted
                  </th>
                  <th className="sr-only">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendor.bids.map((bid) => (
                  <tr
                    key={`${bid.tenderId}-${bid.vendorId}`}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/tenders/${bid.tender.id}`}
                        className="font-medium text-slate-800 hover:text-primary-600 transition-colors"
                      >
                        {bid.tender.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          bid.tender.status === 'ACTIVE'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : bid.tender.status === 'AWARDED'
                            ? 'bg-primary-50 text-primary-700 border border-primary-200'
                            : bid.tender.status === 'CLOSED'
                            ? 'bg-slate-100 text-slate-600 border border-slate-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {bid.tender.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-900">
                      {formatCurrency(Number(bid.quotedPrice))}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {formatDate(bid.submittedAt)}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/tenders/${bid.tender.id}`}
                        className="text-xs text-primary-500 hover:text-primary-hover font-medium transition-colors"
                      >
                        View tender
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Address */}
      {vendor.address && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Address
          </p>
          <p className="text-sm text-slate-600 whitespace-pre-wrap">{vendor.address}</p>
        </section>
      )}

      {/* Added date */}
      <p className="text-xs text-slate-400 text-right">
        Vendor added {formatDate(vendor.createdAt)}
      </p>
    </div>
  )
}
