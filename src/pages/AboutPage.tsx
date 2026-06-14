import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useIsAuthenticated } from '@/store/useAuthStore'
import {
  APP_NAME,
  ABOUT_QUOTE,
  ABOUT_SUBLINE,
  ABOUT_FOR_NURSES,
  ABOUT_NURSE_BENEFITS,
  ABOUT_DEPARTMENT_BENEFITS,
  ABOUT_CLOSER,
} from '@/data/constants'
import { Card } from '@/components/Card'

const floaters = ['🌿', '☁️', '✨', '🌙', '💗']

export function AboutPage() {
  const isAuthenticated = useIsAuthenticated()

  return (
    <div className="space-y-8 pb-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-rose-muted/40 dark:border-slate-600 bg-gradient-to-br from-rose-muted/40 via-ivory to-sage-muted/50 dark:from-slate-800 dark:via-slate-900 dark:to-sage-deep/20 px-5 py-8 sm:px-8 sm:py-10 text-center"
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          {floaters.map((icon, i) => (
            <motion.span
              key={icon}
              className="absolute text-lg sm:text-xl opacity-40 dark:opacity-30"
              style={{
                left: `${8 + i * 18}%`,
                top: `${12 + (i % 3) * 22}%`,
              }}
              animate={{ y: [0, -6, 0], rotate: [0, 6, -6, 0] }}
              transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {icon}
            </motion.span>
          ))}
        </div>

        <p className="text-xs uppercase tracking-[0.2em] text-sage-deep dark:text-sage font-medium mb-4">
          About {APP_NAME}
        </p>

        <blockquote className="relative z-10 max-w-2xl mx-auto text-center">
          <p className="hero-quote">{ABOUT_QUOTE}</p>
        </blockquote>

        <div className="relative z-10 mt-5 space-y-1">
          <p className="font-serif text-lg sm:text-xl text-slate-soft dark:text-ivory">
            You carry everyone.
          </p>
          <p className="font-serif text-lg sm:text-xl text-rose-deep dark:text-rose italic">
            This is for you.
          </p>
          <p className="mt-3 text-sm sm:text-base text-slate-muted max-w-lg mx-auto leading-relaxed">
            {ABOUT_SUBLINE}
          </p>
        </div>
      </motion.section>

      <Card className="!p-5 sm:!p-6 border-sage/20 bg-white/60 dark:bg-slate-800/60">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">🫖</span>
          <h3 className="font-serif text-xl font-semibold text-slate-soft dark:text-ivory">
            What&apos;s in the tin
          </h3>
        </div>
        <p className="text-sm text-slate-muted leading-relaxed mb-4">
          A pocket-sized sanctuary for nurses — check-ins, burnout weather, micro self-care, joy
          banks, sleep logs, and hard-day mode (zero toxic positivity, we promise). Built for
          twelve-hour marathons and five-minute breaks that actually count.
        </p>
        <ul className="space-y-2.5">
          {ABOUT_FOR_NURSES.map((item) => (
            <li key={item} className="flex gap-3 text-sm text-slate-muted leading-relaxed">
              <span className="text-sage-deep dark:text-sage shrink-0 text-base">✦</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div>
        <h3 className="font-serif text-xl font-semibold mb-1 flex items-center gap-2">
          <span>🌸</span> Why your future self will thank you
        </h3>
        <p className="text-sm text-slate-muted mb-4">Little habits. Looser shoulders. Fewer Sunday scaries.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {ABOUT_NURSE_BENEFITS.map(({ title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="!p-4 h-full hover:shadow-md transition-shadow">
                <p className="font-medium text-slate-soft dark:text-ivory">{title}</p>
                <p className="text-sm text-slate-muted mt-1 leading-relaxed">{text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-serif text-xl font-semibold mb-1 flex items-center gap-2">
          <span>🏥</span> Why your unit should know about this
        </h3>
        <p className="text-sm text-slate-muted mb-4 leading-relaxed">
          Tell your charge nurse. Pin it in the break room. Better than another poster that says
          &ldquo;hydrate&rdquo; while the ice machine is broken.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {ABOUT_DEPARTMENT_BENEFITS.map(({ title, text }) => (
            <Card key={title} className="!p-4 border-sage/25 bg-sage-muted/10 dark:bg-sage-deep/10 h-full">
              <p className="font-medium text-slate-soft dark:text-ivory">{title}</p>
              <p className="text-sm text-slate-muted mt-1 leading-relaxed">{text}</p>
            </Card>
          ))}
        </div>
      </div>

      <Card className="border-rose-muted/50 bg-gradient-to-r from-rose-muted/20 to-sage-muted/20 dark:from-slate-800 dark:to-slate-800/80 !p-6">
        <p className="font-serif text-lg sm:text-xl leading-relaxed text-slate-soft dark:text-ivory">
          {ABOUT_CLOSER}
        </p>
      </Card>

      {!isAuthenticated && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <Card className="text-center !py-8 !px-6 border-sage/30 bg-sage-muted/15 dark:bg-sage-deep/15">
            <p className="text-3xl mb-2">🌙</p>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-slate-soft dark:text-ivory mb-2">
              Clock out. Check in with you.
            </p>
            <p className="text-sm text-slate-muted mb-6 max-w-md mx-auto leading-relaxed">
              Free account · two minutes to register · first check-in takes about a minute. The shift
              was loud. What comes after can be gentle.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
              <Link to="/register" className="btn-primary text-center shadow-md">
                Create your free account
              </Link>
              <Link to="/login" className="btn-secondary text-center">
                I already have one
              </Link>
            </div>
            <p className="text-xs text-slate-muted mt-4">
              No credit card · no spam · built for nurses, not shareholders
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
