import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'

const navItems = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/check-in', label: 'Check-In', icon: '🌅' },
  { path: '/burnout', label: 'Pulse', icon: '💗' },
  { path: '/self-care', label: 'Care', icon: '🌿' },
  { path: '/journal', label: 'Journal', icon: '📓' },
  { path: '/sleep', label: 'Sleep', icon: '😴' },
  { path: '/hard-day', label: 'Hard Day', icon: '🆘' },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const { darkMode, toggleDarkMode, streak } = useAppStore()
  const { user, logout } = useAuthStore()

  return (
    <div className={darkMode ? 'dark min-h-screen bg-slate-900' : 'min-h-screen bg-ivory'}>
      <header className="sticky top-0 z-50 bg-ivory/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-rose-muted/30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-xl font-semibold text-slate-soft dark:text-ivory">
              Nurse Self-Care
            </h1>
            {streak > 0 && (
              <p className="text-xs text-sage-deep dark:text-sage-muted">
                {streak} day{streak !== 1 ? 's' : ''} of showing up for yourself
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-rose-muted/30 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button
              onClick={logout}
              className="text-xs text-slate-muted hover:text-slate-soft dark:hover:text-ivory px-2 py-1"
              title={user?.email}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-28">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-rose-muted/30">
        <div className="max-w-2xl mx-auto flex justify-around py-2">
          {navItems.map(({ path, label, icon }) => {
            const active = location.pathname === path
            return (
              <Link
                key={path}
                to={path}
                className="flex flex-col items-center gap-0.5 px-2 py-1 min-w-[3rem]"
              >
                <motion.span
                  animate={{ scale: active ? 1.1 : 1 }}
                  className="text-lg"
                >
                  {icon}
                </motion.span>
                <span
                  className={`text-[10px] font-medium ${
                    active ? 'text-sage-deep dark:text-sage' : 'text-slate-muted'
                  }`}
                >
                  {label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
