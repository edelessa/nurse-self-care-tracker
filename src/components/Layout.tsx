import { TopNav } from '@/components/TopNav'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory dark:bg-slate-900 dark:text-ivory/90">
      <TopNav variant="authenticated" />
      <main className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">{children}</main>
    </div>
  )
}
