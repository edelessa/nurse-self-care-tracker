import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import {
  JOY_BANK_INTRO,
  JOY_MOMENT_EXAMPLES,
  JOY_AWE_IDEAS,
  JOY_MENTAL_HEALTH_NOTE,
} from '@/data/constants'
import { Card } from '@/components/Card'

function pickRandom<T>(items: T[]): T | null {
  if (items.length === 0) return null
  return items[Math.floor(Math.random() * items.length)]
}

export function JoyPage() {
  const joyMoments = useAppStore((s) => s.joyMoments)
  const addJoyMoment = useAppStore((s) => s.addJoyMoment)
  const removeJoyMoment = useAppStore((s) => s.removeJoyMoment)

  const [content, setContent] = useState('')
  const [rainyPick, setRainyPick] = useState<string | null>(null)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    addJoyMoment(content)
    setContent('')
  }

  const openRainyDay = () => {
    const moment = pickRandom(joyMoments)
    setRainyPick(moment?.content ?? null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif">Joy Bank</h2>
        <p className="text-slate-muted mt-2 leading-relaxed">{JOY_BANK_INTRO}</p>
      </div>

      <Card>
        <h3 className="font-medium mb-2">What collecting joy means</h3>
        <p className="text-sm text-slate-muted leading-relaxed mb-3">
          You are building a personal reserve of moments that felt warm, funny, tender, or quietly
          beautiful. They do not have to be big. Joy in nursing often arrives in flashes — a held
          hand, a cleared hallway, a meal you actually ate sitting down.
        </p>
        <p className="text-sm text-slate-muted leading-relaxed">
          Writing them down trains your mind to notice good alongside urgent. On a rainy day inside
          — exhaustion, grief, a brutal shift — you can open this bank and remember:{' '}
          <em>this was real too.</em>
        </p>
      </Card>

      <Card>
        <h3 className="font-medium mb-3">What a joy moment can look like</h3>
        <ul className="space-y-2">
          {JOY_MOMENT_EXAMPLES.map((example) => (
            <li key={example} className="flex gap-2 text-sm text-slate-muted leading-relaxed">
              <span className="text-sage-deep dark:text-sage shrink-0">✦</span>
              <span>{example}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h3 className="font-medium mb-3">Create awe and delight — on and off the unit</h3>
        <div className="space-y-4">
          {JOY_AWE_IDEAS.map(({ title, text }) => (
            <div key={title}>
              <p className="text-sm font-medium text-slate-soft dark:text-ivory">{title}</p>
              <p className="text-sm text-slate-muted leading-relaxed mt-1">{text}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="border-sage/20 bg-sage-muted/5 dark:bg-slate-800/50">
        <h3 className="font-medium mb-2">Why this is good for your mental health</h3>
        <p className="text-sm text-slate-muted leading-relaxed">{JOY_MENTAL_HEALTH_NOTE}</p>
      </Card>

      <Card className="border-sage/30 bg-sage-muted/10 dark:bg-sage-deep/10">
        <p className="font-medium mb-1">Rainy day lift</p>
        <p className="text-sm text-slate-muted mb-4 leading-relaxed">
          When the shift follows you home or the world feels gray, pull one saved moment — a small
          act of kindness you already gave yourself by noticing joy when you had the strength to.
        </p>
        <button
          type="button"
          onClick={openRainyDay}
          disabled={joyMoments.length === 0}
          className="btn-primary w-full disabled:opacity-50"
        >
          {joyMoments.length === 0 ? 'Save moments first' : 'Give me a joyful moment'}
        </button>
        <AnimatePresence mode="wait">
          {rainyPick && (
            <motion.div
              key={rainyPick}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-4 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-sage/20"
            >
              <p className="font-serif text-lg leading-relaxed text-slate-soft dark:text-ivory">
                {rainyPick}
              </p>
              <p className="text-xs text-slate-muted mt-3">
                You saved this for yourself. It&apos;s still true.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Card>
        <h3 className="font-medium mb-1">Add a moment</h3>
        <p className="text-sm text-slate-muted mb-4 leading-relaxed">
          One sentence is enough. Capture what made you smile, soften, or feel briefly alive — for
          the rainy days ahead.
        </p>
        <form onSubmit={handleSave} className="space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Today my patient smiled when I brought them coffee…"
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-rose-muted/50 bg-white/50 dark:bg-slate-700/50 resize-none focus:outline-none focus:ring-2 focus:ring-sage/40"
          />
          <button type="submit" disabled={!content.trim()} className="btn-primary w-full disabled:opacity-50">
            Save to joy bank
          </button>
        </form>
      </Card>

      <div>
        <h3 className="font-medium mb-3">
          Your collection {joyMoments.length > 0 && `(${joyMoments.length})`}
        </h3>
        {joyMoments.length === 0 ? (
          <p className="text-sm text-slate-muted leading-relaxed">
            Nothing here yet. Each small joy you save becomes a gift for a harder day — proof that
            delight and awe still find you, even in scrubs.
          </p>
        ) : (
          <ul className="space-y-3">
            {joyMoments.map((moment) => (
              <li key={moment.id}>
                <Card className="!p-4 flex gap-3 items-start justify-between">
                  <div className="min-w-0">
                    <p className="text-sm leading-relaxed">{moment.content}</p>
                    <p className="text-xs text-slate-muted mt-2">{moment.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeJoyMoment(moment.id)}
                    className="shrink-0 text-xs text-rose-deep hover:underline"
                  >
                    Remove
                  </button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
