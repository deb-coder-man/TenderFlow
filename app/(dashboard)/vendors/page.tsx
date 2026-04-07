import { Suspense } from 'react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { VendorCard } from '@/components/vendors/VendorCard'
import { VendorsToolbar } from '@/components/vendors/VendorsToolbar'
import { Users } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Vendors' }

interface VendorsPageProps {
  searchParams: Promise<{ q?: string; tag?: string }>
}

async function VendorsContent({ q, tag }: { q?: string; tag?: string }) {
  const session = await auth()
  const userId = session!.user!.id as string

  const vendors = await prisma.vendor.findMany({
    where: {
      userId,
      ...(q
        ? {
            OR: [
              { name:    { contains: q, mode: 'insensitive' } },
              { email:   { contains: q, mode: 'insensitive' } },
              { country: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(tag ? { categoryTags: { has: tag } } : {}),
    },
    orderBy: { createdAt: 'desc' },
  })

  if (vendors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <Users size={24} className="text-slate-400" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-700 mb-1">
          {q || tag ? 'No vendors match your search' : 'No vendors yet'}
        </h3>
        <p className="text-sm text-slate-500 max-w-xs">
          {q || tag
            ? 'Try a different search term or clear your filters.'
            : 'Add vendors manually or import them from a CSV file.'}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {vendors.map((vendor) => (
        <VendorCard
          key={vendor.id}
          id={vendor.id}
          name={vendor.name}
          email={vendor.email}
          country={vendor.country}
          website={vendor.website}
          categoryTags={vendor.categoryTags}
          certifications={vendor.certifications}
          yearsInBusiness={vendor.yearsInBusiness}
        />
      ))}
    </div>
  )
}

export default async function VendorsPage({ searchParams }: VendorsPageProps) {
  const params = await searchParams
  const q = params.q?.trim() || undefined
  const tag = params.tag?.trim() || undefined

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header + toolbar */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Vendors</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage your procurement vendor database
            </p>
          </div>
        </div>
        <VendorsToolbar initialQ={q} initialTag={tag} />
      </div>

      {/* Vendor grid */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        }
      >
        <VendorsContent q={q} tag={tag} />
      </Suspense>
    </div>
  )
}
