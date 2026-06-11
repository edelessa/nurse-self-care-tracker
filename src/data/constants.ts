export const SELF_CARE_MENU = {
  '5': [
    { title: 'Breathing exercise', description: '4-7-8 breath — inhale 4, hold 7, exhale 8. Three rounds.' },
    { title: 'Gratitude prompt', description: 'Name one thing that went right today, however small.' },
    { title: 'Stretch guide', description: 'Neck rolls, shoulder shrugs, wrist circles — 30 seconds each.' },
  ],
  '15': [
    { title: 'Guided journaling', description: 'What do you need to leave at the door before you go home?' },
    { title: 'Body scan', description: 'Start at your feet. Notice tension. Breathe into each area.' },
    { title: 'Snack reminder', description: 'When did you last eat? Your body ran a marathon today.' },
  ],
  '30+': [
    { title: 'Longer reflection', description: 'Write about a moment that mattered this week.' },
    { title: 'Sleep prep routine', description: 'Dim lights, cool room, no screens — wind down ritual.' },
    { title: 'Nature walk', description: 'Silver Lake Park or Quarry Hill — Rochester trails await.' },
  ],
} as const

export const BURNOUT_QUESTIONS = [
  'I feel emotionally drained after work.',
  'I feel like I have nothing left to give.',
  'I feel frustrated by my work.',
  'I feel I am working too hard.',
  'I feel energized by the meaningful parts of my work.',
] as const

export const GROUNDING_STEPS = [
  'Name 5 things you can see around you.',
  'Name 4 things you can touch.',
  'Name 3 things you can hear.',
  'Name 2 things you can smell.',
  'Name 1 thing you can taste.',
] as const

export const HARD_DAY_MESSAGE =
  "Today was heavy. That doesn't mean you failed — it means you're human, doing work that matters in a world that asks too much. You don't have to carry this alone, and you don't have to fix it tonight."

export const GRATITUDE_CATEGORIES = [
  { value: 'patient', label: 'Patient moment' },
  { value: 'colleague', label: 'Colleague shoutout' },
  { value: 'personal', label: 'Personal win' },
  { value: 'human-moment', label: 'Human moment' },
] as const
