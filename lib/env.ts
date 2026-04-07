import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Server-only environment variables.
   * These are never exposed to the browser bundle.
   */
  server: {
    // Database — Neon PostgreSQL
    DATABASE_URL: z.string().url(),
    DIRECT_URL: z.string().url(),

    // Authentication — Auth.js v5 (NextAuth v5 uses AUTH_SECRET)
    AUTH_SECRET: z.string().min(32),

    // AI — OpenAI
    OPENAI_API_KEY: z.string().startsWith("sk-"),

    // Email — Resend
    RESEND_API_KEY: z.string().startsWith("re_"),
    RESEND_FROM_EMAIL: z.string().email(),

    // File Storage — Vercel Blob
    BLOB_READ_WRITE_TOKEN: z.string().min(1),

    // Cron job authentication
    CRON_SECRET: z.string().min(32),
  },

  /**
   * Client-exposed environment variables.
   * Must be prefixed with NEXT_PUBLIC_.
   */
  client: {
    NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1),
    NEXT_PUBLIC_POSTHOG_HOST: z.string().url(),
    NEXT_PUBLIC_APP_URL: z.string().url(),
  },

  /**
   * Destructure all variables here so Next.js can statically
   * include them in the bundle. Required for all environments.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
    CRON_SECRET: process.env.CRON_SECRET,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },

  /**
   * Skip env validation during Docker build-time or CI where
   * secrets aren't available. Set SKIP_ENV_VALIDATION=1 to bypass.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,

  /**
   * Treat empty strings as undefined so unset vars fail Zod validation
   * rather than silently passing as empty strings.
   */
  emptyStringAsUndefined: true,
});
