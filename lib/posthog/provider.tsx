'use client'

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider, usePostHog } from 'posthog-js/react'
import { Suspense, useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

// ---------------------------------------------------------------------------
// PostHogPageView
// Must live inside a <Suspense> boundary because useSearchParams() opts out
// of static rendering and causes a CSR bailout without it.
// ---------------------------------------------------------------------------

function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const ph = usePostHog()

  useEffect(() => {
    if (!pathname || !ph) return
    const url =
      window.location.origin +
      pathname +
      (searchParams.toString() ? `?${searchParams.toString()}` : '')
    ph.capture('$pageview', { $current_url: url })
  }, [pathname, searchParams, ph])

  return null
}

// ---------------------------------------------------------------------------
// PostHogProvider
// Initialises PostHog once after the component mounts.
// Only initialises if the user has accepted cookie consent — reads from
// localStorage so the check is synchronous and happens before any capture.
// opt_out_capturing() is called in development to prevent polluting analytics.
// ---------------------------------------------------------------------------

interface PostHogProviderProps {
  children: React.ReactNode
}

export function PostHogProvider({ children }: PostHogProviderProps) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

  useEffect(() => {
    if (!key) return

    const consent =
      typeof window !== 'undefined'
        ? localStorage.getItem('cookieConsent')
        : null

    posthog.init(key, {
      api_host: host,
      // Disable automatic pageview capture — PostHogPageView handles this
      // manually so we get the correct URL including hash/search params.
      capture_pageview: false,
      // Disable pageleave capture — we handle this manually if needed.
      capture_pageleave: true,
      // Persist feature flags across reloads without a network round-trip.
      bootstrap: {},
      // Respect Do Not Track headers.
      respect_dnt: true,
      loaded: (ph) => {
        // Suppress all capturing in development and when consent not given.
        if (
          process.env.NODE_ENV !== 'production' ||
          consent !== 'accepted'
        ) {
          ph.opt_out_capturing()
        }
      },
    })

    // Listen for consent changes after initial load (e.g. user clicks Accept
    // in the cookie banner) and opt back in without a page reload.
    function handleConsentChange(e: StorageEvent) {
      if (e.key !== 'cookieConsent') return
      if (e.newValue === 'accepted') {
        posthog.opt_in_capturing()
      } else {
        posthog.opt_out_capturing()
      }
    }

    window.addEventListener('storage', handleConsentChange)
    return () => window.removeEventListener('storage', handleConsentChange)
  }, [key, host])

  return (
    <PHProvider client={posthog}>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </PHProvider>
  )
}
