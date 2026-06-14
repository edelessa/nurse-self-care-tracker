import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AuthLayout, AuthShell } from '@/components/AuthLayout'
import { Card } from '@/components/Card'
import { api, ApiError } from '@/lib/api'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      const result = await api.forgotPassword(email.trim())
      setSuccess(result.message)
      setEmail('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <AuthShell
        title="Forgot password"
        subtitle="Enter your email and we'll send you a reset link"
      >
        <Card>
          {error && (
            <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-4">{error}</p>
          )}
          {success && (
            <p className="text-sm text-sage-deep bg-sage-muted/30 rounded-lg px-3 py-2 mb-4">{success}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
              />
            </div>
            <motion.button
              type="submit"
              disabled={loading || !!success}
              className="btn-primary w-full disabled:opacity-60"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? 'Sending…' : 'Send reset link'}
            </motion.button>
          </form>

          <p className="text-sm text-center text-slate-muted mt-4">
            Remember your password?{' '}
            <Link to="/login" className="text-sage-deep dark:text-sage font-medium">
              Sign in
            </Link>
          </p>
        </Card>
      </AuthShell>
    </AuthLayout>
  )
}
