import Link from 'next/link'
import { Calendar, Inbox, Tag, ArrowRight } from 'lucide-react'
import { TenderStatusBadge } from '@/components/ui/TenderStatusBadge'
import type { TenderStatus } from '@prisma/client'

interface TenderCardProps {
  id: string
  title: string
  category: string
  status: TenderStatus
  deadline: Date | null
  bidCount: number
  createdAt: Date
}

function DeadlineCountdown({ deadline }: { deadline: Date }) {
  const now = new Date()
  const diffMs = deadline.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (diffMs < 0) {
    return (
      <span className="text-xs font-medium text-slate-400">Deadline passed</span>
    )
  }

  if (diffDays === 0) {
    return (
      <span className="text-xs font-semibold text-red-600 animate-pulse">
        Due today
      </span>
    )
  }

  if (diffDays <= 3) {
    return (
      <span className="text-xs font-semibold text-amber-600">
        {diffDays}d left
      </span>
    )
  }

  if (diffDays <= 14) {
    return (
      <span className="text-xs font-medium text-slate-600">
        {diffDays}d left
      </span>
    )
  }

  return (
    <span className="text-xs text-slate-500">
      {deadline.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
    </span>
  )
}

export function TenderCard({
  id,
  title,
  category,
  status,
  deadline,
  bidCount,
  createdAt,
}: TenderCardProps) {
  return (
    <Link
      href={`/tenders/${id}`}
      className="group flex flex-col gap-4 bg-white rounded-xl border border-slate-200 p-5 hover:border-primary-300 hover:shadow-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
      aria-label={`View tender: ${title}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
            {title}
          </h3>
        </div>
        <TenderStatusBadge status={status} className="flex-shrink-0 mt-0.5" />
      </div>

      {/* Category tag */}
      <div className="flex items-center gap-1.5">
        <Tag size={12} className="text-slate-400 flex-shrink-0" aria-hidden="true" />
        <span className="text-xs text-slate-500 truncate">{category}</span>
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
        {/* Deadline */}
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-slate-400 flex-shrink-0" aria-hidden="true" />
          {deadline ? (
            <DeadlineCountdown deadline={deadline} />
          ) : (
            <span className="text-xs text-slate-400">No deadline</span>
          )}
        </div>

        {/* Bid count */}
        <div className="flex items-center gap-1.5">
          <Inbox size={13} className="text-slate-400 flex-shrink-0" aria-hidden="true" />
          <span className="text-xs text-slate-500">
            {bidCount} {bidCount === 1 ? 'bid' : 'bids'}
          </span>
        </div>

        {/* Arrow hint */}
        <ArrowRight
          size={14}
          className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all duration-150 flex-shrink-0"
          aria-hidden="true"
        />
      </div>
    </Link>
  )
}
