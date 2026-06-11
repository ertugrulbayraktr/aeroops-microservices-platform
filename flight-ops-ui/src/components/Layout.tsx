import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, Plane, MailWarning, LogOut, ShieldCheck, Eye, Menu, X } from 'lucide-react'
import { keycloak, isAdmin, logout } from '../auth/keycloak'
import { cn, Badge } from './ui'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/legs', label: 'Flights', icon: Plane },
  { to: '/messages', label: 'Kafka Messages', icon: MailWarning },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const username = keycloak.tokenParsed?.preferred_username ?? 'user'

  return (
    <>
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Plane className="h-6 w-6 text-sky-400" />
          <span className="text-lg font-semibold text-white">Flight Ops</span>
        </div>
        <ThemeToggle />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-sky-600 text-white' : 'hover:bg-slate-800 hover:text-white',
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-white">
          {isAdmin() ? <ShieldCheck className="h-4 w-4 text-emerald-400" /> : <Eye className="h-4 w-4 text-sky-400" />}
          {username}
        </div>
        <div className="mt-1">
          <Badge tone={isAdmin() ? 'green' : 'blue'}>{isAdmin() ? 'flight-admin' : 'flight-viewer'}</Badge>
        </div>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-2 text-sm text-slate-400 hover:text-white cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </>
  )
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  // Aktif sayfa adi mobil ust cubukta gosterilir
  const current = navItems.find((n) => (n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to)))

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Masaustu: sabit sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-slate-900 text-slate-300 dark:border-r dark:border-slate-800">
        <SidebarContent />
      </aside>

      {/* Mobil: hamburger ile acilan overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-slate-900 text-slate-300 shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobil ust cubuk */}
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {current?.label ?? 'Flight Ops'}
          </span>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
