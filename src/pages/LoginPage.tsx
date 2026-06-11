import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/useAuthStore'
import { Card } from '@/components/Card'

export function LoginPage() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const { login: doLogin, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    try {
      await doLogin(login, password)
      navigate('/')
    } catch {
      // error set in store
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in with your email or username">
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2">{error}</p>
          )}
          <div>
            <label className="block text-sm font-medium mb-1.5">Email or username</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              autoComplete="username"
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
            />
          </div>
          <motion.button type="submit" disabled={isLoading} className="btn-primary w-full disabled:opacity-60" whileTap={{ scale: 0.98 }}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </motion.button>
        </form>
        <p className="text-sm text-center text-slate-muted mt-4">
          No account? <Link to="/register" className="text-sage-deep dark:text-sage font-medium">Register</Link>
        </p>
      </Card>
    </AuthShell>
  )
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory dark:bg-slate-900 flex items-center justify-center px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full">
        <div className="text-center mb-6">
          <p className="font-serif text-2xl font-semibold text-slate-soft dark:text-ivory">{title}</p>
          <p className="text-slate-muted text-sm mt-1">{subtitle}</p>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

export { AuthShell }
