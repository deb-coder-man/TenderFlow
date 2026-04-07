'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useState } from 'react'
import { Search, Upload, UserPlus, X } from 'lucide-react'
import { CSVImportModal } from './CSVImportModal'

interface VendorsToolbarProps {
  initialQ?: string
  initialTag?: string
}

export function VendorsToolbar({ initialQ, initialTag }: VendorsToolbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [q, setQ] = useState(initialQ ?? '')
  const [importOpen, setImportOpen] = useState(false)

  const pushParams = useCallback(
    (newQ: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (newQ) {
        params.set('q', newQ)
      } else {
        params.delete('q')
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams],
  )

  const handleSearch = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      pushParams(q)
    },
    [q, pushParams],
  )

  const handleClear = useCallback(() => {
    setQ('')
    pushParams('')
  }, [pushParams])

  const handleImportComplete = useCallback(() => {
    router.refresh()
  }, [router])

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <form
          onSubmit={handleSearch}
          role="search"
          aria-label="Search vendors"
          className="flex-1 relative"
        >
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email, or country…"
            className="w-full pl-9 pr-9 py-2.5 text-sm rounded-lg border border-slate-300 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 bg-white text-slate-900 placeholder:text-slate-400 transition-colors"
            aria-label="Search vendors"
          />
          {q && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </form>

        {/* Action buttons */}
        <div className="flex gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 border border-slate-300 hover:border-slate-400 hover:text-slate-800 rounded-lg transition-all duration-150"
            aria-label="Import vendors from CSV"
          >
            <Upload size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Import CSV</span>
          </button>
          <a
            href="/vendors/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-hover rounded-lg transition-colors shadow-sm"
            aria-label="Add new vendor"
          >
            <UserPlus size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Add vendor</span>
          </a>
        </div>
      </div>

      {/* Active filter indicators */}
      {(initialQ || initialTag) && (
        <div className="flex items-center gap-2 mt-2 flex-wrap" aria-live="polite">
          <span className="text-xs text-slate-500">Filters:</span>
          {initialQ && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-full text-xs font-medium">
              Search: {initialQ}
            </span>
          )}
          {initialTag && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-xs font-medium">
              Tag: {initialTag}
            </span>
          )}
          <a
            href="/vendors"
            className="text-xs text-slate-400 hover:text-primary-500 underline transition-colors"
          >
            Clear all
          </a>
        </div>
      )}

      <CSVImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportComplete={handleImportComplete}
      />
    </>
  )
}
