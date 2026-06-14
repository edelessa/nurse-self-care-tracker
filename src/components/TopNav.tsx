import { Link, useLocation } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore, useIsAdmin } from '@/store/useAuthStore'
import { APP_NAME, APP_TAGLINE } from '@/data/constants'
import { getAppNavItems, guestNavItems, type NavItem } from '@/data/navItems'

interface TopNavProps {
  variant: 'guest' | 'authenticated'
}

function isActive(path: string, current: string) {
  return current === path || (path === '/admin' && current === '/')
}

function NavGrid({ items }: { items: NavItem[] }) {
  const location = useLocation()

  return (
    <nav
      className="grid grid-cols-5 gap-1 pb-3 lg:grid-cols-10 lg:gap-1.5"
      aria-label="App navigation"
    >
      {items.map(({ path, label, short, icon }) => {
        const active = isActive(path, location.pathname)
        const dashboard = path === '/admin'
        return (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center justify-center min-h-[3.25rem] py-1 px-0.5 rounded-xl transition-colors ${
              active
                ? dashboard
                  ? 'bg-slate-700 text-white'
                  : 'bg-sage text-white'
                : dashboard
                  ? 'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-ivory'
                  : 'bg-rose-muted/25 text-slate-soft dark:bg-slate-800 dark:text-ivory/85'
            }`}
          >
            <span className="text-base leading-none">{icon}</span>
            <span className="text-[10px] font-medium leading-tight mt-1 truncate w-full text-center lg:hidden">
              {short}
            </span>
            <span className="hidden lg:block text-[11px] font-medium leading-tight mt-1 truncate w-full text-center">
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

export function TopNav({ variant }: TopNavProps) {
  const location = useLocation()
  const { darkMode, toggleDarkMode, streak } = useAppStore()
  const { logout } = useAuthStore()
  const isAdmin = useIsAdmin()
  const homePath = variant === 'guest' ? '/about' : isAdmin ? '/admin' : '/'

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-rose-muted/30 shadow-sm safe-top">
      <div className="max-w-4xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between py-2 sm:py-3 gap-2">
          <Link to={homePath} className="min-w-0 group">
            <h1 className="font-serif text-lg sm:text-xl font-semibold text-slate-soft dark:text-ivory truncate group-hover:text-sage-deep transition-colors">
              {APP_NAME}
            </h1>
            <p className="text-[10px] text-slate-muted hidden sm:block truncate">{APP_TAGLINE}</p>
          </Link>

          <div className="flex items-center shrink-0 gap-1 sm:gap-2">
            {variant === 'authenticated' && streak > 0 && (
              <span className="hidden sm:inline text-xs text-sage-deep dark:text-sage bg-sage-muted/30 px-2 py-1 rounded-full">
                {streak}d
              </span>
            )}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-rose-muted/30 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            {variant === 'authenticated' && (
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-slate-muted hover:text-slate-soft dark:hover:text-ivory px-2 py-1"
              >
                Out
              </button>
            )}
          </div>
        </div>

        {variant === 'guest' ? (
          <nav className="flex gap-2 pb-3" aria-label="Account navigation">
            {guestNavItems.map(({ path, label }) => {
              const active = location.pathname === path
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex-1 text-center py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-sage text-white'
                      : 'bg-rose-muted/30 text-slate-soft dark:bg-slate-700 dark:text-ivory/90'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        ) : (
          <NavGrid items={getAppNavItems(isAdmin)} />
        )}
      </div>
    </header>
  )
}
