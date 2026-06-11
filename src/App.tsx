import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore, useIsAuthenticated } from '@/store/useAuthStore'
import { Layout } from '@/components/Layout'
import { Onboarding } from '@/pages/Onboarding'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { HomePage } from '@/pages/HomePage'
import { CheckInPage } from '@/pages/CheckInPage'
import { BurnoutPage } from '@/pages/BurnoutPage'
import { SelfCarePage } from '@/pages/SelfCarePage'
import { JournalPage } from '@/pages/JournalPage'
import { SleepPage } from '@/pages/SleepPage'
import { HardDayPage } from '@/pages/HardDayPage'
import { SummaryPage } from '@/pages/SummaryPage'

function AppRoutes() {
  const isAuthenticated = useIsAuthenticated()
  const onboardingComplete = useAppStore((s) => s.profile.onboardingComplete)
  const darkMode = useAppStore((s) => s.darkMode)
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (!onboardingComplete) {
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
        <Route path="/" element={<HomePage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route path="/burnout" element={<BurnoutPage />} />
        <Route path="/self-care" element={<SelfCarePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/sleep" element={<SleepPage />} />
        <Route path="/hard-day" element={<HardDayPage />} />
        <Route path="/summary" element={<SummaryPage />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return <AppRoutes />
}
