import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/Card'
import type { ShiftType } from '@/types'

export function SleepPage() {
  const { sleepLogs, addSleepLog } = useAppStore()
  const [hours, setHours] = useState(7)
  const [shiftType, setShiftType] = useState<ShiftType>('day')
  const [recovery, setRecovery] = useState(5)

  const chartData = [...sleepLogs].slice(0, 7).reverse().map((log) => ({ date: log.date.slice(5), hours: log.hours }))

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Sleep & Recovery</h2><p className="text-slate-muted mt-1">Rotating shifts are brutal. Track what you can.</p></div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); addSleepLog({ hours, shiftType, recoveryScore: recovery }) }} className="space-y-4">
          <div><label className="block text-sm font-medium mb-2">Hours slept</label><input type="range" min={0} max={12} step={0.5} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-sage" /><p className="text-center text-sm">{hours} hours</p></div>
          <div className="flex gap-2">{(['day', 'evening', 'night'] as const).map((t) => (<button key={t} type="button" onClick={() => setShiftType(t)} className={`flex-1 py-2 rounded-full text-sm capitalize ${shiftType === t ? 'bg-sage text-white' : 'bg-rose-muted/30 dark:bg-slate-700'}`}>{t}</button>))}</div>
          <div><label className="block text-sm font-medium mb-2">Recovery score (1–10)</label><input type="range" min={1} max={10} value={recovery} onChange={(e) => setRecovery(Number(e.target.value))} className="w-full accent-sage" /><p className="text-center text-sm">{recovery}/10</p></div>
          <button type="submit" className="btn-primary w-full">Log sleep</button>
        </form>
      </Card>
      {chartData.length > 0 && (
        <Card><p className="text-sm font-medium mb-4">Recent sleep trend</p><div className="h-48"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis domain={[0, 12]} tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="hours" stroke="#8FA68E" strokeWidth={2} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div></Card>
      )}
    </div>
  )
}
