'use client'

import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { LogOut, ChevronRight } from 'lucide-react'

interface HeaderUser {
  name?: string | null
  email?: string | null
  organizationName?: string | null
}

interface AppHeaderProps {
  user: HeaderUser
}

/** Map route prefixes to human-readable breadcrumb labels */
const routeLabels: Record<string, string> = {
  '/':          'Dashboard',
  '/tenders':   'Tenders',
  '/vendors':   'Vendors',
  '/analytics': 'Analytics',
}

function buildBreadcrumbs(pathname: string): Array<{ label: string; href: string }> {
  if (pathname === '/') return [{ label: 'Dashboard', href: '/' }]

  const segments = pathname.split('/').filter(Boolean)
  const crumbs: Array<{ label: string; href: string }> = [
    { label: 'Dashboard', href: '/' },
  ]

  let accumulated = ''
  for (const segment of segments) {
    accumulated += `/${segment}`

    // Dynamic segments like [id] or [token] — show truncated ID
    const isDynamic = /^[a-z0-9]{20,}$/i.test(segment)
    const label = isDynamic
      ? `${segment.slice(0, 8)}…`
      : routeLabels[accumulated] ??
        segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')

    crumbs.push({ label, href: accumulated })
  }

  return crumbs
}

function UserAvatar({ name, size = 'md' }: { name?: string | null; size?: 'sm' | 'md' }) {
  const initials = name
    ? name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
    : '?'
  const sizeClass = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm'

  return (
    <div
      className={`${sizeClass} rounded-full bg-primary-500/15 border border-primary-500/25 flex items-center justify-center flex-shrink-0`}
      aria-hidden="true"
    >
      <span className="font-semibold text-primary-600">{initials}</span>
    </div>
  )
}

export function AppHeader({ user }: AppHeaderProps) {
  const pathname = usePathname()
  const breadcrumbs = buildBreadcrumbs(pathname)
  const pageTitle = breadcrumbs[breadcrumbs.length - 1]?.label ?? 'TenderFlow'

  return (
    <header
      className="h-16 flex-shrink-0 flex items-center px-6 bg-[var(--color-surface)] border-b border-[var(--color-border)] z-30"
      role="banner"
    >
      {/* Left: breadcrumb / page title */}
      <div className="flex-1 min-w-0 pl-10 md:pl-0">
        {/* Mobile: show page title only */}
        <h1 className="md:hidden text-base font-semibold text-slate-900 truncate">
          {pageTitle}
        </h1>

        {/* Desktop: full breadcrumb trail */}
        <nav
          aria-label="Breadcrumb"
          className="hidden md:flex items-center gap-1.5"
        >
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1
            return (
              <span key={crumb.href} className="flex items-center gap-1.5">
                {index > 0 && (
                  <ChevronRight
                    size={14}
                    className="text-slate-400 flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="text-sm font-semibold text-slate-900"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <a
                    href={crumb.href}
                    className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    {crumb.label}
                  </a>
                )}
              </span>
            )
          })}
        </nav>
      </div>

      {/* Right: user info + sign out */}
      <div className="flex items-center gap-3 ml-4">
        {/* User info — hidden on small screens */}
        <div className="hidden sm:flex items-center gap-2.5">
          <UserAvatar name={user.name} />
          <div className="text-right leading-tight">
            <p className="text-sm font-medium text-slate-800 leading-none">
              {user.name ?? 'User'}
            </p>
            {user.organizationName && (
              <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[160px]">
                {user.organizationName}
              </p>
            )}
          </div>
        </div>

        {/* Mobile: avatar only */}
        <div className="sm:hidden">
          <UserAvatar name={user.name} size="sm" />
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-6 bg-slate-200" aria-hidden="true" />

        {/* Sign out */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all duration-150"
          aria-label="Sign out of TenderFlow"
        >
          <LogOut size={15} aria-hidden="true" />
          <span className="hidden sm:inline font-medium">Sign out</span>
        </button>
      </div>
    </header>
  )
}
