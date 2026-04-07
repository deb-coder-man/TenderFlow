import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: {
    default: 'Sign In',
    template: '%s | TenderFlow',
  },
}

interface AuthLayoutProps {
  children: React.ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen auth-gradient flex flex-col items-center justify-center p-4">
      {/* Background decorative rings */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary-100/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-sky-100/40 blur-3xl" />
      </div>

      {/* Logo / Wordmark */}
      <div className="relative z-10 mb-8 flex flex-col items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="TenderFlow home">
          {/* Logo mark */}
          <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center shadow-md group-hover:bg-primary-hover transition-colors duration-150">
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 16L8 8L12 13L15 9L18 16H4Z"
                fill="white"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="5" r="2.5" fill="white" opacity="0.7" />
            </svg>
          </div>
          {/* Wordmark */}
          <span className="text-2xl font-bold text-slate-900 tracking-tight">
            Tender<span className="text-primary-500">Flow</span>
          </span>
        </Link>
        <p className="text-sm text-slate-500 font-medium tracking-wide">
          Run a fair process. Fast.
        </p>
      </div>

      {/* Auth card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/60 p-8">
          {children}
        </div>
      </div>

      {/* Footer */}
      <p className="relative z-10 mt-8 text-xs text-slate-400 text-center">
        &copy; {new Date().getFullYear()} TenderFlow.{' '}
        <Link href="/privacy" className="hover:text-primary-500 transition-colors">
          Privacy
        </Link>
        {' · '}
        <Link href="/terms" className="hover:text-primary-500 transition-colors">
          Terms
        </Link>
      </p>
    </div>
  )
}
