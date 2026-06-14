import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { api, ApiError, type JournalEntry } from '@/lib/api'
import { GRATITUDE_CATEGORIES } from '@/data/constants'
import { Card } from '@/components/Card'

export function JournalPage() {
  const token = useAuthStore((s) => s.token)
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<JournalEntry['category']>('personal')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [editCategory, setEditCategory] = useState<JournalEntry['category']>('personal')
  const [saving, setSaving] = useState(false)

  const loadEntries = async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const { entries: data } = await api.getJournal(token)
      setEntries(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load entries')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEntries()
  }, [token])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !content.trim()) return
    setSaving(true)
    setError(null)
    try {
      const { entry } = await api.createJournal(token, { category, content: content.trim() })
      setEntries((prev) => [entry, ...prev])
      setContent('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save entry')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id)
    setEditContent(entry.content)
    setEditCategory(entry.category)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditContent('')
  }

  const handleUpdate = async (id: number) => {
    if (!token || !editContent.trim()) return
    setSaving(true)
    setError(null)
    try {
      const { entry } = await api.updateJournal(token, id, {
        category: editCategory,
        content: editContent.trim(),
      })
      setEntries((prev) => prev.map((e) => (e.id === id ? entry : e)))
      cancelEdit()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update entry')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('Delete this entry?')) return
    setError(null)
    try {
      await api.deleteJournal(token, id)
      setEntries((prev) => prev.filter((e) => e.id !== id))
      if (editingId === id) cancelEdit()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete entry')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif">Gratitude & Wins Log</h2>
        <p className="text-slate-muted mt-1">Saved to PostgreSQL — create, edit, or delete anytime.</p>
      </div>

      {error && (
        <p className="text-sm text-rose-deep bg-rose-muted/30 rounded-lg px-3 py-2">{error}</p>
      )}

      <Card>
        <form onSubmit={handleCreate} className="space-y-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as JournalEntry['category'])}
            className="w-full px-4 py-2 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50"
          >
            {GRATITUDE_CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What mattered today?"
            rows={3}
            required
            className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 resize-none focus:outline-none focus:ring-2 focus:ring-sage/40"
          />
          <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">
            {saving ? 'Saving…' : 'Post to log'}
          </button>
        </form>
      </Card>

      {loading ? (
        <p className="text-center text-slate-muted text-sm py-8">Loading entries…</p>
      ) : entries.length === 0 ? (
        <p className="text-center text-slate-muted text-sm py-8">No entries yet. Even small wins count.</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Card key={entry.id}>
              {editingId === entry.id ? (
                <div className="space-y-3">
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as JournalEntry['category'])}
                    className="w-full px-4 py-2 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50"
                  >
                    {GRATITUDE_CATEGORIES.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 resize-none"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => handleUpdate(entry.id)} disabled={saving} className="btn-primary flex-1">
                      Save
                    </button>
                    <button onClick={cancelEdit} className="btn-secondary flex-1">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-sage-deep dark:text-sage uppercase tracking-wide mb-1">
                    {GRATITUDE_CATEGORIES.find((c) => c.value === entry.category)?.label}
                  </p>
                  <p className="text-sm">{entry.content}</p>
                  <p className="text-xs text-slate-muted mt-2">
                    {entry.date} · DB id #{entry.id}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => startEdit(entry)} className="text-xs text-sage-deep hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(entry.id)} className="text-xs text-rose-deep hover:underline">
                      Delete
                    </button>
                  </div>
                </>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
