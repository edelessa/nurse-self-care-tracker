import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/Card'

interface YourWhyCardProps {
  className?: string
}

export function YourWhyCard({ className = '' }: YourWhyCardProps) {
  const { profile, updateProfile } = useAppStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile.why)

  const startEdit = () => {
    setDraft(profile.why)
    setEditing(true)
  }

  const save = () => {
    if (!draft.trim()) return
    updateProfile({ why: draft.trim() })
    setEditing(false)
  }

  const cancel = () => {
    setDraft(profile.why)
    setEditing(false)
  }

  return (
    <Card className={`bg-sage-muted/20 border-sage/30 ${className}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-xs uppercase tracking-wide text-sage-deep dark:text-sage font-medium">
          Your why
        </p>
        {!editing && (
          <button
            onClick={startEdit}
            className="text-xs text-sage-deep dark:text-sage hover:underline shrink-0"
          >
            {profile.why ? 'Edit' : 'Add'}
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Why do you do this work?"
            rows={3}
            autoFocus
            className="w-full px-4 py-3 rounded-xl border border-sage/30 bg-white/50 dark:bg-slate-700/50 resize-none focus:outline-none focus:ring-2 focus:ring-sage/40 text-sm"
          />
          <div className="flex gap-2">
            <button onClick={save} disabled={!draft.trim()} className="btn-primary flex-1 text-sm !py-2 disabled:opacity-50">
              Save
            </button>
            <button onClick={cancel} className="btn-secondary flex-1 text-sm !py-2">
              Cancel
            </button>
          </div>
        </div>
      ) : profile.why ? (
        <p className="font-serif italic text-slate-soft dark:text-ivory leading-relaxed">
          {profile.why}
        </p>
      ) : (
        <button
          onClick={startEdit}
          className="text-sm text-slate-muted hover:text-sage-deep dark:hover:text-sage text-left"
        >
          Tap to add your why — we'll remind you on hard days.
        </button>
      )}
    </Card>
  )
}
