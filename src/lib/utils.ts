import type { Accent, MuscleCategory, WorkoutCategory } from '../types'

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

export function uid(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${Date.now().toString(36)}${random}`
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value))
}

/** mm:ss for on-screen timers. */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatHours(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}m`
  const hours = Math.floor(minutes / 60)
  const rest = Math.round(minutes % 60)
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

export function isSameDay(a: Date, b: Date): boolean {
  return formatDateKey(a) === formatDateKey(b)
}

export function dayNameOf(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long' })
}

export function shortDayName(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

export const WEEK_ORDER: Array<
  'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
> = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Category → surface tint. Colour is a code here, never decoration. */
export const CATEGORY_STYLE: Record<
  WorkoutCategory,
  { bg: string; text: string; soft: string; dot: string; accent: Accent }
> = {
  'Lower Body': { bg: '#7C5CFF', text: '#FFFFFF', soft: 'rgba(124,92,255,0.16)', dot: '#7C5CFF', accent: 'violet' },
  'Upper Body': { bg: '#FF7CAB', text: '#24070F', soft: 'rgba(255,124,171,0.16)', dot: '#FF7CAB', accent: 'blush' },
  Core: { bg: '#B9A9FF', text: '#1A1140', soft: 'rgba(185,169,255,0.16)', dot: '#B9A9FF', accent: 'lav' },
  Cardio: { bg: '#6FC4F5', text: '#062033', soft: 'rgba(111,196,245,0.16)', dot: '#6FC4F5', accent: 'sky' },
  'Full Body': { bg: '#D8FF3E', text: '#141A00', soft: 'rgba(216,255,62,0.16)', dot: '#D8FF3E', accent: 'lime' },
  'Active Recovery': { bg: '#EDEDE7', text: '#12120F', soft: 'rgba(237,237,231,0.12)', dot: '#8E8E96', accent: 'lime' },
  'Rest Day': { bg: '#1B1B20', text: '#B9B9BF', soft: 'rgba(255,255,255,0.05)', dot: '#4A4A52', accent: 'lime' },
}

export const MUSCLE_CATEGORIES: MuscleCategory[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Glutes',
  'Abs',
  'Cardio',
  'Full Body',
]

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'Lower Body',
  'Upper Body',
  'Core',
  'Cardio',
  'Full Body',
  'Active Recovery',
]

export const PLAN_TABS: Array<'All Workouts' | WorkoutCategory> = [
  'All Workouts',
  'Lower Body',
  'Upper Body',
  'Core',
  'Cardio',
]

const KG_PER_LB = 0.45359237

/** Stored values are always metric; these helpers only change the display. */
export function displayWeight(kg: number, units: 'metric' | 'imperial'): number {
  const value = units === 'metric' ? kg : kg / KG_PER_LB
  return Math.round(value * 10) / 10
}

export function weightUnit(units: 'metric' | 'imperial'): string {
  return units === 'metric' ? 'kg' : 'lb'
}

export function displayHeight(cm: number, units: 'metric' | 'imperial'): number {
  return units === 'metric' ? Math.round(cm) : Math.round(cm / 2.54)
}

export function heightUnit(units: 'metric' | 'imperial'): string {
  return units === 'metric' ? 'cm' : 'in'
}
