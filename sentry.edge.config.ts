import * as Sentry from '@sentry/nextjs'

// Edge runtime has a constrained API surface — keep this config minimal.
// No Node.js-specific integrations (e.g. prismaIntegration) are available here.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  enabled: process.env.NODE_ENV === 'production',

  // Lower sample rate for edge — middleware runs on every request.
  tracesSampleRate: 0.05,

  debug: false,
})
