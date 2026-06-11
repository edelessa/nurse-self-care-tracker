import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/components/Card'

export function SummaryPage() {
  const { checkIns, gratitudeEntries, sleepLogs, streak } = useAppStore()
  const moodData = checkIns.slice(0, 14).reverse().map((c) => ({ date: c.timestamp.slice(5, 10), energy: c.energyLevel }))

  const handleExport = async () => {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    doc.text('Your Month in Review', 20, 20)
    doc.text(`Check-ins: ${checkIns.length}`, 20, 35)
    doc.text(`Gratitude entries: ${gratitudeEntries.length}`, 20, 42)
    doc.text(`Current streak: ${streak} days`, 20, 56)
    doc.save('nurse-self-care-summary.pdf')
  }

  return (
    <div className="space-y-6">
      <div><h2 className="heading-serif">Monthly Reflection</h2><p className="text-slate-muted mt-1">Your month in moods, wins, and growth.</p></div>
      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center"><p className="text-2xl font-serif">{checkIns.length}</p><p className="text-xs text-slate-muted">Check-ins</p></Card>
        <Card className="text-center"><p className="text-2xl font-serif">{gratitudeEntries.length}</p><p className="text-xs text-slate-muted">Wins logged</p></Card>
        <Card className="text-center"><p className="text-2xl font-serif">{streak}</p><p className="text-xs text-slate-muted">Day streak</p></Card>
        <Card className="text-center"><p className="text-2xl font-serif">{sleepLogs.length}</p><p className="text-xs text-slate-muted">Sleep logs</p></Card>
      </div>
      {moodData.length > 0 && (
        <Card><div className="h-40"><ResponsiveContainer width="100%" height="100%"><BarChart data={moodData}><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis domain={[0, 10]} tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="energy" fill="#C9A9A6" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
      )}
      <button onClick={handleExport} className="btn-secondary w-full">Export summary (PDF)</button>
    </div>
  )
}
