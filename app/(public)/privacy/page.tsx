import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'TenderFlow Privacy Policy — how we collect, use, and protect your data.',
  robots: { index: true, follow: true },
}

const LAST_UPDATED = '2026-04-07'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4">
      <article className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-hover font-medium mb-6 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to TenderFlow
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-xs font-semibold text-amber-700 mb-4">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            Draft — Pending Legal Review
          </div>

          <h1 className="text-3xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
          <p className="text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>
        </header>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-10 space-y-10 text-slate-700">

          {/* Preamble */}
          <section>
            <p className="text-base leading-relaxed">
              TenderFlow Ltd (&quot;TenderFlow&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting your
              personal information. This Privacy Policy explains what data we collect when you use
              TenderFlow, how we use it, who we share it with, and your rights under applicable
              privacy law including the GDPR and CCPA.
            </p>
          </section>

          {/* 1 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">1. Data We Collect</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1">Account data</h3>
                <p className="leading-relaxed text-sm">
                  Name, email address, organisation name, and hashed password when you register.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1">Tender and bid data</h3>
                <p className="leading-relaxed text-sm">
                  Documents you upload, tender details you enter, vendor contact information you add,
                  and bid responses submitted through the platform.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1">Usage data</h3>
                <p className="leading-relaxed text-sm">
                  Pages visited, features used, session duration, and error events. Collected via
                  PostHog (analytics) and Sentry (error monitoring).
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1">Technical data</h3>
                <p className="leading-relaxed text-sm">
                  IP address, browser type, device type, and operating system. Collected automatically
                  with each request for security and rate-limiting purposes.
                </p>
              </div>
            </div>
          </section>

          {/* 2 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">2. How We Use Your Data</h2>
            <ul className="list-disc list-outside pl-5 space-y-2 leading-relaxed text-sm">
              <li>To provide, operate, and improve the TenderFlow service.</li>
              <li>To send transactional emails (invitations, reminders, confirmations) via Resend.</li>
              <li>To process uploaded documents using OpenAI APIs for AI-assisted parsing.</li>
              <li>To detect and prevent fraud, abuse, and security incidents.</li>
              <li>To monitor platform performance and fix bugs via Sentry.</li>
              <li>To understand feature usage and prioritise product improvements via PostHog (with your consent).</li>
              <li>To comply with legal obligations.</li>
            </ul>
          </section>

          {/* 3 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">3. Legal Basis for Processing (GDPR)</h2>
            <p className="leading-relaxed mb-3">
              Where the GDPR applies, we process your personal data under the following legal bases:
            </p>
            <ul className="list-disc list-outside pl-5 space-y-2 leading-relaxed text-sm">
              <li><strong>Contract performance</strong> — processing required to provide the Service you have signed up for.</li>
              <li><strong>Legitimate interests</strong> — security monitoring, fraud prevention, and product analytics where your interests do not override ours.</li>
              <li><strong>Consent</strong> — behavioural analytics via PostHog (you can withdraw consent at any time via the cookie banner).</li>
              <li><strong>Legal obligation</strong> — retaining records as required by applicable law.</li>
            </ul>
          </section>

          {/* 4 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">4. Third-Party Processors</h2>
            <p className="leading-relaxed mb-4 text-sm">
              We use the following sub-processors. Each is bound by a Data Processing Agreement (DPA)
              with TenderFlow and processes data only as instructed.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 pr-4 font-semibold text-slate-800">Processor</th>
                    <th className="text-left py-2 pr-4 font-semibold text-slate-800">Purpose</th>
                    <th className="text-left py-2 font-semibold text-slate-800">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Neon</td>
                    <td className="py-2.5 pr-4">PostgreSQL database hosting</td>
                    <td className="py-2.5">AWS us-east-2 (default)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Vercel</td>
                    <td className="py-2.5 pr-4">Application hosting, file storage (Blob), edge network</td>
                    <td className="py-2.5">Global CDN / AWS</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Resend</td>
                    <td className="py-2.5 pr-4">Transactional email delivery</td>
                    <td className="py-2.5">USA</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">OpenAI</td>
                    <td className="py-2.5 pr-4">AI document parsing and email drafting</td>
                    <td className="py-2.5">USA</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">PostHog</td>
                    <td className="py-2.5 pr-4">Product analytics (consent required)</td>
                    <td className="py-2.5">USA (us.posthog.com)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Sentry</td>
                    <td className="py-2.5 pr-4">Error monitoring and performance tracing</td>
                    <td className="py-2.5">USA</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Upstash</td>
                    <td className="py-2.5 pr-4">Rate limiting (Redis)</td>
                    <td className="py-2.5">AWS us-east-1</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 5 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">5. Data Retention</h2>
            <p className="leading-relaxed text-sm">
              We retain your account and tender data for as long as your account is active. If you
              delete your account, we will delete or anonymise your personal data within 30 days,
              except where retention is required by law (e.g. financial records, legal holds).
            </p>
          </section>

          {/* 6 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">6. Your Rights</h2>
            <p className="leading-relaxed mb-3 text-sm">
              Depending on your location, you may have the following rights regarding your personal data:
            </p>
            <ul className="list-disc list-outside pl-5 space-y-2 leading-relaxed text-sm">
              <li><strong>Access</strong> — request a copy of the personal data we hold about you.</li>
              <li><strong>Rectification</strong> — ask us to correct inaccurate or incomplete data.</li>
              <li><strong>Erasure</strong> — ask us to delete your personal data (&quot;right to be forgotten&quot;).</li>
              <li><strong>Restriction</strong> — ask us to restrict processing of your data in certain circumstances.</li>
              <li><strong>Portability</strong> — receive your data in a machine-readable format.</li>
              <li><strong>Objection</strong> — object to processing based on legitimate interests.</li>
              <li><strong>Withdraw consent</strong> — withdraw consent for analytics at any time via the cookie banner.</li>
              <li><strong>CCPA opt-out</strong> — California residents may opt out of the sale or sharing of personal information (we do not sell personal data).</li>
            </ul>
            <p className="leading-relaxed mt-3 text-sm">
              To exercise any of these rights, email{' '}
              <a href="mailto:privacy@tenderflow.app" className="text-primary-600 hover:text-primary-hover underline">
                privacy@tenderflow.app
              </a>
              . We will respond within 30 days.
            </p>
          </section>

          {/* 7 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">7. Cookies</h2>
            <p className="leading-relaxed text-sm">
              We use strictly necessary cookies for authentication sessions. With your consent, we also
              use PostHog analytics cookies to understand how users interact with the Service. You can
              manage cookie preferences via the banner shown on your first visit.
            </p>
          </section>

          {/* 8 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">8. International Transfers</h2>
            <p className="leading-relaxed text-sm">
              Some of our sub-processors are based in the United States. Where personal data of EEA
              or UK residents is transferred to the USA, we rely on Standard Contractual Clauses
              (SCCs) or equivalent transfer mechanisms approved by the relevant supervisory authority.
            </p>
          </section>

          {/* 9 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">9. Changes to This Policy</h2>
            <p className="leading-relaxed text-sm">
              We may update this Privacy Policy from time to time. We will notify you of material
              changes by email or via an in-app notice at least 14 days before they take effect.
            </p>
          </section>

          {/* 10 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">10. Contact</h2>
            <p className="leading-relaxed text-sm">
              For privacy-related queries or to exercise your rights, contact our Data Protection
              contact at{' '}
              <a href="mailto:privacy@tenderflow.app" className="text-primary-600 hover:text-primary-hover underline">
                privacy@tenderflow.app
              </a>
              .
            </p>
          </section>

        </div>

        {/* Footer nav */}
        <nav className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500" aria-label="Legal pages">
          <Link href="/terms" className="hover:text-primary-600 transition-colors">Terms of Service</Link>
          <span aria-hidden="true">·</span>
          <Link href="/" className="hover:text-primary-600 transition-colors">Home</Link>
        </nav>
      </article>
    </div>
  )
}
