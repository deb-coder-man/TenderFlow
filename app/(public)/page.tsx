import Link from 'next/link'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { FileSearch, Users, BarChart2, Check } from 'lucide-react'
import { MarketingShell } from '@/components/layout/MarketingShell'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'TenderFlow — Run tenders in minutes, not days',
  description:
    'AI-powered procurement tender management. Upload a PDF, invite vendors, compare bids — all in one place. Free to start.',
  openGraph: {
    title: 'TenderFlow — Run RFPs and Tenders in Minutes',
    description:
      'AI-powered tender management for operations and procurement teams. Vendors bid without an account. All bids in one comparison table.',
    type: 'website',
  },
}

export default async function HomePage() {
  const session = await auth()
  if (session) redirect('/dashboard')

  return (
    <MarketingShell>
    <main>
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        {/* Background accent */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent pointer-events-none" aria-hidden="true" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-400 bg-teal-400/10 border border-teal-400/20 px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" aria-hidden="true" />
            Free to start — no credit card required
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
            Run tenders in minutes,
            <span className="block text-teal-400">not days.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            AI extracts your requirements, vendors bid in one click —
            no spreadsheets, no chasing emails.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-teal-500 hover:bg-teal-400 text-slate-900 text-base font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/25"
            >
              Get started free
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-xl transition-all"
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>

      {/* ── Social proof ──────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-200 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-8">
            Trusted by procurement and operations teams
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: 'We cut our RFQ process from three days to about forty minutes. The vendor response rate doubled.',
                name: 'Sarah K.',
                title: 'Operations Manager',
                company: 'Meridian Property Group',
              },
              {
                quote: 'Vendors actually respond now. No logins, no friction — they just click and submit.',
                name: 'Daniel M.',
                title: 'Procurement Lead',
                company: 'Bridgefield NGO',
              },
              {
                quote: 'The bid comparison table alone was worth switching. We cancelled two other tools.',
                name: 'Priya R.',
                title: 'Project Manager',
                company: 'Stoneworks Construction',
              },
            ].map((t) => (
              <figure key={t.name} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <blockquote className="text-sm text-slate-700 leading-relaxed mb-4">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-xs font-bold text-teal-700 flex-shrink-0">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{t.name} — {t.title}</p>
                    <p className="text-xs text-slate-500">{t.company}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="text-center text-xs text-slate-400 mt-4">Placeholder — replace with real customer quotes before launch.</p>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
          Everything you need. Nothing you don&apos;t.
        </h2>
        <p className="text-slate-500 text-center max-w-xl mx-auto mb-14">
          Built for operations managers and procurement teams who need a
          structured process without enterprise bloat.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: FileSearch,
              title: 'AI-Powered Tender Setup',
              description:
                'Upload any PDF and our AI extracts the scope, budget, and deadlines automatically — your tender is ready in under three minutes.',
            },
            {
              icon: Users,
              title: 'Zero-Friction Vendor Bidding',
              description:
                'Vendors receive a secure tokenized link and submit their bid without ever creating an account, eliminating the biggest drop-off in traditional RFP processes.',
            },
            {
              icon: BarChart2,
              title: 'Instant Bid Comparison',
              description:
                'All bids land in a single sortable table so you can compare price, timeline, and terms side-by-side and make decisions faster.',
            },
          ].map((f) => (
            <div key={f.title} className="flex flex-col gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                <f.icon size={22} className="text-teal-600" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-200 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-14">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                step: '01',
                title: 'Upload your tender document',
                description:
                  'Drop in your PDF or brief and TenderFlow\'s AI extracts scope, requirements, and budget — no manual data entry.',
              },
              {
                step: '02',
                title: 'Invite your vendors',
                description:
                  'Select from your vendor database or bulk-import via CSV, and invitations go out instantly with a unique bidding link per vendor.',
              },
              {
                step: '03',
                title: 'Compare bids and decide',
                description:
                  'Every submission appears in your real-time dashboard with automated deadline reminders keeping vendors on track until you\'re ready to award.',
              },
            ].map((s) => (
              <div key={s.step} className="flex flex-col gap-3">
                <span className="text-3xl font-black text-teal-200 leading-none">{s.step}</span>
                <h3 className="text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing teaser ────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-500 text-base mb-4">
          Free to start and set up your first tender — you only pay as your team and tender volume grows.
        </p>
        <Link
          href="/pricing"
          className="text-teal-600 hover:text-teal-700 font-semibold text-sm underline underline-offset-4 transition-colors"
        >
          See all pricing plans →
        </Link>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────── */}
      <section className="bg-slate-900 text-white py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Your next tender starts now.
          </h2>
          <p className="text-slate-400 text-lg mb-8">
            Join procurement teams who stopped chasing vendors and started closing faster.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-teal-500 hover:bg-teal-400 text-slate-900 text-base font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/25"
          >
            Get started free — no credit card needed
          </Link>
          <div className="flex items-center justify-center gap-6 mt-8 text-xs text-slate-500">
            {['Free tier available', '2 active tenders included', 'Cancel anytime'].map((p) => (
              <span key={p} className="flex items-center gap-1.5">
                <Check size={12} className="text-teal-500" aria-hidden="true" />
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
    </MarketingShell>
  )
}
