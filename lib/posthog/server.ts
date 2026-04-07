import { PostHog } from 'posthog-node'

/**
 * Server-side PostHog client for use in Server Components, Server Actions,
 * and Route Handlers.
 *
 * flushAt: 1 and flushInterval: 0 are required for serverless environments —
 * without them, events buffer and are dropped when the Lambda/Edge function
 * exits before the flush timer fires.
 *
 * Returns null outside production so local dev and CI don't generate noise
 * in the PostHog project.
 */
function createServerPostHog(): PostHog | null {
  if (process.env.NODE_ENV !== 'production') return null

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

  if (!apiKey) return null

  return new PostHog(apiKey, {
    host,
    flushAt: 1,
    flushInterval: 0,
  })
}

/**
 * Capture a server-side analytics event.
 *
 * Automatically flushes after capture so the event is sent before the
 * serverless function exits.
 *
 * @param distinctId - The user identifier (usually session.user.id).
 * @param event      - PostHog event name, e.g. 'tender_created'.
 * @param properties - Optional key/value properties attached to the event.
 */
export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>,
): Promise<void> {
  const client = createServerPostHog()
  if (!client) return

  try {
    client.capture({ distinctId, event, properties })
    await client.flush()
  } catch {
    // Never throw from analytics — a capture failure should never break
    // the user-facing request.
  }
}
