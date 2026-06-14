export interface NavItem {
  path: string
  label: string
  short: string
  icon: string
}

export const dashboardNavItems: NavItem[] = [
  { path: '/', label: 'Home', short: 'Home', icon: '🏠' },
  { path: '/check-in', label: 'Check-In', short: 'Check', icon: '🌅' },
  { path: '/burnout', label: 'Pulse', short: 'Pulse', icon: '💗' },
  { path: '/self-care', label: 'Care', short: 'Care', icon: '🌿' },
  { path: '/journal', label: 'Journal', short: 'Journal', icon: '📓' },
  { path: '/sleep', label: 'Sleep', short: 'Sleep', icon: '😴' },
  { path: '/hard-day', label: 'Hard Day', short: 'Hard', icon: '🆘' },
  { path: '/joy', label: 'Joy Bank', short: 'Joy', icon: '☀️' },
  { path: '/summary', label: 'Summary', short: 'Sum', icon: '🏆' },
  { path: '/settings', label: 'Account', short: 'You', icon: '👤' },
]

export function getAppNavItems(isAdmin: boolean): NavItem[] {
  if (!isAdmin) return dashboardNavItems
  return [
    { path: '/admin', label: 'Dashboard', short: 'Dash', icon: '🏠' },
    ...dashboardNavItems.slice(1),
  ]
}

export const guestNavItems = [
  { path: '/about', label: 'About' },
  { path: '/login', label: 'Sign In' },
  { path: '/register', label: 'Register' },
] as const
