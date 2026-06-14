import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError, type AdminStats, type DbTable } from '@/lib/api'
import { useAuthStore, useIsAdmin } from '@/store/useAuthStore'
import { Card } from '@/components/Card'
import { Layout } from '@/components/Layout'

const ADMIN_KEY = 'nurse-admin-password'

function isTruthy(value: unknown) {
  return value === true || value === 'true'
}

function formatDate(value: unknown) {
  if (!value) return '—'
  try {
    return new Date(String(value)).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return String(value)
  }
}

function UserOversightTable({
  users,
  currentUserId,
  onDeactivate,
  onDelete,
  onResetPassword,
  togglingId,
  deletingId,
  resettingId,
}: {
  users: Record<string, unknown>[]
  currentUserId?: number
  onDeactivate: (id: number, username: string, currentlyActive: boolean) => void
  onDelete: (id: number, username: string) => void
  onResetPassword: (id: number, username: string, newPassword: string) => Promise<void>
  togglingId: number | null
  deletingId: number | null
  resettingId: number | null
}) {
  const [resetUserId, setResetUserId] = useState<number | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const cancelReset = () => {
    setResetUserId(null)
    setNewPassword('')
    setConfirmPassword('')
    setLocalError(null)
  }

  const submitReset = async (id: number, username: string) => {
    setLocalError(null)
    if (newPassword.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }
    try {
      await onResetPassword(id, username, newPassword)
      cancelReset()
    } catch {
      // parent sets error message
    }
  }

  if (users.length === 0) {
    return <p className="text-sm text-slate-muted">No users yet.</p>
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-rose-muted/40 dark:border-slate-600">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-sage-muted/20 dark:bg-slate-800 text-left">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium hidden sm:table-cell">Email</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Joined</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const id = Number(u.id)
              const username = String(u.username)
              const isAdmin = isTruthy(u.is_admin)
              const isActive = isTruthy(u.is_active)
              const isSelf = currentUserId === id
              const protectedUser = isAdmin || isSelf
              const isResetting = resetUserId === id

              return (
                <>
                <tr
                  key={id}
                  className="border-t border-rose-muted/30 dark:border-slate-700 hover:bg-rose-muted/5 dark:hover:bg-slate-800/50"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-soft dark:text-ivory">
                      {username}
                      {isAdmin && (
                        <span className="ml-2 text-[10px] uppercase tracking-wide bg-slate-200 dark:bg-slate-700 text-slate-muted px-2 py-0.5 rounded-full">
                          admin
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-muted sm:hidden mt-0.5">{String(u.email)}</p>
                    <p className="text-xs text-slate-muted">ID #{id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-muted hidden sm:table-cell">{String(u.email)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        isActive
                          ? 'bg-sage-muted/50 text-sage-deep dark:text-sage'
                          : 'bg-rose-muted/50 text-rose-deep'
                      }`}
                    >
                      {isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-muted hidden md:table-cell">
                    {formatDate(u.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (isResetting) {
                            cancelReset()
                          } else {
                            setNewPassword('')
                            setConfirmPassword('')
                            setLocalError(null)
                            setResetUserId(id)
                          }
                        }}
                        disabled={resettingId === id}
                        className="px-3 py-1.5 rounded-full text-xs font-medium bg-sage-muted/40 text-sage-deep hover:bg-sage-muted/60 disabled:opacity-50"
                      >
                        {resettingId === id ? 'Saving…' : isResetting ? 'Cancel' : 'Change password'}
                      </button>
                      {!protectedUser && (
                        <button
                          type="button"
                          onClick={() => onDeactivate(id, username, isActive)}
                          disabled={togglingId === id}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-amber-100/80 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 hover:bg-amber-200/80 disabled:opacity-50"
                        >
                          {togglingId === id
                            ? 'Updating…'
                            : isActive
                              ? 'Deactivate'
                              : 'Reactivate'}
                        </button>
                      )}
                      {protectedUser ? (
                        <span className="text-xs text-slate-muted px-2 py-1.5">Protected</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDelete(id, username)}
                          disabled={deletingId === id}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-rose-muted/50 text-rose-deep hover:bg-rose-muted disabled:opacity-50"
                        >
                          {deletingId === id ? 'Deleting…' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {isResetting && (
                  <tr key={`${id}-password`} className="border-t border-rose-muted/20 dark:border-slate-700 bg-sage-muted/10 dark:bg-slate-800/40">
                    <td colSpan={5} className="px-4 py-4">
                      <p className="text-sm font-medium mb-3">
                        Change password for <strong>{username}</strong>
                      </p>
                      {localError && (
                        <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-3">{localError}</p>
                      )}
                      <div className="grid sm:grid-cols-2 gap-3 mb-3 max-w-xl">
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password (min 6 chars)"
                          minLength={6}
                          autoComplete="new-password"
                          className="px-3 py-2 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 text-sm focus:outline-none focus:ring-2 focus:ring-sage/40"
                        />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm password"
                          minLength={6}
                          autoComplete="new-password"
                          className="px-3 py-2 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 text-sm focus:outline-none focus:ring-2 focus:ring-sage/40"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => submitReset(id, username)}
                          disabled={resettingId === id}
                          className="btn-primary text-sm !py-2 !px-4 disabled:opacity-50"
                        >
                          {resettingId === id ? 'Updating…' : 'Save new password'}
                        </button>
                        <button type="button" onClick={cancelReset} className="btn-secondary text-sm !py-2 !px-4">
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                </>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function DataExplorer({
  tables,
  onDeleteJournal,
  canModify,
}: {
  tables: Record<string, DbTable>
  onDeleteJournal: (id: number) => void
  canModify: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <h3 className="font-medium">Data explorer</h3>
          <p className="text-sm text-slate-muted">Journal entries and check-ins</p>
        </div>
        <span className="text-slate-muted text-sm">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-6 overflow-x-auto">
          {['journal_entries', 'check_ins'].map((key) => {
            const table = tables[key]
            if (!table) return null
            return (
              <div key={key}>
                <h4 className="font-mono text-xs font-semibold text-sage-deep dark:text-sage mb-2">
                  {table.name} ({table.rows.length})
                </h4>
                {table.rows.length === 0 ? (
                  <p className="text-sm text-slate-muted">No rows</p>
                ) : (
                  <table className="w-full text-xs border-collapse font-mono">
                    <thead>
                      <tr className="bg-sage-muted/20 dark:bg-slate-800">
                        {table.columns.map((col) => (
                          <th key={col} className="border border-rose-muted/30 px-2 py-1 text-left">
                            {col}
                          </th>
                        ))}
                        {key === 'journal_entries' && canModify && (
                          <th className="border border-rose-muted/30 px-2 py-1">actions</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.slice(0, 50).map((row, i) => (
                        <tr key={i}>
                          {table.columns.map((col) => (
                            <td
                              key={col}
                              className="border border-rose-muted/20 px-2 py-1 max-w-[180px] break-words align-top"
                            >
                              {row[col] != null ? String(row[col]) : 'NULL'}
                            </td>
                          ))}
                          {key === 'journal_entries' && canModify && (
                            <td className="border border-rose-muted/20 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => onDeleteJournal(Number(row.id))}
                                className="text-rose-deep hover:underline"
                              >
                                delete
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

function AdminDashboard({ embedded = false }: { embedded?: boolean }) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const isAdminUser = useIsAdmin()
  const [password, setPassword] = useState('')
  const [legacyAuth, setLegacyAuth] = useState(false)
  const [legacyPassword, setLegacyPassword] = useState('')
  const [tables, setTables] = useState<Record<string, DbTable> | null>(null)
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)
  const [resettingUserId, setResettingUserId] = useState<number | null>(null)
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null)

  const hasAccess = isAdminUser || legacyAuth

  const adminAuth = () =>
    isAdminUser && token ? { token } : legacyPassword ? { adminPassword: legacyPassword } : {}

  const loadTables = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (isAdminUser && token) {
        const data = await api.getAdminTables(token, true)
        setTables(data.tables)
        setStats(data.stats)
      } else if (legacyPassword) {
        const data = await api.getAdminTables(legacyPassword)
        setTables(data.tables)
        setStats(data.stats)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load dashboard')
      setLegacyAuth(false)
      sessionStorage.removeItem(ADMIN_KEY)
    } finally {
      setLoading(false)
    }
  }, [isAdminUser, token, legacyPassword])

  useEffect(() => {
    if (isAdminUser && token) {
      loadTables()
      return
    }
    const saved = sessionStorage.getItem(ADMIN_KEY)
    if (saved) {
      setLegacyPassword(saved)
      setLegacyAuth(true)
    }
  }, [isAdminUser, token, loadTables])

  useEffect(() => {
    if (legacyAuth && legacyPassword && !isAdminUser) {
      loadTables()
    }
  }, [legacyAuth, legacyPassword, isAdminUser, loadTables])

  const handleLegacyLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await api.verifyAdmin(password)
      sessionStorage.setItem(ADMIN_KEY, password)
      setLegacyPassword(password)
      setLegacyAuth(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Invalid password')
    }
  }

  const handleDeleteJournal = async (id: number) => {
    const auth = adminAuth()
    if (!auth.token && !auth.adminPassword) return
    if (!confirm(`Delete journal entry #${id}?`)) return
    try {
      await api.adminDeleteJournal(auth, id)
      await loadTables()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Delete failed')
    }
  }

  const handleResetPassword = async (id: number, username: string, newPassword: string) => {
    const auth = adminAuth()
    if (!auth.token && !auth.adminPassword) return
    if (
      !confirm(
        `Reset password for "${username}"?\n\nThey must use the new password on their next sign-in.`
      )
    ) {
      return
    }
    setResettingUserId(id)
    setError(null)
    setSuccess(null)
    try {
      const res = await api.adminResetPassword(auth, id, newPassword)
      setSuccess(res.message)
      await loadTables()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Password reset failed')
      throw err
    } finally {
      setResettingUserId(null)
    }
  }

  const handleToggleActive = async (id: number, username: string, currentlyActive: boolean) => {
    const auth = adminAuth()
    if (!auth.token && !auth.adminPassword) return
    const action = currentlyActive ? 'deactivate' : 'reactivate'
    if (
      !confirm(
        `${action.charAt(0).toUpperCase() + action.slice(1)} "${username}"?\n\n${
          currentlyActive
            ? 'They will be signed out and cannot log in until reactivated.'
            : 'They will be able to sign in again.'
        }`
      )
    ) {
      return
    }
    setTogglingUserId(id)
    setError(null)
    setSuccess(null)
    try {
      const res = await api.adminSetUserActive(auth, id, !currentlyActive)
      setSuccess(res.message)
      await loadTables()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update account')
    } finally {
      setTogglingUserId(null)
    }
  }

  const handleDeleteUser = async (id: number, username: string) => {
    const auth = adminAuth()
    if (!auth.token && !auth.adminPassword) return
    if (
      !confirm(
        `Permanently delete "${username}"?\n\nThis removes their account, journal posts, and check-ins. This cannot be undone.`
      )
    ) {
      return
    }
    setDeletingUserId(id)
    setError(null)
    setSuccess(null)
    try {
      await api.adminDeleteUser(auth, id)
      setSuccess(`Deleted user ${username}`)
      await loadTables()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Delete failed')
    } finally {
      setDeletingUserId(null)
    }
  }

  if (!hasAccess) {
    const loginForm = (
      <Card className={embedded ? '' : 'max-w-md w-full !bg-slate-800 !border-slate-600'}>
        <h1 className="font-serif text-2xl mb-1 text-slate-soft dark:text-ivory">Admin</h1>
        <p className="text-sm text-slate-muted mb-4">
          Sign in with an admin account, or use the legacy admin password.
        </p>
        {error && (
          <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2 mb-4">{error}</p>
        )}
        <form onSubmit={handleLegacyLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1.5">Legacy admin password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50"
            />
          </div>
          <button type="submit" className="btn-primary w-full">Enter dashboard</button>
        </form>
        <Link to="/login" className="block text-center text-sm text-slate-muted mt-4 hover:text-sage-deep">
          ← Sign in as admin user
        </Link>
      </Card>
    )

    if (embedded) return loginForm
    return (
      <div className="min-h-screen bg-ivory dark:bg-slate-900 flex items-center justify-center px-4">
        {loginForm}
      </div>
    )
  }

  const userRows = tables?.users?.rows ?? []
  const activeCount = userRows.filter((u) => isTruthy(u.is_active)).length
  const deactivatedCount = userRows.length - activeCount

  const content = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="heading-serif">Admin Dashboard</h2>
          <p className="text-sm text-slate-muted mt-1">
            User oversight — deactivate, delete, or reset passwords as needed.
          </p>
          <p className="text-xs text-slate-muted mt-1">
            {isAdminUser ? `Signed in as ${user?.username}` : 'Legacy admin access'}
          </p>
        </div>
        <button
          type="button"
          onClick={loadTables}
          disabled={loading}
          className="btn-secondary text-sm !py-2 !px-4"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2">{error}</p>
      )}
      {success && (
        <p className="text-sm text-sage-deep bg-sage-muted/30 rounded-lg px-3 py-2">{success}</p>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="text-center py-3">
            <p className="text-2xl font-serif">{stats.user_count}</p>
            <p className="text-xs text-slate-muted">Total users</p>
          </Card>
          <Card className="text-center py-3">
            <p className="text-2xl font-serif">{activeCount}</p>
            <p className="text-xs text-slate-muted">Active</p>
          </Card>
          <Card className="text-center py-3">
            <p className="text-2xl font-serif">{deactivatedCount}</p>
            <p className="text-xs text-slate-muted">Deactivated</p>
          </Card>
          <Card className="text-center py-3">
            <p className="text-2xl font-serif">{stats.journal_count}</p>
            <p className="text-xs text-slate-muted">Journal posts</p>
          </Card>
        </div>
      )}

      <Card>
        <h3 className="font-medium mb-1">Users</h3>
        <p className="text-sm text-slate-muted mb-4">
          Use <strong>Change password</strong> on any user to set a new login password. Deactivated users cannot sign in until reactivated.
        </p>
        <UserOversightTable
          users={userRows}
          currentUserId={user?.id}
          onDeactivate={handleToggleActive}
          onDelete={handleDeleteUser}
          onResetPassword={handleResetPassword}
          togglingId={togglingUserId}
          deletingId={deletingUserId}
          resettingId={resettingUserId}
        />
      </Card>

      {tables && (
        <DataExplorer
          tables={tables}
          onDeleteJournal={handleDeleteJournal}
          canModify={hasAccess}
        />
      )}
    </div>
  )

  if (embedded) return content

  return (
    <div className="min-h-screen bg-ivory dark:bg-slate-900 px-4 py-8">
      <div className="max-w-6xl mx-auto">{content}</div>
    </div>
  )
}

export function AdminPage() {
  const isAdminUser = useIsAdmin()
  const isAuthenticated = useAuthStore((s) => !!s.token && !!s.user)

  if (isAuthenticated && isAdminUser) {
    return (
      <Layout>
        <AdminDashboard embedded />
      </Layout>
    )
  }

  return <AdminDashboard />
}
