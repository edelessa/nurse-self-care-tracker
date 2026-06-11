import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { HARD_DAY_MESSAGE, GROUNDING_STEPS } from '@/data/constants'
import { Card } from '@/components/Card'

export function HardDayPage() {
  const profile = useAppStore((s) => s.profile)
  const [activated, setActivated] = useState(false)
  const [step, setStep] = useState(0)
  const [vent, setVent] = useState('')

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Hard Day Mode</h2><p className="text-slate-muted mt-1">No toxic positivity. Just support.</p></div>
      {!activated ? (
        <motion.button onClick={() => { setActivated(true); setStep(0) }} className="w-full py-8 rounded-2xl bg-rose-muted/40 dark:bg-rose-deep/30 border-2 border-rose/50 text-lg font-serif font-semibold" whileTap={{ scale: 0.99 }}>Today was really hard.</motion.button>
      ) : (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="border-rose/30"><p className="font-serif text-lg leading-relaxed">{HARD_DAY_MESSAGE}</p></Card>
            {profile.why && <Card className="bg-sage-muted/20"><p className="text-xs uppercase tracking-wide text-sage-deep mb-2">Your why</p><p className="font-serif italic">{profile.why}</p></Card>}
            <Card>
              <p className="font-medium mb-3">3-minute grounding</p>
              <p className="text-lg mb-4">{GROUNDING_STEPS[step]}</p>
              <div className="flex gap-2">
                {step > 0 && <button onClick={() => setStep(step - 1)} className="btn-secondary flex-1">Back</button>}
                {step < GROUNDING_STEPS.length - 1 ? <button onClick={() => setStep(step + 1)} className="btn-primary flex-1">Next</button> : <button onClick={() => setActivated(false)} className="btn-primary flex-1">Done</button>}
              </div>
            </Card>
            <Card>
              <textarea value={vent} onChange={(e) => setVent(e.target.value)} placeholder="Let it out..." rows={4} className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 resize-none" />
              <button onClick={() => setVent('')} className="btn-secondary w-full mt-2">Release & clear</button>
            </Card>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}
