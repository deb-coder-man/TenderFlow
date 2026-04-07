import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'TenderFlow Terms of Service — your rights and obligations when using the platform.',
  robots: { index: true, follow: true },
}

const LAST_UPDATED = '2026-04-07'

export default function TermsPage() {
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

          <h1 className="text-3xl font-bold text-slate-900 mb-2">Terms of Service</h1>
          <p className="text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>
        </header>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 md:p-10 space-y-10 text-slate-700">

          {/* Preamble */}
          <section>
            <p className="text-base leading-relaxed">
              These Terms of Service (&quot;Terms&quot;) govern your access to and use of TenderFlow, a
              procurement tendering platform operated by TenderFlow Ltd (&quot;TenderFlow&quot;, &quot;we&quot;, &quot;us&quot;,
              or &quot;our&quot;). By creating an account or using the Service you agree to be bound by these Terms.
              If you do not agree, do not use the Service.
            </p>
          </section>

          {/* 1 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">1. Description of Service</h2>
            <p className="leading-relaxed mb-3">
              TenderFlow provides software tools that allow organisations (&quot;Buyers&quot;) to create
              procurement tenders, invite vendors to submit bids, and compare responses. It also
              allows vendors to receive invitations and submit bids through unique secure links.
            </p>
            <p className="leading-relaxed">
              The Service includes AI-assisted features (powered by OpenAI) for document parsing and
              email generation. These features are provided as productivity aids — outputs must be
              reviewed before use. TenderFlow does not guarantee the accuracy of AI-generated content.
            </p>
          </section>

          {/* 2 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">2. Eligibility and Account Registration</h2>
            <ul className="list-disc list-outside pl-5 space-y-2 leading-relaxed">
              <li>You must be at least 18 years old and capable of entering a legally binding contract.</li>
              <li>You must provide accurate registration information and keep it current.</li>
              <li>You are responsible for maintaining the confidentiality of your credentials.</li>
              <li>You may not share your account or create accounts on behalf of others without authorisation.</li>
              <li>One person or entity may not maintain more than one free account.</li>
            </ul>
          </section>

          {/* 3 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">3. Acceptable Use</h2>
            <p className="leading-relaxed mb-3">You agree not to:</p>
            <ul className="list-disc list-outside pl-5 space-y-2 leading-relaxed">
              <li>Use the Service for any unlawful purpose or in violation of applicable regulations.</li>
              <li>Upload documents or data that you do not have the right to use or share.</li>
              <li>Use the Service to send unsolicited communications (spam).</li>
              <li>Attempt to gain unauthorised access to any part of the Service or its infrastructure.</li>
              <li>Reverse engineer, decompile, or otherwise attempt to extract source code.</li>
              <li>Upload malicious content including viruses, malware, or exploits.</li>
              <li>Harvest or scrape data from the Service without express written permission.</li>
            </ul>
          </section>

          {/* 4 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">4. Data Handling</h2>
            <p className="leading-relaxed mb-3">
              Your use of the Service involves the processing of personal data. Please read our{' '}
              <Link href="/privacy" className="text-primary-600 hover:text-primary-hover underline">
                Privacy Policy
              </Link>{' '}
              to understand what data we collect, how we use it, and your rights.
            </p>
            <p className="leading-relaxed">
              You retain ownership of all content you upload to the Service (&quot;Your Content&quot;). By
              uploading content, you grant TenderFlow a limited licence to store, process, and transmit
              that content solely as required to provide the Service to you.
            </p>
          </section>

          {/* 5 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">5. Intellectual Property</h2>
            <p className="leading-relaxed">
              TenderFlow and its licensors own all intellectual property rights in the Service, including
              software, design, trademarks, and documentation. Nothing in these Terms transfers any
              ownership to you beyond the limited licence to use the Service as described herein.
            </p>
          </section>

          {/* 6 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">6. Subscription and Payment</h2>
            <p className="leading-relaxed">
              Details of pricing, billing cycles, and refund policies will be set out in a separate
              Subscription Agreement or on the pricing page of our website. All fees are exclusive of
              applicable taxes unless stated otherwise.
            </p>
          </section>

          {/* 7 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">7. Disclaimers</h2>
            <p className="leading-relaxed">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND,
              EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS
              FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL
              BE UNINTERRUPTED, ERROR-FREE, OR MEET YOUR SPECIFIC REQUIREMENTS.
            </p>
          </section>

          {/* 8 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">8. Limitation of Liability</h2>
            <p className="leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, TENDERFLOW SHALL NOT BE LIABLE FOR
              ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF
              PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE,
              GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR USE OF OR INABILITY TO USE
              THE SERVICE. IN NO EVENT SHALL OUR AGGREGATE LIABILITY EXCEED THE AMOUNTS PAID BY YOU
              TO TENDERFLOW IN THE TWELVE MONTHS PRECEDING THE CLAIM.
            </p>
          </section>

          {/* 9 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">9. Termination</h2>
            <p className="leading-relaxed">
              We may suspend or terminate your account at any time if we reasonably believe you have
              breached these Terms. You may terminate your account at any time by contacting support.
              On termination, your right to use the Service ceases immediately. We may retain certain
              data as required by law or for legitimate business purposes.
            </p>
          </section>

          {/* 10 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">10. Changes to Terms</h2>
            <p className="leading-relaxed">
              We may update these Terms from time to time. We will provide at least 14 days&apos; notice
              of material changes by email or in-app notification. Continued use of the Service after
              changes take effect constitutes acceptance of the revised Terms.
            </p>
          </section>

          {/* 11 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">11. Governing Law</h2>
            <p className="leading-relaxed">
              These Terms are governed by and construed in accordance with the laws of [Jurisdiction —
              to be confirmed by legal counsel]. Any disputes shall be subject to the exclusive
              jurisdiction of the courts of that jurisdiction.
            </p>
          </section>

          {/* 12 */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">12. Contact</h2>
            <p className="leading-relaxed">
              Questions about these Terms should be sent to{' '}
              <a href="mailto:legal@tenderflow.app" className="text-primary-600 hover:text-primary-hover underline">
                legal@tenderflow.app
              </a>
              .
            </p>
          </section>

        </div>

        {/* Footer nav */}
        <nav className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500" aria-label="Legal pages">
          <Link href="/privacy" className="hover:text-primary-600 transition-colors">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link href="/" className="hover:text-primary-600 transition-colors">Home</Link>
        </nav>
      </article>
    </div>
  )
}
