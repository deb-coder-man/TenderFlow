/**
 * Public layout — wraps vendor-facing bid pages and marketing pages.
 * No auth required. Marketing pages import MarketingShell for nav/footer.
 * The bid page (/bid/[token]) has its own embedded header and does not use MarketingShell.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
