import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AuthLayout, AuthShell } from '@/components/AuthLayout'
import { Card } from '@/components/Card'
import { api, ApiError } from '@/lib/api'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const navigate = useNavigate()

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!token) {
      setError('Missing reset link. Request a new one from the sign-in page.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const result = await api.resetPassword({ token, newPassword })
      setSuccess(result.message)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <AuthShell title="Set new password" subtitle="Choose a new password for your account">
        <Card>
          {!token && (
            <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-4">
              This reset link is invalid.{' '}
              <Link to="/forgot-password" className="font-medium underline">
                Request a new one
              </Link>
              .
            </p>
          )}

          {error && (
            <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-4">{error}</p>
          )}
          {success && (
            <p className="text-sm text-sage-deep bg-sage-muted/30 rounded-lg px-3 py-2 mb-4">{success}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                disabled={!token || !!success}
                autoComplete="new-password"
                className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm new password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                disabled={!token || !!success}
                autoComplete="new-password"
                className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40 disabled:opacity-60"
              />
            </div>
            <motion.button
              type="submit"
              disabled={loading || !token || !!success}
              className="btn-primary w-full disabled:opacity-60"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? 'Updating…' : 'Update password'}
            </motion.button>
          </form>

          <p className="text-sm text-center text-slate-muted mt-4">
            <Link to="/login" className="text-sage-deep dark:text-sage font-medium">
              Back to sign in
            </Link>
          </p>
        </Card>
      </AuthShell>
    </AuthLayout>
  )
}
