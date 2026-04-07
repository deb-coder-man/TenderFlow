'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart2,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'

interface SidebarUser {
  name?: string | null
  email?: string | null
  image?: string | null
  organizationName?: string | null
}

interface AppSidebarProps {
  user: SidebarUser
}

const navItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: '/tenders',
    label: 'Tenders',
    icon: FileText,
    exact: false,
  },
  {
    href: '/vendors',
    label: 'Vendors',
    icon: Users,
    exact: false,
  },
  {
    href: '/analytics',
    label: 'Analytics',
    icon: BarChart2,
    exact: false,
  },
]

function NavLink({
  href,
  label,
  icon: Icon,
  exact,
  onClick,
}: {
  href: string
  label: string
  icon: React.ElementType
  exact: boolean
  onClick?: () => void
}) {
  const pathname = usePathname()
  const isActive = exact ? pathname === href : pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 group
        ${isActive
          ? 'bg-primary-500/15 text-primary-400'
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
        }`}
    >
      <Icon
        size={18}
        className={`flex-shrink-0 transition-colors ${isActive ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300'}`}
        aria-hidden="true"
      />
      <span>{label}</span>
      {isActive && (
        <ChevronRight
          size={14}
          className="ml-auto text-primary-400 opacity-70"
          aria-hidden="true"
        />
      )}
    </Link>
  )
}

function UserAvatar({ name }: { name?: string | null }) {
  const initials = name
    ? name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : '?'

  return (
    <div
      className="w-8 h-8 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center flex-shrink-0"
      aria-hidden="true"
    >
      <span className="text-xs font-semibold text-primary-400">{initials}</span>
    </div>
  )
}

function SidebarContent({
  user,
  onNavClick,
}: {
  user: SidebarUser
  onNavClick?: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-800">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 group"
          aria-label="TenderFlow dashboard"
          onClick={onNavClick}
        >
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-hover transition-colors">
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M4 16L8 8L12 13L15 9L18 16H4Z" fill="white" />
              <circle cx="17" cy="5" r="2.5" fill="white" opacity="0.7" />
            </svg>
          </div>
          <span className="text-base font-bold text-white tracking-tight">
            Tender<span className="text-primary-400">Flow</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} onClick={onNavClick} />
        ))}
      </nav>

      {/* Quick action */}
      <div className="px-3 pb-3">
        <Link
          href="/tenders/new"
          onClick={onNavClick}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors duration-150"
        >
          <span>+ New Tender</span>
        </Link>
      </div>

      {/* User section */}
      <div className="border-t border-slate-800 px-3 py-3">
        <div className="flex items-center gap-3 px-1 mb-2">
          <UserAvatar name={user.name} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {user.name ?? 'User'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user.organizationName ?? user.email}
            </p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-all duration-150 group"
        >
          <LogOut
            size={16}
            className="flex-shrink-0 text-slate-500 group-hover:text-slate-300"
            aria-hidden="true"
          />
          Sign out
        </button>
      </div>
    </div>
  )
}

export function AppSidebar({ user }: AppSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col w-[240px] flex-shrink-0 bg-slate-900 border-r border-slate-800 h-full"
        aria-label="Application sidebar"
      >
        <SidebarContent user={user} />
      </aside>

      {/* Mobile: hamburger button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-slate-300 rounded-lg border border-slate-700 shadow-lg"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav"
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      {/* Mobile: overlay + drawer */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <aside
            id="mobile-nav"
            className="md:hidden fixed left-0 top-0 bottom-0 z-50 w-[260px] bg-slate-900 border-r border-slate-800 flex flex-col animate-slide-down"
            aria-label="Mobile navigation"
          >
            {/* Close button */}
            <button
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={20} aria-hidden="true" />
            </button>
            <SidebarContent user={user} onNavClick={() => setMobileOpen(false)} />
          </aside>
        </>
      )}
    </>
  )
}
