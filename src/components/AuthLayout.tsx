import { motion } from 'framer-motion'
import { TopNav } from '@/components/TopNav'
import { useAppStore } from '@/store/useAppStore'

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const darkMode = useAppStore((s) => s.darkMode)

  return (
    <div className={darkMode ? 'dark min-h-screen bg-slate-900' : 'min-h-screen bg-ivory'}>
      <TopNav variant="guest" />
      <main className="flex items-center justify-center px-4 py-8 min-h-[calc(100vh-120px)]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}

interface AuthShellProps {
  title: string
  subtitle: string
  children: React.ReactNode
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <>
      <div className="text-center mb-6">
        <p className="font-serif text-2xl font-semibold text-slate-soft dark:text-ivory">{title}</p>
        <p className="text-slate-muted text-sm mt-1">{subtitle}</p>
      </div>
      {children}
    </>
  )
}
