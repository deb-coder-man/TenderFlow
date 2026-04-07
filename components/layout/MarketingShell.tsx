import Link from 'next/link'

function MarketingNav() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group" aria-label="TenderFlow home">
          <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center group-hover:bg-teal-400 transition-colors flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M4 16L8 8L12 13L15 9L18 16H4Z" fill="white" />
              <circle cx="17" cy="5" r="2.5" fill="white" opacity="0.7" />
            </svg>
          </div>
          <span className="text-base font-bold text-slate-900 tracking-tight">
            Tender<span className="text-teal-500">Flow</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-6" aria-label="Marketing navigation">
          <Link href="/pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Pricing
          </Link>
          <Link href="/terms" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Terms
          </Link>
        </nav>

        {/* Auth CTA */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors hidden sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center px-4 py-2 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  )
}

function MarketingFooter() {
  return (
    <footer className="bg-white border-t border-slate-200 py-10 px-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-teal-500 flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M4 16L8 8L12 13L15 9L18 16H4Z" fill="white" />
            </svg>
          </div>
          <span className="text-sm font-bold text-slate-700">
            Tender<span className="text-teal-500">Flow</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6" aria-label="Footer navigation">
          <Link href="/pricing" className="text-xs text-slate-500 hover:text-slate-700 transition-colors">
            Pricing
          </Link>
          <Link href="/terms" className="text-xs text-slate-500 hover:text-slate-700 transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="text-xs text-slate-500 hover:text-slate-700 transition-colors">
            Privacy Policy
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} TenderFlow. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

/**
 * Wrap marketing pages (landing, pricing, terms, privacy) with the nav + footer.
 * Do NOT use this on the bid page (/bid/[token]) — it has its own embedded header.
 */
export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingNav />
      {children}
      <MarketingFooter />
    </>
  )
}
