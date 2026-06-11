import { useState } from 'react'
import { SELF_CARE_MENU } from '@/data/constants'
import { Card } from '@/components/Card'
import type { SelfCareDuration } from '@/types'

const durations: { key: SelfCareDuration; label: string }[] = [
  { key: '5', label: '5 min' },
  { key: '15', label: '15 min' },
  { key: '30+', label: '30+ min' },
]

export function SelfCarePage() {
  const [duration, setDuration] = useState<SelfCareDuration>('5')
  const items = SELF_CARE_MENU[duration]

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Micro Self-Care Menu</h2><p className="text-slate-muted mt-1">How much time do you have right now?</p></div>
      <div className="flex gap-2">
        {durations.map(({ key, label }) => (
          <button key={key} onClick={() => setDuration(key)} className={`flex-1 py-2.5 rounded-full text-sm font-medium ${duration === key ? 'bg-sage text-white' : 'bg-rose-muted/30 text-slate-soft dark:bg-slate-700'}`}>{label}</button>
        ))}
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.title}><h3 className="font-medium mb-1">{item.title}</h3><p className="text-sm text-slate-muted">{item.description}</p></Card>
        ))}
      </div>
    </div>
  )
}
