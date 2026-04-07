import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  /** Optional trend as a signed percentage, e.g. 12.5 or -3.2 */
  trend?: number
  /** Optional short description below the trend */
  trendLabel?: string
  icon?: LucideIcon
  /** Colour accent applied to the icon container */
  accentColor?: 'primary' | 'amber' | 'green' | 'red' | 'slate'
}

const accentMap: Record<NonNullable<StatCardProps['accentColor']>, string> = {
  primary: 'bg-primary-500/10 text-primary-600',
  amber:   'bg-amber-50 text-amber-600',
  green:   'bg-green-50 text-green-600',
  red:     'bg-red-50 text-red-600',
  slate:   'bg-slate-100 text-slate-600',
}

export function StatCard({
  label,
  value,
  trend,
  trendLabel,
  icon: Icon,
  accentColor = 'primary',
}: StatCardProps) {
  const trendPositive = trend !== undefined && trend > 0
  const trendNegative = trend !== undefined && trend < 0
  const trendNeutral  = trend !== undefined && trend === 0

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col gap-4 hover:shadow-md transition-shadow duration-200">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500 leading-tight">{label}</p>
        {Icon && (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${accentMap[accentColor]}`}>
            <Icon size={18} aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Value */}
      <div>
        <p className="text-3xl font-bold text-slate-900 leading-none tabular-nums">
          {value}
        </p>

        {/* Trend */}
        {trend !== undefined && (
          <div className="flex items-center gap-1.5 mt-2">
            {trendPositive && (
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
                <TrendingUp size={13} aria-hidden="true" />
                +{trend.toFixed(1)}%
              </span>
            )}
            {trendNegative && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-500">
                <TrendingDown size={13} aria-hidden="true" />
                {trend.toFixed(1)}%
              </span>
            )}
            {trendNeutral && (
              <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                <Minus size={13} aria-hidden="true" />
                0%
              </span>
            )}
            {trendLabel && (
              <span className="text-xs text-slate-400">{trendLabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
