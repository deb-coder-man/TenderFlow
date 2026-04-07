'use client'

import { useEffect, useState, useCallback } from 'react'
import { Search, Check, Loader2 } from 'lucide-react'

interface VendorOption {
  id: string
  name: string
  email: string
  categoryTags: string[]
}

interface VendorSelectorProps {
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export function VendorSelector({ selectedIds, onChange }: VendorSelectorProps) {
  const [vendors, setVendors] = useState<VendorOption[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/vendors')
      .then((r) => r.json())
      .then((data) => setVendors(data.vendors ?? []))
      .catch(() => setVendors([]))
      .finally(() => setLoading(false))
  }, [])

  const toggle = useCallback(
    (id: string) => {
      onChange(
        selectedIds.includes(id)
          ? selectedIds.filter((v) => v !== id)
          : [...selectedIds, id],
      )
    },
    [selectedIds, onChange],
  )

  const filtered = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.email.toLowerCase().includes(search.toLowerCase()) ||
      v.categoryTags.some((t) => t.toLowerCase().includes(search.toLowerCase())),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 size={20} className="animate-spin text-slate-400" aria-hidden="true" />
      </div>
    )
  }

  if (vendors.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-sm text-slate-500">
          No vendors in your database yet.{' '}
          <a href="/vendors" className="text-primary-500 hover:underline font-medium">
            Add vendors first
          </a>
          , then come back to create a tender.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vendors by name, email, or category…"
          className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 bg-white text-slate-900 placeholder:text-slate-400 transition-colors"
          aria-label="Search vendors"
        />
      </div>

      {/* Vendor list */}
      <div
        role="listbox"
        aria-label="Vendor selection"
        aria-multiselectable="true"
        className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100"
      >
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No vendors match your search.</p>
        ) : (
          filtered.map((vendor) => {
            const selected = selectedIds.includes(vendor.id)
            return (
              <button
                key={vendor.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => toggle(vendor.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-100
                  ${selected ? 'bg-primary-50' : 'bg-white hover:bg-slate-50'}`}
              >
                {/* Checkbox */}
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-colors
                    ${selected ? 'bg-primary-500 border-primary-500' : 'border-slate-300'}`}
                  aria-hidden="true"
                >
                  {selected && <Check size={12} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{vendor.name}</p>
                  <p className="text-xs text-slate-500 truncate">{vendor.email}</p>
                </div>
                {vendor.categoryTags.length > 0 && (
                  <span className="text-xs text-slate-400 flex-shrink-0 hidden sm:block truncate max-w-[100px]">
                    {vendor.categoryTags[0]}
                  </span>
                )}
              </button>
            )
          })
        )}
      </div>

      {selectedIds.length > 0 && (
        <p className="text-xs text-primary-600 font-medium" aria-live="polite">
          {selectedIds.length} vendor{selectedIds.length !== 1 ? 's' : ''} selected
        </p>
      )}
    </div>
  )
}
