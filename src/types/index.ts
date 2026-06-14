export type ShiftType = 'day' | 'evening' | 'night'

export type CheckInType = 'start' | 'end'

export interface ShiftCheckIn {
  id: string
  timestamp: string
  type: CheckInType
  energyLevel: number
  feelingWord: string
  carryingFromLastShift?: string
}

export type BurnoutWeather = 'stormy' | 'cloudy' | 'partly-sunny' | 'clear'

export interface BurnoutPulse {
  id: string
  date: string
  answers: number[]
  weather: BurnoutWeather
}

export type SelfCareDuration = '5' | '15' | '30+'

export interface GratitudeEntry {
  id: string
  date: string
  category: 'patient' | 'colleague' | 'personal' | 'human-moment'
  content: string
}

/** A small bright moment saved for hard days */
export interface JoyMoment {
  id: string
  date: string
  content: string
}

export interface SleepLog {
  id: string
  date: string
  hours: number
  shiftType: ShiftType
  recoveryScore: number
}

export interface UserProfile {
  name?: string
  why: string
  onboardingComplete: boolean
  isPremium: boolean
}

export interface AppState {
  profile: UserProfile
  checkIns: ShiftCheckIn[]
  burnoutPulses: BurnoutPulse[]
  gratitudeEntries: GratitudeEntry[]
  joyMoments: JoyMoment[]
  sleepLogs: SleepLog[]
  streak: number
  lastCheckInDate: string | null
  darkMode: boolean
}
