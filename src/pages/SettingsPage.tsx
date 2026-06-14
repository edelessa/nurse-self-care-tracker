import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { api, ApiError } from '@/lib/api'
import { APP_NAME } from '@/data/constants'
import { Card } from '@/components/Card'
import { YourWhyCard } from '@/components/YourWhyCard'

export function SettingsPage() {
  const { user, token } = useAuthStore()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!token) return
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters')
      return
    }

    setSaving(true)
    try {
      const result = await api.changePassword(token, { currentPassword, newPassword })
      setSuccess(result.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif">Account Settings</h2>
        <p className="text-slate-muted mt-1">Manage your profile and password.</p>
      </div>

      <Card>
        <p className="text-xs uppercase tracking-wide text-slate-muted mb-2">Signed in as</p>
        <p className="font-medium">{user?.username}</p>
        <p className="text-sm text-slate-muted">{user?.email}</p>
        {user?.is_admin && (
          <span className="inline-block mt-2 text-xs bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">
            Administrator
          </span>
        )}
      </Card>

      <YourWhyCard />

      <Card>
        <h3 className="font-medium mb-1">About {APP_NAME}</h3>
        <p className="text-sm text-slate-muted mb-3">
          What this app is, why it matters, and why your unit should know about it.
        </p>
        <Link to="/about" className="text-sm text-sage-deep dark:text-sage font-medium hover:underline">
          Read the full story →
        </Link>
      </Card>

      <Card>
        <h3 className="font-medium mb-1">Change password</h3>
        <p className="text-sm text-slate-muted mb-4">
          Enter your current password, then choose a new one.
        </p>

        {error && (
          <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-4">{error}</p>
        )}
        {success && (
          <p className="text-sm text-sage-deep bg-sage-muted/30 rounded-lg px-3 py-2 mb-4">{success}</p>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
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
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">
            {saving ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </Card>
    </div>
  )
}
