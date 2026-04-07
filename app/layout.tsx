import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import { SessionProvider } from 'next-auth/react'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'https://tenderflow.app',
  ),
  title: {
    default: 'TenderFlow — Procurement Tender Management Software',
    template: '%s | TenderFlow',
  },
  description:
    'TenderFlow automates procurement tendering. Upload a PDF, invite vendors, compare bids — all in one place. Free to start.',
  openGraph: {
    title: 'TenderFlow — Run RFPs and Tenders in Minutes',
    description:
      'AI-powered tender management for operations and procurement teams. Vendors bid without an account. All bids in one comparison table.',
    type: 'website',
    siteName: 'TenderFlow',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TenderFlow — Procurement Tender Management Software',
    description:
      'AI-powered tender management for operations and procurement teams. Vendors bid without an account. All bids in one comparison table.',
  },
  keywords: [
    'procurement tender management software',
    'RFP management tool',
    'RFQ software',
    'tender automation',
    'vendor bid comparison',
    'procurement workflow software',
  ],
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#14b8a6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="bg-[var(--color-bg)] text-[var(--color-text-primary)] antialiased">
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: 'var(--font-inter), system-ui, sans-serif',
              fontSize: '0.875rem',
            },
          }}
        />
      </body>
    </html>
  )
}
