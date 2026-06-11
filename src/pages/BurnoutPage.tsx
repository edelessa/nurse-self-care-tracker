import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { BURNOUT_QUESTIONS } from '@/data/constants'
import { Card } from '@/components/Card'
import type { BurnoutWeather } from '@/types'

const weatherDisplay: Record<BurnoutWeather, { emoji: string; label: string; color: string }> = {
  stormy: { emoji: '⛈️', label: 'Stormy', color: 'text-slate-600' },
  cloudy: { emoji: '☁️', label: 'Cloudy', color: 'text-slate-muted' },
  'partly-sunny': { emoji: '⛅', label: 'Partly sunny', color: 'text-sage' },
  clear: { emoji: '☀️', label: 'Clear', color: 'text-amber-500' },
}

export function BurnoutPage() {
  const addBurnoutPulse = useAppStore((s) => s.addBurnoutPulse)
  const latest = useAppStore((s) => s.burnoutPulses[0])
  const [answers, setAnswers] = useState<number[]>(Array(5).fill(3))
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    addBurnoutPulse(answers)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Daily Burnout Pulse</h2><p className="text-slate-muted mt-1">Five gentle questions. No scores — just weather.</p></div>
      {latest && (
        <Card className="text-center">
          <p className="text-xs text-slate-muted uppercase tracking-wide mb-2">Today's landscape</p>
          <span className="text-4xl">{weatherDisplay[latest.weather].emoji}</span>
          <p className={`font-serif text-xl mt-2 ${weatherDisplay[latest.weather].color}`}>{weatherDisplay[latest.weather].label}</p>
        </Card>
      )}
      <Card>
        <div className="space-y-6">
          {BURNOUT_QUESTIONS.map((q, i) => (
            <div key={i}>
              <p className="text-sm mb-2">{q}</p>
              <input type="range" min={1} max={5} value={answers[i]} onChange={(e) => { const next = [...answers]; next[i] = Number(e.target.value); setAnswers(next) }} className="w-full accent-sage" />
            </div>
          ))}
          <motion.button onClick={handleSubmit} className="btn-primary w-full" whileTap={{ scale: 0.98 }}>{submitted ? '✓ Recorded' : 'See my weather'}</motion.button>
        </div>
      </Card>
    </div>
  )
}
