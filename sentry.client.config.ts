import * as Sentry from '@sentry/nextjs'

const isProd = process.env.NODE_ENV === 'production'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  enabled: isProd,

  // Sample 10% of traces in production; capture all in development
  // so local debugging has full trace visibility.
  tracesSampleRate: isProd ? 0.1 : 1.0,

  // Session Replay — capture 5% of sessions, 100% of sessions with an error.
  replaysSessionSampleRate: 0.05,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration({
      // Mask all input values (passwords, PII) in session replays.
      maskAllInputs: true,
      // Block all media elements from being captured.
      blockAllMedia: true,
    }),
  ],

  // Only send events that originate from TenderFlow source files.
  // Filters out noise from browser extensions and third-party scripts.
  allowUrls: [
    /https?:\/\/tenderflow\.app/,
    /https?:\/\/.*\.vercel\.app/,
  ],

  // Ignore common non-actionable browser errors.
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured',
    /^Network request failed/,
    /^Load failed/,
  ],

  debug: false,
})
