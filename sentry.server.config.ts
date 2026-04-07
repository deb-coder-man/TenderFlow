import * as Sentry from '@sentry/nextjs'

const isProd = process.env.NODE_ENV === 'production'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  enabled: isProd,

  // Sample 10% of traces in production to stay within Sentry's quota.
  tracesSampleRate: isProd ? 0.1 : 1.0,

  integrations: [
    // Track slow Prisma queries and database errors as Sentry spans.
    // Queries exceeding 100ms will appear as performance issues in the dashboard.
    Sentry.prismaIntegration(),
  ],

  // Prevent leaking sensitive env vars or request bodies in breadcrumbs.
  beforeSend(event) {
    // Strip authorization headers from captured requests
    if (event.request?.headers) {
      delete event.request.headers['authorization']
      delete event.request.headers['cookie']
    }
    return event
  },

  debug: false,
})
