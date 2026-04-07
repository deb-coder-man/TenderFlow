import { Suspense } from 'react'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { FileText, Users, Inbox, TrendingUp, Plus } from 'lucide-react'
import { TenderStatus } from '@prisma/client'
import { TendersLineChart } from '@/components/dashboard/TendersLineChart'

/** Build last-N-months labels + tender count data for the sparkline */
async function getTenderChartData(userId: string, months = 6) {
  const since = new Date()
  since.setMonth(since.getMonth() - months + 1)
  since.setDate(1)
  since.setHours(0, 0, 0, 0)

  const tenders = await prisma.tender.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  })

  const buckets: Record<string, number> = {}
  for (let i = 0; i < months; i++) {
    const d = new Date()
    d.setMonth(d.getMonth() - (months - 1 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    buckets[key] = 0
  }

  for (const t of tenders) {
    const key = `${t.createdAt.getFullYear()}-${String(t.createdAt.getMonth() + 1).padStart(2, '0')}`
    if (key in buckets) buckets[key]++
  }

  return Object.entries(buckets).map(([month, count]) => {
    const [year, mo] = month.split('-')
    const label = new Date(Number(year), Number(mo) - 1).toLocaleString('default', {
      month: 'short',
    })
    return { month: label, tenders: count }
  })
}

async function DashboardContent() {
  const session = await auth()
  const userId = session!.user!.id as string

  const [
    totalTenders,
    activeTenders,
    totalVendors,
    totalBids,
    chartData,
  ] = await Promise.all([
    prisma.tender.count({ where: { userId } }),
    prisma.tender.count({ where: { userId, status: TenderStatus.ACTIVE } }),
    prisma.vendor.count({ where: { userId } }),
    prisma.bid.count({ where: { tender: { userId } } }),
    getTenderChartData(userId),
  ])

  const closedAwarded = await prisma.tender.count({
    where: {
      userId,
      status: { in: [TenderStatus.CLOSED, TenderStatus.AWARDED] },
    },
  })
  const stcr = closedAwarded > 0 ? (totalBids / closedAwarded).toFixed(1) : '—'

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview of your procurement activity
          </p>
        </div>
        <Link
          href="/tenders/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus size={16} aria-hidden="true" />
          New Tender
        </Link>
      </div>

      <section aria-label="Key metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Tenders" value={totalTenders} icon={FileText} accentColor="primary" />
          <StatCard label="Active Tenders" value={activeTenders} icon={TrendingUp} accentColor="green" />
          <StatCard label="Vendors" value={totalVendors} icon={Users} accentColor="slate" />
          <StatCard label="Bids / Closed Tender" value={stcr} icon={Inbox} accentColor="amber" trendLabel="STCR" />
        </div>
      </section>

      <section
        aria-label="Tenders created over time"
        className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Tenders Over Time</h2>
            <p className="text-xs text-slate-500 mt-0.5">Last 6 months</p>
          </div>
          <Link
            href="/analytics"
            className="text-xs text-primary-500 hover:text-primary-hover font-medium transition-colors"
          >
            View analytics
          </Link>
        </div>
        <TendersLineChart data={chartData} />
      </section>

      <section aria-label="Quick actions">
        <h2 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { href: '/tenders/new', label: 'Create a tender', desc: 'Upload PDF or fill manually', icon: FileText },
            { href: '/vendors', label: 'Manage vendors', desc: 'Add, import, or review vendors', icon: Users },
            { href: '/analytics', label: 'View analytics', desc: 'Bid trends and STCR metrics', icon: TrendingUp },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-start gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:shadow-md transition-all duration-150 group"
            >
              <div className="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-500/20 transition-colors">
                <item.icon size={18} className="text-primary-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 group-hover:text-primary-600 transition-colors">
                  {item.label}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-slate-100 rounded-xl" />
            ))}
          </div>
          <div className="h-64 bg-slate-100 rounded-xl" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  )
}
