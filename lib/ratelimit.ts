import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Rate limiter for the public /api/bid/[token] route.
 *
 * Allows 10 requests per 60-second sliding window per IP address.
 * Uses a sliding window algorithm to prevent burst abuse at window boundaries.
 *
 * Requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in env
 * (auto-provisioned by the Vercel Upstash integration).
 */
export const bidRatelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "60 s"),
  analytics: true,
  prefix: "tenderflow:bid",
});

/**
 * Extracts the best available client IP from Next.js request headers.
 * Falls back to a static string so rate limiting still applies in
 * environments where IP headers are absent (e.g. local dev).
 */
export function getClientIp(request: Request): string {
  const headers = new Headers(
    (request as Request & { headers: Headers }).headers
  );

  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "anonymous"
  );
}
