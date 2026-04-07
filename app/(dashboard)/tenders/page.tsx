import { Suspense } from 'react'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TenderCard } from '@/components/tenders/TenderCard'
import { TenderStatusTabs } from '@/components/tenders/TenderStatusTabs'
import { Plus, FileText } from 'lucide-react'
import type { TenderStatus } from '@prisma/client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Tenders' }

const VALID_STATUSES = ['ALL', 'DRAFT', 'ACTIVE', 'CLOSED', 'AWARDED'] as const
type FilterStatus = (typeof VALID_STATUSES)[number]

interface TendersPageProps {
  searchParams: Promise<{ status?: string }>
}

async function TendersContent({ filter }: { filter: FilterStatus }) {
  const session = await auth()
  const userId = session!.user!.id as string

  const where = {
    userId,
    ...(filter !== 'ALL' ? { status: filter as TenderStatus } : {}),
  }

  const tenders = await prisma.tender.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { bids: true } },
    },
  })

  if (tenders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <FileText size={24} className="text-slate-400" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-700 mb-1">
          {filter === 'ALL' ? 'No tenders yet' : `No ${filter.toLowerCase()} tenders`}
        </h3>
        <p className="text-sm text-slate-500 mb-6 max-w-xs">
          {filter === 'ALL'
            ? 'Create your first tender to start collecting bids from vendors.'
            : `You have no tenders with ${filter.toLowerCase()} status.`}
        </p>
        {filter === 'ALL' && (
          <Link
            href="/tenders/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
          >
            <Plus size={16} aria-hidden="true" />
            Create first tender
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {tenders.map((tender) => (
        <TenderCard
          key={tender.id}
          id={tender.id}
          title={tender.title}
          category={tender.category}
          status={tender.status}
          deadline={tender.deadline}
          bidCount={tender._count.bids}
          createdAt={tender.createdAt}
        />
      ))}
    </div>
  )
}

export default async function TendersPage({ searchParams }: TendersPageProps) {
  const params = await searchParams
  const rawStatus = params.status?.toUpperCase() ?? 'ALL'
  const filter: FilterStatus = VALID_STATUSES.includes(rawStatus as FilterStatus)
    ? (rawStatus as FilterStatus)
    : 'ALL'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tenders</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage your procurement tenders
          </p>
        </div>
        <Link
          href="/tenders/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm self-start"
        >
          <Plus size={16} aria-hidden="true" />
          New Tender
        </Link>
      </div>

      {/* Status filter tabs */}
      <TenderStatusTabs activeFilter={filter} />

      {/* Tender grid */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        }
      >
        <TendersContent filter={filter} />
      </Suspense>
    </div>
  )
}
