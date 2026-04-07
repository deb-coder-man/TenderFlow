// @ts-check
const { withSentryConfig } = require('@sentry/nextjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    /**
     * pdf-parse uses dynamic requires and native bindings that are incompatible
     * with the Next.js server bundler. Marking it external ensures Node.js
     * resolves it at runtime rather than bundling it.
     */
    serverComponentsExternalPackages: ['pdf-parse'],
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  webpack: (config, { isServer }) => {
    if (isServer) {
      // Fix for the `encoding` module which some packages try to require
      // optionally. Without this, webpack emits a warning and the optional
      // require can fail at runtime in some edge cases.
      config.externals = config.externals || []
      if (Array.isArray(config.externals)) {
        config.externals.push('encoding')
      }
    }
    return config
  },
}

module.exports = withSentryConfig(nextConfig, {
  // Sentry organisation and project — set in CI / Vercel env vars
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  // Auth token for uploading source maps
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Suppress noisy build output — errors still surface
  silent: !process.env.CI,

  // Upload source maps only in production builds
  sourcemaps: {
    disable: process.env.NODE_ENV !== 'production',
  },

  // Automatically instrument Next.js route handlers, server actions, etc.
  autoInstrumentServerFunctions: true,

  // Widens the scope of automatic instrumentation
  widenClientFileUpload: true,

  // Hides source map references in the browser bundle
  hideSourceMaps: true,

  // Disable Sentry telemetry to Sentry's servers during the build
  telemetry: false,
})
