import { TenderStatus } from '@prisma/client'
import { cn } from '@/lib/utils'

interface TenderStatusBadgeProps {
  status: TenderStatus
  className?: string
}

const statusConfig: Record<TenderStatus, { label: string; classes: string }> = {
  DRAFT:   { label: 'Draft',   classes: 'bg-slate-100 text-slate-600 border-slate-200' },
  ACTIVE:  { label: 'Active',  classes: 'bg-primary-500/10 text-primary-700 border-primary-200' },
  CLOSED:  { label: 'Closed',  classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  AWARDED: { label: 'Awarded', classes: 'bg-green-50 text-green-700 border-green-200' },
}

export function TenderStatusBadge({ status, className }: TenderStatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border',
        config.classes,
        className,
      )}
      aria-label={`Status: ${config.label}`}
    >
      {config.label}
    </span>
  )
}
