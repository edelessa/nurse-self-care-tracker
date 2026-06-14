import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/Card'
import { YourWhyCard } from '@/components/YourWhyCard'

const quickActions = [
  { path: '/check-in', label: 'Shift Check-In', desc: '60 seconds — how are you walking in?', icon: '🌅' },
  { path: '/self-care', label: 'Micro Self-Care', desc: '5, 15, or 30+ minutes', icon: '🌿' },
  { path: '/hard-day', label: 'Hard Day Mode', desc: 'When today was really hard', icon: '🆘', highlight: true },
]

export function HomePage() {
  const { profile, streak, checkIns } = useAppStore()
  const lastCheckIn = checkIns[0]

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <p className="text-slate-muted text-sm mb-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <h2 className="heading-serif">{profile.name ? `Welcome back, ${profile.name}` : 'Welcome back'}</h2>
        <p className="text-slate-muted mt-1">How are you, really?</p>
      </motion.div>

      <YourWhyCard />

      {streak > 0 && (
        <Card className="bg-sage-muted/20 border-sage/30">
          <p className="text-sm">You've checked in <strong>{streak} day{streak !== 1 ? 's' : ''}</strong> in a row. That's care for yourself.</p>
        </Card>
      )}
      {lastCheckIn && (
        <Card>
          <p className="text-xs text-slate-muted uppercase tracking-wide mb-1">Last check-in</p>
          <p className="font-medium capitalize">{lastCheckIn.feelingWord}</p>
          <p className="text-sm text-slate-muted">Energy: {lastCheckIn.energyLevel}/10</p>
        </Card>
      )}
      <div className="space-y-3">
        {quickActions.map(({ path, label, desc, icon, highlight }) => (
          <Link key={path} to={path}>
            <Card className={highlight ? 'border-rose/40 bg-rose-muted/10' : ''}>
              <div className="flex items-center gap-4">
                <span className="text-2xl">{icon}</span>
                <div><p className="font-medium">{label}</p><p className="text-sm text-slate-muted">{desc}</p></div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/burnout"><Card className="text-center py-4"><span className="text-2xl">💗</span><p className="text-sm font-medium mt-1">Burnout Pulse</p></Card></Link>
        <Link to="/journal"><Card className="text-center py-4"><span className="text-2xl">📓</span><p className="text-sm font-medium mt-1">Wins Log</p></Card></Link>
        <Link to="/sleep"><Card className="text-center py-4"><span className="text-2xl">😴</span><p className="text-sm font-medium mt-1">Sleep Tracker</p></Card></Link>
        <Link to="/summary"><Card className="text-center py-4"><span className="text-2xl">🏆</span><p className="text-sm font-medium mt-1">Monthly Summary</p></Card></Link>
      </div>
    </div>
  )
}
