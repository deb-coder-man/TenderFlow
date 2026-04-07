'use client'

import { useState, useCallback, useMemo } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, Download, ExternalLink, Trophy } from 'lucide-react'
import type { Decimal } from '@prisma/client/runtime/library'

type SortKey = 'price' | 'vendor' | 'date'
type SortDir = 'asc' | 'desc'

interface BidRow {
  vendorId: string
  vendorName: string
  vendorEmail: string
  quotedPrice: Decimal | number | string
  notes: string | null
  pdfUrl: string | null
  submittedAt: Date | string
}

interface BidComparisonTableProps {
  bids: BidRow[]
  tenderTitle: string
}

function SortIcon({ column, sortKey, sortDir }: { column: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (column !== sortKey) return <ArrowUpDown size={13} className="text-slate-400" aria-hidden="true" />
  return sortDir === 'asc'
    ? <ArrowUp size={13} className="text-primary-500" aria-hidden="true" />
    : <ArrowDown size={13} className="text-primary-500" aria-hidden="true" />
}

function formatPrice(price: Decimal | number | string): string {
  const n = typeof price === 'object' ? Number(price.toString()) : Number(price)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

function exportCSV(bids: BidRow[], tenderTitle: string) {
  const header = ['Vendor', 'Email', 'Quoted Price', 'Notes', 'Submitted']
  const rows = bids.map((b) => [
    `"${b.vendorName}"`,
    `"${b.vendorEmail}"`,
    `"${formatPrice(b.quotedPrice)}"`,
    `"${(b.notes ?? '').replace(/"/g, '""')}"`,
    `"${formatDate(b.submittedAt)}"`,
  ])
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `bids-${tenderTitle.slice(0, 40).replace(/\s+/g, '-').toLowerCase()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function BidComparisonTable({ bids, tenderTitle }: BidComparisonTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('price')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const handleSort = useCallback((key: SortKey) => {
    setSortKey((prev) => {
      if (prev === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
        return key
      }
      setSortDir('asc')
      return key
    })
  }, [])

  const sorted = useMemo(() => {
    return [...bids].sort((a, b) => {
      let cmp = 0
      if (sortKey === 'price') {
        cmp = Number(a.quotedPrice.toString()) - Number(b.quotedPrice.toString())
      } else if (sortKey === 'vendor') {
        cmp = a.vendorName.localeCompare(b.vendorName)
      } else {
        cmp = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [bids, sortKey, sortDir])

  const lowestPrice = useMemo(() => {
    if (!bids.length) return null
    return Math.min(...bids.map((b) => Number(b.quotedPrice.toString())))
  }, [bids])

  if (bids.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-slate-200 rounded-xl">
        <p className="text-sm font-medium text-slate-600 mb-1">No bids received yet</p>
        <p className="text-xs text-slate-400">
          Bids will appear here as vendors submit their responses.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{bids.length}</span>{' '}
          {bids.length === 1 ? 'bid' : 'bids'} received
        </p>
        <button
          type="button"
          onClick={() => exportCSV(sorted, tenderTitle)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 border border-slate-300 hover:border-slate-400 rounded-lg transition-all duration-150"
          aria-label="Export bids as CSV"
        >
          <Download size={14} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {/* Table — horizontal scroll on small screens */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full text-sm" aria-label="Bid comparison table">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">
                <button
                  type="button"
                  onClick={() => handleSort('vendor')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 uppercase tracking-wider"
                  aria-label="Sort by vendor name"
                >
                  Vendor <SortIcon column="vendor" sortKey={sortKey} sortDir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left">
                <button
                  type="button"
                  onClick={() => handleSort('price')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 uppercase tracking-wider"
                  aria-label="Sort by quoted price"
                >
                  Quoted Price <SortIcon column="price" sortKey={sortKey} sortDir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Notes
              </th>
              <th scope="col" className="px-4 py-3 text-left">
                <button
                  type="button"
                  onClick={() => handleSort('date')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 uppercase tracking-wider"
                  aria-label="Sort by submission date"
                >
                  Submitted <SortIcon column="date" sortKey={sortKey} sortDir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider sr-only">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {sorted.map((bid) => {
              const isLowest = lowestPrice !== null && Number(bid.quotedPrice.toString()) === lowestPrice
              return (
                <tr
                  key={bid.vendorId}
                  className={`transition-colors ${isLowest ? 'bg-green-50/60' : 'hover:bg-slate-50/60'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {isLowest && (
                        <Trophy
                          size={13}
                          className="text-amber-500 flex-shrink-0"
                          aria-label="Lowest bid"
                        />
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{bid.vendorName}</p>
                        <p className="text-xs text-slate-500">{bid.vendorEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold tabular-nums ${isLowest ? 'text-green-700' : 'text-slate-900'}`}>
                      {formatPrice(bid.quotedPrice)}
                    </span>
                    {isLowest && (
                      <span className="ml-2 text-xs font-medium text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full">
                        Lowest
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-slate-600 text-xs line-clamp-2">
                      {bid.notes ?? <span className="text-slate-400 italic">No notes</span>}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(bid.submittedAt)}
                  </td>
                  <td className="px-4 py-3">
                    {bid.pdfUrl && (
                      <a
                        href={bid.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary-500 hover:text-primary-hover font-medium transition-colors"
                        aria-label={`View ${bid.vendorName}'s bid document`}
                      >
                        View PDF
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
