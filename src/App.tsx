import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore, useIsAuthenticated, useIsAdmin } from '@/store/useAuthStore'
import { Layout } from '@/components/Layout'
import { TopNav } from '@/components/TopNav'
import { Onboarding } from '@/pages/Onboarding'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { AdminPage } from '@/pages/AdminPage'
import { HomePage } from '@/pages/HomePage'
import { CheckInPage } from '@/pages/CheckInPage'
import { BurnoutPage } from '@/pages/BurnoutPage'
import { SelfCarePage } from '@/pages/SelfCarePage'
import { JournalPage } from '@/pages/JournalPage'
import { SleepPage } from '@/pages/SleepPage'
import { HardDayPage } from '@/pages/HardDayPage'
import { JoyPage } from '@/pages/JoyPage'
import { SummaryPage } from '@/pages/SummaryPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { AboutPage } from '@/pages/AboutPage'

function GuestShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory dark:bg-slate-900 dark:text-ivory/90">
      {children}
    </div>
  )
}

function AppRoutes() {
  const isAuthenticated = useIsAuthenticated()
  const isAdmin = useIsAdmin()
  const onboardingComplete = useAppStore((s) => s.profile.onboardingComplete)
  const completeOnboarding = useAppStore((s) => s.completeOnboarding)
  const darkMode = useAppStore((s) => s.darkMode)
  const hydrate = useAuthStore((s) => s.hydrate)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Auto-skip onboarding for admin test user
  useEffect(() => {
    if (isAdmin && !onboardingComplete) {
      completeOnboarding({ name: user?.username, why: 'Supporting nurses who support everyone.' })
    }
  }, [isAdmin, onboardingComplete, completeOnboarding, user?.username])

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route
          path="/about"
          element={
            <GuestShell>
              <TopNav variant="guest" />
              <main className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
                <AboutPage />
              </main>
            </GuestShell>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<Navigate to="/about" replace />} />
      </Routes>
    )
  }

  if (!onboardingComplete && !isAdmin) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={isAdmin ? <Navigate to="/admin" replace /> : <HomePage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route path="/burnout" element={<BurnoutPage />} />
        <Route path="/self-care" element={<SelfCarePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/sleep" element={<SleepPage />} />
        <Route path="/hard-day" element={<HardDayPage />} />
        <Route path="/joy" element={<JoyPage />} />
        <Route path="/summary" element={<SummaryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/login" element={<Navigate to={isAdmin ? '/admin' : '/'} replace />} />
        <Route path="/register" element={<Navigate to={isAdmin ? '/admin' : '/'} replace />} />
        <Route path="*" element={<Navigate to={isAdmin ? '/admin' : '/'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<AppRoutes />} />
    </Routes>
  )
}
