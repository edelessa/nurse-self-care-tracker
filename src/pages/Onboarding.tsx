import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { APP_NAME, APP_TAGLINE } from '@/data/constants'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'
import { TopNav } from '@/components/TopNav'
import { Card } from '@/components/Card'

export function Onboarding() {
  const authUser = useAuthStore((s) => s.user)
  const darkMode = useAppStore((s) => s.darkMode)
  const [name, setName] = useState(authUser?.username ?? '')
  const [why, setWhy] = useState('')
  const completeOnboarding = useAppStore((s) => s.completeOnboarding)
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!why.trim()) return
    completeOnboarding({ name: name.trim() || undefined, why: why.trim() })
    navigate('/')
  }

  return (
    <div className={darkMode ? 'dark min-h-screen bg-slate-900' : 'min-h-screen bg-ivory'}>
      <TopNav variant="authenticated" />
      <div className="flex items-center justify-center px-4 py-8 min-h-[calc(100vh-120px)]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🌿</div>
          <h1 className="font-serif text-3xl font-semibold text-slate-soft dark:text-ivory mb-2">{APP_NAME}</h1>
          <p className="font-serif text-xl text-rose-deep dark:text-rose italic mb-1">{APP_TAGLINE}</p>
          <p className="text-sm text-slate-muted">Your space after the unit.</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">What should we call you? <span className="text-slate-muted">(optional)</span></label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Why do you do this work?</label>
              <textarea value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Your why — we'll remind you on hard days" rows={3} required className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sage/40 resize-none" />
            </div>
            <p className="text-xs text-slate-muted">Signed in as {authUser?.email}. Wellness logs stay on this device for now.</p>
            <button type="submit" className="btn-primary w-full">Begin gently</button>
          </form>
        </Card>
      </motion.div>
      </div>
    </div>
  )
}
