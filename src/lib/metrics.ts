import type {
  Database,
  DayName,
  WorkoutCategory,
  WorkoutPlan,
  WorkoutSession,
} from '../types'
import { addDays, clamp, dayNameOf, formatDateKey, startOfDay } from './utils'

/** MET values per training style, used for honest calorie estimates. */
const MET_BY_CATEGORY: Record<WorkoutCategory, number> = {
  'Lower Body': 6.0,
  'Upper Body': 5.0,
  Core: 4.0,
  Cardio: 9.5,
  'Full Body': 7.5,
  'Active Recovery': 2.8,
  'Rest Day': 1.2,
}

/**
 * Calories = MET × 3.5 × bodyweight(kg) / 200 × minutes.
 * Same formula used live by the workout engine, so the dashboard, session
 * summary and analytics always agree.
 */
export function caloriesFor(
  category: WorkoutCategory,
  minutes: number,
  weightKg: number,
  intensity: 'light' | 'moderate' | 'hard' = 'moderate',
): number {
  const factor = intensity === 'hard' ? 1.15 : intensity === 'light' ? 0.85 : 1
  const met = MET_BY_CATEGORY[category] * factor
  return Math.round((met * 3.5 * weightKg) / 200 * minutes)
}

export function minutesBetween(startIso: string, endIso: string): number {
  const diff = new Date(endIso).getTime() - new Date(startIso).getTime()
  return Math.max(0, Math.round(diff / 60000))
}

export function todayPlan(plans: WorkoutPlan[], date = new Date()): WorkoutPlan | undefined {
  const day = dayNameOf(date) as DayName
  const todays = plans.filter((plan) => plan.scheduled_day === day)
  return (
    todays.find((plan) => plan.category !== 'Rest Day') ??
    todays[0] ??
    plans.find((plan) => plan.category !== 'Rest Day')
  )
}

export interface TodaySnapshot {
  plan?: WorkoutPlan
  isRestDay: boolean
  minutes: number
  calories: number
  percent: number
  sessions: WorkoutSession[]
  exercisesDone: number
  totalExercises: number
  streak: number
}

export function getTodaySnapshot(db: Database, date = new Date()): TodaySnapshot {
  const plan = todayPlan(db.workout_plans, date)
  const key = formatDateKey(date)
  const sessions = db.workout_sessions.filter(
    (session) => formatDateKey(new Date(session.start_time)) === key,
  )
  // Partial sessions still count toward today's moving time.
  const completed = sessions.reduce((sum, session) => sum + session.duration_minutes, 0)

  const totalExercises = plan?.exercise_ids.length ?? 0
  const exercisesDone = sessions.reduce((sum, session) => sum + session.exercises_completed, 0)

  const livePercent = plan
    ? Math.min(100, Math.round((completed / Math.max(plan.duration, 1)) * 100))
    : 0
  const sessionPercent = sessions.length
    ? Math.max(...sessions.map((session) => (session.completion_status === 'completed' ? 100 : Math.round((session.exercises_completed / Math.max(session.total_exercises, 1)) * 100))))
    : 0

  return {
    plan,
    isRestDay: plan?.category === 'Rest Day',
    minutes: completed,
    calories: sessions.reduce((sum, session) => sum + session.calories_burned, 0),
    percent: clamp(Math.max(livePercent, sessionPercent)),
    sessions,
    exercisesDone: Math.min(exercisesDone, totalExercises || exercisesDone),
    totalExercises,
    streak: currentStreak(db.workout_sessions, date),
  }
}

/** Consecutive days with at least one session, ending today or yesterday. */
export function currentStreak(sessions: WorkoutSession[], date = new Date()): number {
  const days = new Set(
    sessions.map((session) => formatDateKey(new Date(session.start_time))),
  )
  let streak = 0
  let cursor = startOfDay(date)
  if (!days.has(formatDateKey(cursor))) {
    cursor = addDays(cursor, -1)
    if (!days.has(formatDateKey(cursor))) return 0
  }
  while (days.has(formatDateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export interface DayBar {
  key: string
  label: string
  minutes: number
  calories: number
  sessions: number
}

export function dailySeries(sessions: WorkoutSession[], days: number, end = new Date()): DayBar[] {
  const bars: DayBar[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(startOfDay(end), -offset)
    const key = formatDateKey(date)
    const daySessions = sessions.filter(
      (session) => formatDateKey(new Date(session.start_time)) === key,
    )
    bars.push({
      key,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      minutes: daySessions.reduce((sum, session) => sum + session.duration_minutes, 0),
      calories: daySessions.reduce((sum, session) => sum + session.calories_burned, 0),
      sessions: daySessions.length,
    })
  }
  return bars
}

export function monthlySeries(
  sessions: WorkoutSession[],
  months = 6,
  end = new Date(),
): Array<{ key: string; label: string; minutes: number; calories: number; sessions: number }> {
  const rows: Array<{ key: string; label: string; minutes: number; calories: number; sessions: number }> = []
  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(end.getFullYear(), end.getMonth() - offset, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const monthSessions = sessions.filter((session) => {
      const started = new Date(session.start_time)
      return (
        started.getFullYear() === date.getFullYear() && started.getMonth() === date.getMonth()
      )
    })
    rows.push({
      key,
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      minutes: monthSessions.reduce((sum, session) => sum + session.duration_minutes, 0),
      calories: monthSessions.reduce((sum, session) => sum + session.calories_burned, 0),
      sessions: monthSessions.length,
    })
  }
  return rows
}

export interface Totals {
  workouts: number
  minutes: number
  calories: number
  sets: number
  avgMinutes: number
  categoryMix: Array<{ category: WorkoutCategory; count: number }>
}

export function totalsFor(sessions: WorkoutSession[], since?: Date): Totals {
  const scoped = since
    ? sessions.filter((session) => new Date(session.start_time) >= since)
    : sessions
  const workouts = scoped.length
  const minutes = scoped.reduce((sum, session) => sum + session.duration_minutes, 0)
  const calories = scoped.reduce((sum, session) => sum + session.calories_burned, 0)
  const sets = scoped.reduce((sum, session) => sum + session.sets_completed, 0)
  const mix = new Map<WorkoutCategory, number>()
  scoped.forEach((session) => {
    mix.set(session.category, (mix.get(session.category) ?? 0) + 1)
  })
  return {
    workouts,
    minutes,
    calories,
    sets,
    avgMinutes: workouts ? Math.round(minutes / workouts) : 0,
    categoryMix: Array.from(mix.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
  }
}

/** Sessions in the last 7 days, used for the weekly goal ring. */
export function weeklyGoalProgress(
  sessions: WorkoutSession[],
  target: number,
  end = new Date(),
): { done: number; target: number; percent: number } {
  const since = addDays(startOfDay(end), -6)
  const done = sessions.filter((session) => new Date(session.start_time) >= since).length
  return { done, target, percent: clamp(Math.round((done / Math.max(target, 1)) * 100)) }
}

export function weightTrend(logs: Database['weight_logs'], limit = 10) {
  return [...logs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-limit)
    .map((log) => ({
      date: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weight: log.weight,
    }))
}

export function lastNDaysAverageWeight(logs: Database['weight_logs'], days = 7): number | null {
  if (!logs.length) return null
  const cutoff = addDays(startOfDay(new Date()), -days)
  const scoped = logs.filter((log) => new Date(log.date) >= cutoff)
  if (!scoped.length) return null
  return Math.round((scoped.reduce((sum, log) => sum + log.weight, 0) / scoped.length) * 10) / 10
}
