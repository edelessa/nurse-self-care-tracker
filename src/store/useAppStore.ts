import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AppState,
  BurnoutPulse,
  BurnoutWeather,
  CheckInType,
  GratitudeEntry,
  JoyMoment,
  ShiftCheckIn,
  SleepLog,
  UserProfile,
} from '@/types'

interface AppActions {
  completeOnboarding: (profile: Pick<UserProfile, 'name' | 'why'>) => void
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'why'>>) => void
  addCheckIn: (data: Omit<ShiftCheckIn, 'id' | 'timestamp'>) => void
  addBurnoutPulse: (answers: number[]) => void
  addGratitudeEntry: (entry: Omit<GratitudeEntry, 'id' | 'date'>) => void
  addJoyMoment: (content: string) => void
  removeJoyMoment: (id: string) => void
  addSleepLog: (log: Omit<SleepLog, 'id' | 'date'>) => void
  toggleDarkMode: () => void
}

const weatherFromScore = (avg: number): BurnoutWeather => {
  if (avg <= 2) return 'stormy'
  if (avg <= 3) return 'cloudy'
  if (avg <= 4) return 'partly-sunny'
  return 'clear'
}

const today = () => new Date().toISOString().split('T')[0]

const updateStreak = (lastDate: string | null): number => {
  const todayStr = today()
  if (!lastDate) return 1
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]
  if (lastDate === todayStr) return 0
  if (lastDate === yesterdayStr) return -1
  return 1
}

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      profile: {
        why: '',
        onboardingComplete: false,
        isPremium: false,
      },
      checkIns: [],
      burnoutPulses: [],
      gratitudeEntries: [],
      joyMoments: [],
      sleepLogs: [],
      streak: 0,
      lastCheckInDate: null,
      darkMode: false,

      completeOnboarding: (profile) =>
        set((state) => ({
          profile: { ...state.profile, ...profile, onboardingComplete: true },
        })),

      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      addCheckIn: (data) => {
        const checkIn: ShiftCheckIn = {
          ...data,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
        }
        const todayStr = today()
        const { lastCheckInDate, streak } = get()
        let newStreak = streak
        if (lastCheckInDate !== todayStr) {
          const signal = updateStreak(lastCheckInDate)
          if (signal === -1) newStreak = streak + 1
          else if (signal === 1) newStreak = 1
        }
        set((state) => ({
          checkIns: [checkIn, ...state.checkIns],
          lastCheckInDate: todayStr,
          streak: newStreak,
        }))
      },

      addBurnoutPulse: (answers) => {
        const avg = answers.reduce((a, b) => a + b, 0) / answers.length
        const pulse: BurnoutPulse = {
          id: crypto.randomUUID(),
          date: today(),
          answers,
          weather: weatherFromScore(avg),
        }
        set((state) => ({
          burnoutPulses: [pulse, ...state.burnoutPulses],
        }))
      },

      addGratitudeEntry: (entry) => {
        const full: GratitudeEntry = {
          ...entry,
          id: crypto.randomUUID(),
          date: today(),
        }
        set((state) => ({
          gratitudeEntries: [full, ...state.gratitudeEntries],
        }))
      },

      addJoyMoment: (content) => {
        const moment: JoyMoment = {
          id: crypto.randomUUID(),
          date: today(),
          content: content.trim(),
        }
        set((state) => ({
          joyMoments: [moment, ...state.joyMoments],
        }))
      },

      removeJoyMoment: (id) =>
        set((state) => ({
          joyMoments: state.joyMoments.filter((m) => m.id !== id),
        })),

      addSleepLog: (log) => {
        const full: SleepLog = {
          ...log,
          id: crypto.randomUUID(),
          date: today(),
        }
        set((state) => ({
          sleepLogs: [full, ...state.sleepLogs],
        }))
      },

      toggleDarkMode: () =>
        set((state) => ({ darkMode: !state.darkMode })),
    }),
    { name: 'nurse-self-care-storage' }
  )
)

export type { CheckInType }
