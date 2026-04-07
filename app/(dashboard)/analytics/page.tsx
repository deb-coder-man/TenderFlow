import { Suspense } from 'react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TendersLineChart } from '@/components/dashboard/TendersLineChart'
import { TenderStatus } from '@prisma/client'
import { BarChart2, TrendingUp, Users } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Analytics' }

// ---------------------------------------------------------------------------
// Supported date range windows
// ---------------------------------------------------------------------------

const VALID_DAYS = [30, 60, 90] as const
type DayRange = (typeof VALID_DAYS)[number]

function parseDays(raw: string | undefined): DayRange {
  const n = Number(raw)
  return (VALID_DAYS as readonly number[]).includes(n) ? (n as DayRange) : 30
}

// ---------------------------------------------------------------------------
// Data helpers — all queries scoped to the authenticated user
// ---------------------------------------------------------------------------

async function getTendersOverTime(userId: string, days: DayRange) {
  const since = new Date()
  since.setDate(since.getDate() - days)
  since.setHours(0, 0, 0, 0)

  const tenders = await prisma.tender.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  })

  // Build daily buckets for the selected window
  const buckets: Record<string, number> = {}
  for (let i = 0; i < days; i++) {
    const d = new Date()
    d.setDate(d.getDate() - (days - 1 - i))
    const key = d.toISOString().slice(0, 10) // YYYY-MM-DD
    buckets[key] = 0
  }

  for (const t of tenders) {
    const key = t.createdAt.toISOString().slice(0, 10)
    if (key in buckets) buckets[key]++
  }

  return Object.entries(buckets).map(([date, tenders]) => ({
    month: new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    tenders,
  }))
}

async function getVendorResponseRate(userId: string) {
  const [invited, responded] = await Promise.all([
    prisma.tenderVendor.count({
      where: { tender: { userId } },
    }),
    prisma.bid.count({
      where: { tender: { userId } },
    }),
  ])

  const rate = invited > 0 ? Math.round((responded / invited) * 100) : 0
  return { invited, responded, rate }
}

async function getTopVendorsByBids(userId: string, limit = 8) {
  const vendors = await prisma.vendor.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      _count: { select: { bids: true } },
    },
    orderBy: { bids: { _count: 'desc' } },
    take: limit,
  })

  return vendors
    .filter((v) => v._count.bids > 0)
    .map((v) => ({ name: v.name, bids: v._count.bids }))
}

async function getSummaryStats(userId: string) {
  const [totalTenders, activeTenders, totalVendors, totalBids] = await Promise.all([
    prisma.tender.count({ where: { userId } }),
    prisma.tender.count({ where: { userId, status: TenderStatus.ACTIVE } }),
    prisma.vendor.count({ where: { userId } }),
    prisma.bid.count({ where: { tender: { userId } } }),
  ])
  return { totalTenders, activeTenders, totalVendors, totalBids }
}

// ---------------------------------------------------------------------------
// AnalyticsContent — RSC that does all fetching
// ---------------------------------------------------------------------------

interface AnalyticsContentProps {
  days: DayRange
}

async function AnalyticsContent({ days }: AnalyticsContentProps) {
  const session = await auth()
  const userId = session!.user!.id as string

  const [chartData, responseRate, topVendors, stats] = await Promise.all([
    getTendersOverTime(userId, days),
    getVendorResponseRate(userId),
    getTopVendorsByBids(userId),
    getSummaryStats(userId),
  ])

  const maxBids = topVendors.length > 0 ? Math.max(...topVendors.map((v) => v.bids)) : 1

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Summary stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Tenders', value: stats.totalTenders, icon: BarChart2 },
          { label: 'Active Tenders', value: stats.activeTenders, icon: TrendingUp },
          { label: 'Total Vendors', value: stats.totalVendors, icon: Users },
          { label: 'Total Bids', value: stats.totalBids, icon: TrendingUp },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {s.label}
              </p>
              <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                <s.icon size={15} className="text-primary-600" aria-hidden="true" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tenders over time */}
      <section
        aria-label="Tenders created over time"
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Tenders Over Time</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              New tenders created in the last {days} days
            </p>
          </div>
          {/* Date range filter */}
          <div
            className="flex items-center gap-1 bg-slate-100 rounded-lg p-1"
            role="group"
            aria-label="Select date range"
          >
            {VALID_DAYS.map((d) => (
              <Link
                key={d}
                href={`/analytics?days=${d}`}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  days === d
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                aria-current={days === d ? 'page' : undefined}
              >
                {d}d
              </Link>
            ))}
          </div>
        </div>
        <TendersLineChart data={chartData} />
      </section>

      {/* Vendor response rate */}
      <section
        aria-label="Vendor response rate"
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      >
        <h2 className="text-base font-semibold text-slate-900 mb-1">Vendor Response Rate</h2>
        <p className="text-xs text-slate-500 mb-5">
          Bids received vs invitations sent, all time
        </p>

        <div className="flex items-end gap-6 mb-4">
          <div>
            <p className="text-3xl font-bold text-slate-900">{responseRate.rate}%</p>
            <p className="text-xs text-slate-500 mt-0.5">response rate</p>
          </div>
          <div className="text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{responseRate.responded}</span> bids from{' '}
            <span className="font-semibold text-slate-700">{responseRate.invited}</span> invitations
          </div>
        </div>

        {/* Progress bar */}
        <div
          className="h-3 bg-slate-100 rounded-full overflow-hidden"
          role="meter"
          aria-valuenow={responseRate.rate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${responseRate.rate}% response rate`}
        >
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${responseRate.rate}%` }}
          />
        </div>
      </section>

      {/* Top vendors by bids */}
      <section
        aria-label="Top vendors by bid count"
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      >
        <h2 className="text-base font-semibold text-slate-900 mb-1">Top Vendors by Bids</h2>
        <p className="text-xs text-slate-500 mb-5">Vendors ranked by number of bids submitted</p>

        {topVendors.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">No bid data yet</p>
        ) : (
          <div className="space-y-3">
            {topVendors.map((vendor, idx) => (
              <div key={vendor.name} className="flex items-center gap-3">
                <span className="w-5 text-xs text-slate-400 font-mono text-right shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-slate-800 truncate">{vendor.name}</p>
                    <span className="text-xs text-slate-500 ml-2 shrink-0">
                      {vendor.bids} {vendor.bids === 1 ? 'bid' : 'bids'}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-400 rounded-full"
                      style={{ width: `${(vendor.bids / maxBids) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface AnalyticsPageProps {
  searchParams: Promise<{ days?: string }>
}

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
  const params = await searchParams
  const days = parseDays(params.days)

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Procurement metrics and performance trends
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 bg-slate-100 rounded-xl" />
              ))}
            </div>
            <div className="h-72 bg-slate-100 rounded-xl" />
            <div className="h-40 bg-slate-100 rounded-xl" />
            <div className="h-64 bg-slate-100 rounded-xl" />
          </div>
        }
      >
        <AnalyticsContent days={days} />
      </Suspense>
    </div>
  )
}
