import Link from 'next/link'
import { Check } from 'lucide-react'
import { MarketingShell } from '@/components/layout/MarketingShell'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Simple, usage-based pricing for TenderFlow. Start free with 2 active tenders — upgrade as your procurement volume grows.',
}

const tiers = [
  {
    name: 'Starter',
    price: '$0',
    period: 'forever',
    description: 'Perfect for individuals and small teams getting started.',
    cta: 'Get started free',
    ctaHref: '/register',
    highlight: false,
    features: [
      '2 active tenders',
      '5 vendors per tender',
      '1 user seat',
      'PDF upload & AI extraction',
      'Vendor bid submission (zero registration)',
      'Bid comparison table',
      'Email invitations',
    ],
    limits: 'Active = status ACTIVE or CLOSED. DRAFT tenders are free.',
  },
  {
    name: 'Pro',
    price: '$49',
    period: 'per month',
    description: 'For operations managers running multiple tenders at once.',
    cta: 'Start Pro free trial',
    ctaHref: '/register?plan=pro',
    highlight: true,
    features: [
      '20 active tenders',
      'Unlimited vendors per tender',
      '3 user seats',
      'PDF AI extraction',
      'Automated deadline reminders',
      'CSV vendor bulk import',
      'Analytics dashboard',
      'Priority email support',
    ],
    limits: null,
  },
  {
    name: 'Business',
    price: '$149',
    period: 'per month',
    description: 'For procurement teams with high tender volume.',
    cta: 'Start Business trial',
    ctaHref: '/register?plan=business',
    highlight: false,
    features: [
      'Unlimited active tenders',
      'Unlimited vendors',
      '10 user seats',
      'Everything in Pro',
      'Custom branding on bid page',
      'Priority support with SLA',
      'Dedicated onboarding call',
    ],
    limits: null,
  },
]

const faqs = [
  {
    q: 'What counts as an active tender?',
    a: 'A tender is "active" when its status is ACTIVE or CLOSED (waiting to be awarded). DRAFT tenders do not count toward your limit — you can create unlimited drafts on any plan.',
  },
  {
    q: 'Do vendors need to pay or sign up?',
    a: 'Never. Vendors receive a unique link by email and submit their bid in one click with no account required. The vendor experience is completely free and friction-free.',
  },
  {
    q: 'Can I upgrade or downgrade anytime?',
    a: 'Yes. You can upgrade instantly and your new limits apply immediately. Downgrades take effect at the end of your billing period.',
  },
  {
    q: 'What happens to my data if I cancel?',
    a: 'Your data is retained for 90 days after cancellation so you can export it. After 90 days it is permanently deleted in line with our Privacy Policy.',
  },
  {
    q: 'Is there a free trial for paid plans?',
    a: 'Yes — Pro and Business plans include a 14-day free trial with no credit card required. You can cancel before the trial ends and you will not be charged.',
  },
]

export default function PricingPage() {
  return (
    <MarketingShell>
    <main className="py-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            Start free. Only pay as your procurement volume grows.
            No per-seat fees for vendors — ever.
          </p>
        </div>

        {/* Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-6 ${
                tier.highlight
                  ? 'border-teal-500 shadow-xl shadow-teal-500/10 bg-white ring-2 ring-teal-500/20'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-teal-500 text-white shadow-sm">
                    Most popular
                  </span>
                </div>
              )}

              <div className="mb-5">
                <h2 className="text-base font-bold text-slate-900 mb-1">{tier.name}</h2>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-extrabold text-slate-900">{tier.price}</span>
                  <span className="text-sm text-slate-500">/{tier.period}</span>
                </div>
                <p className="text-sm text-slate-500">{tier.description}</p>
              </div>

              <Link
                href={tier.ctaHref}
                className={`block text-center py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors mb-6 ${
                  tier.highlight
                    ? 'bg-teal-500 hover:bg-teal-400 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                {tier.cta}
              </Link>

              <ul className="space-y-2.5 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check size={15} className="text-teal-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {tier.limits && (
                <p className="mt-4 text-xs text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                  {tier.limits}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-slate-900 mb-8 text-center">
            Frequently asked questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="bg-white rounded-xl border border-slate-200 px-5 py-4 group"
              >
                <summary className="cursor-pointer text-sm font-semibold text-slate-800 list-none flex items-center justify-between select-none">
                  {faq.q}
                  <span className="text-slate-400 ml-4 flex-shrink-0 group-open:rotate-180 transition-transform duration-150">
                    ↓
                  </span>
                </summary>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <p className="text-slate-500 mb-4">Still have questions?</p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-teal-500 hover:bg-teal-400 text-white font-bold rounded-xl transition-colors shadow-md shadow-teal-500/20 text-sm"
          >
            Start free — no credit card needed
          </Link>
        </div>
      </div>
    </main>
    </MarketingShell>
  )
}
