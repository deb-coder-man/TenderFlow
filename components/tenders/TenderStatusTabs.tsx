'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

type FilterStatus = 'ALL' | 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'AWARDED'

const tabs: Array<{ value: FilterStatus; label: string }> = [
  { value: 'ALL',     label: 'All'     },
  { value: 'DRAFT',   label: 'Draft'   },
  { value: 'ACTIVE',  label: 'Active'  },
  { value: 'CLOSED',  label: 'Closed'  },
  { value: 'AWARDED', label: 'Awarded' },
]

interface TenderStatusTabsProps {
  activeFilter: FilterStatus
}

export function TenderStatusTabs({ activeFilter }: TenderStatusTabsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleSelect = useCallback(
    (value: FilterStatus) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value === 'ALL') {
        params.delete('status')
      } else {
        params.set('status', value.toLowerCase())
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams],
  )

  return (
    <div
      role="tablist"
      aria-label="Filter tenders by status"
      className="flex gap-1 p-1 bg-slate-100 rounded-lg w-fit overflow-x-auto scrollbar-hidden"
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeFilter
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => handleSelect(tab.value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all duration-150
              ${isActive
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/60'
              }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
