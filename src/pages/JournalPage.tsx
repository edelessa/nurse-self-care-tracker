import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { GRATITUDE_CATEGORIES } from '@/data/constants'
import { Card } from '@/components/Card'
import type { GratitudeEntry } from '@/types'

export function JournalPage() {
  const { gratitudeEntries, addGratitudeEntry } = useAppStore()
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<GratitudeEntry['category']>('personal')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    addGratitudeEntry({ category, content: content.trim() })
    setContent('')
  }

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Gratitude & Wins Log</h2><p className="text-slate-muted mt-1">Your personal archive of meaning.</p></div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <select value={category} onChange={(e) => setCategory(e.target.value as GratitudeEntry['category'])} className="w-full px-4 py-2 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50">
            {GRATITUDE_CATEGORIES.map(({ value, label }) => (<option key={value} value={value}>{label}</option>))}
          </select>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="What mattered today?" rows={3} required className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 resize-none focus:outline-none focus:ring-2 focus:ring-sage/40" />
          <button type="submit" className="btn-primary w-full">Add to log</button>
        </form>
      </Card>
      {gratitudeEntries.length === 0 ? (
        <p className="text-center text-slate-muted text-sm py-8">No entries yet. Even small wins count.</p>
      ) : (
        <div className="space-y-3">
          {gratitudeEntries.map((entry) => (
            <Card key={entry.id}>
              <p className="text-xs text-sage-deep dark:text-sage uppercase tracking-wide mb-1">{GRATITUDE_CATEGORIES.find((c) => c.value === entry.category)?.label}</p>
              <p className="text-sm">{entry.content}</p>
              <p className="text-xs text-slate-muted mt-2">{entry.date}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
