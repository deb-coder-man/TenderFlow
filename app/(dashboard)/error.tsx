'use client'

import { useEffect } from 'react'
import * as Sentry from '@sentry/nextjs'
import { AlertCircle, RotateCcw } from 'lucide-react'

interface DashboardErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * Error boundary for the (dashboard) route group.
 * Captures the error to Sentry and renders a recovery UI that stays
 * within the dashboard shell (sidebar + header remain visible).
 */
export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center animate-fade-in">
      {/* Icon */}
      <div className="w-14 h-14 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mb-5">
        <AlertCircle size={24} className="text-red-500" aria-hidden="true" />
      </div>

      <h2 className="text-lg font-semibold text-slate-900 mb-2">
        Something went wrong
      </h2>

      <p className="text-sm text-slate-500 max-w-sm mb-1">
        An unexpected error occurred while loading this page.
        The team has been notified.
      </p>

      {error.digest && (
        <p className="text-xs text-slate-400 font-mono mb-6">
          Error ID: {error.digest}
        </p>
      )}

      {!error.digest && <div className="mb-6" />}

      <button
        onClick={reset}
        className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
      >
        <RotateCcw size={14} aria-hidden="true" />
        Try again
      </button>
    </div>
  )
}
