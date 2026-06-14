import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthLayout, AuthShell } from '@/components/AuthLayout'
import { Card } from '@/components/Card'

export function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const { register, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    if (password !== confirm) {
      useAuthStore.setState({ error: 'Passwords do not match' })
      return
    }
    try {
      await register({ username, email, password })
      navigate('/onboarding')
    } catch {
      // error set in store
    }
  }

  return (
    <AuthLayout>
      <AuthShell title="Create your account" subtitle="We'll email your login details after you register">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2">{error}</p>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={50} pattern="[a-zA-Z0-9_]+" autoComplete="username" placeholder="e.g. nurse_jane" className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm password</label>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} autoComplete="new-password" className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
            </div>
            <motion.button type="submit" disabled={isLoading} className="btn-primary w-full disabled:opacity-60" whileTap={{ scale: 0.98 }}>
              {isLoading ? 'Creating account…' : 'Register'}
            </motion.button>
          </form>
          <p className="text-sm text-center text-slate-muted mt-4">
            Already have an account? <Link to="/login" className="text-sage-deep dark:text-sage font-medium">Sign in</Link>
            {' · '}
            <Link to="/about" className="text-sage-deep dark:text-sage font-medium">About</Link>
          </p>
        </Card>
      </AuthShell>
    </AuthLayout>
  )
}
