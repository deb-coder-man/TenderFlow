'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

type ConsentState = 'accepted' | 'declined' | null

const STORAGE_KEY = 'cookieConsent'

/**
 * Cookie consent banner.
 * Shows on first visit when no consent decision is stored in localStorage.
 * On Accept: sets localStorage, dispatches a storage event so PostHogProvider
 * can opt-in capturing without a page reload.
 * On Decline: sets localStorage to 'declined', banner disappears.
 * Never shows again once a decision has been made.
 */
export function CookieConsent() {
  const [consent, setConsent] = useState<ConsentState | 'loading'>('loading')

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ConsentState | null
    setConsent(stored)
  }, [])

  function handleAccept() {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    // Dispatch storage event so same-tab listeners (e.g. PostHog provider) pick it up.
    // window.dispatchEvent does not fire the 'storage' event natively for same-tab changes.
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        newValue: 'accepted',
        storageArea: localStorage,
      }),
    )
    setConsent('accepted')
  }

  function handleDecline() {
    localStorage.setItem(STORAGE_KEY, 'declined')
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        newValue: 'declined',
        storageArea: localStorage,
      }),
    )
    setConsent('declined')
  }

  // Don't render during SSR or hydration, or if a decision has already been made.
  if (consent !== null) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-[60] animate-slide-up"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-5">
        {/* Icon + heading */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#14b8a6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">We value your privacy</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              We use cookies for authentication and, with your consent, analytics to improve
              TenderFlow. See our{' '}
              <Link
                href="/privacy"
                className="text-primary-600 hover:text-primary-hover underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4">
          <button
            onClick={handleAccept}
            className="flex-1 px-3 py-2 bg-primary-500 hover:bg-primary-hover text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Accept
          </button>
          <button
            onClick={handleDecline}
            className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  )
}
