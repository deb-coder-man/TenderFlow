'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  type TooltipProps,
} from 'recharts'

interface ChartDataPoint {
  month: string
  tenders: number
}

interface TendersLineChartProps {
  data: ChartDataPoint[]
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2">
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-primary-600">
        {payload[0]?.value}{' '}
        <span className="font-normal text-slate-500">
          {payload[0]?.value === 1 ? 'tender' : 'tenders'}
        </span>
      </p>
    </div>
  )
}

export function TendersLineChart({ data }: TendersLineChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-slate-400">
        No tender data yet
      </div>
    )
  }

  return (
    <div className="h-48 w-full" aria-label="Line chart showing tenders created per month">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="tenders"
            stroke="#14b8a6"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#14b8a6', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#0d9488', strokeWidth: 2, stroke: '#fff' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
