import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthLayout, AuthShell } from '@/components/AuthLayout'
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
      await doLogin(login.trim(), password)
      const user = useAuthStore.getState().user
      navigate(user?.is_admin ? '/admin' : '/')
    } catch {
      // error set in store
    }
  }

  return (
    <AuthLayout>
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium">Password</label>
                <Link to="/forgot-password" className="text-xs text-sage-deep dark:text-sage font-medium">
                  Forgot password?
                </Link>
              </div>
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
            {' · '}
            <Link to="/about" className="text-sage-deep dark:text-sage font-medium">About</Link>
          </p>
        </Card>
      </AuthShell>
    </AuthLayout>
  )
}
