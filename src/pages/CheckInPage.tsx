import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore, type CheckInType } from '@/store/useAppStore'
import { Card } from '@/components/Card'

export function CheckInPage() {
  const addCheckIn = useAppStore((s) => s.addCheckIn)
  const [type, setType] = useState<CheckInType>('start')
  const [energy, setEnergy] = useState(5)
  const [word, setWord] = useState('')
  const [carrying, setCarrying] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!word.trim()) return
    addCheckIn({ type, energyLevel: energy, feelingWord: word.trim(), carryingFromLastShift: carrying.trim() || undefined })
    setSaved(true)
    setTimeout(() => { setSaved(false); setWord(''); setCarrying(''); setEnergy(5) }, 2000)
  }

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Shift Check-In</h2><p className="text-slate-muted mt-1">About 60 seconds. No judgment.</p></div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex gap-2">
            {(['start', 'end'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-2 rounded-full text-sm font-medium ${type === t ? 'bg-sage text-white' : 'bg-rose-muted/30 text-slate-soft dark:bg-slate-700'}`}>
                {t === 'start' ? 'Starting shift' : 'Ending shift'}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium mb-3">How are you walking in?</label>
            <div className="flex justify-between text-xs text-slate-muted mb-2"><span>Drained</span><span>Energized</span></div>
            <input type="range" min={1} max={10} value={energy} onChange={(e) => setEnergy(Number(e.target.value))} className="w-full accent-sage" />
            <p className="text-center text-sm mt-1 text-sage-deep">{energy}/10</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">One word for how you feel</label>
            <input type="text" value={word} onChange={(e) => setWord(e.target.value)} placeholder="e.g. tired, hopeful, numb..." required className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Carrying from last shift? <span className="text-slate-muted">(optional)</span></label>
            <textarea value={carrying} onChange={(e) => setCarrying(e.target.value)} placeholder="What's still with you?" rows={2} className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none" />
          </div>
          <motion.button type="submit" className="btn-primary w-full" whileTap={{ scale: 0.98 }}>{saved ? '✓ Saved' : 'Save check-in'}</motion.button>
        </form>
      </Card>
    </div>
  )
}
