import type { Database, WorkoutPlan, WorkoutSession } from '../types'
import { caloriesFor } from '../lib/metrics'
import { addDays, formatDateKey, startOfDay } from '../lib/utils'

interface Slot {
  dayOffset: number
  planIndex: number
  startHour: number
  startMinute: number
  /** 1 = finished as prescribed, lower values = left early. */
  completion: number
  intensity: 'light' | 'moderate' | 'hard'
}

/**
 * Deterministic six-week history so charts, streaks and totals are populated on
 * first launch. Sessions are placed relative to "now", so the app always looks
 * like it is mid-programme rather than frozen on a fixed date.
 */
const SLOTS: Slot[] = [
  { dayOffset: -1, planIndex: 0, startHour: 7, startMinute: 10, completion: 1, intensity: 'hard' },
  { dayOffset: -2, planIndex: 1, startHour: 18, startMinute: 40, completion: 1, intensity: 'moderate' },
  { dayOffset: -3, planIndex: 2, startHour: 6, startMinute: 50, completion: 0.96, intensity: 'hard' },
  { dayOffset: -4, planIndex: 3, startHour: 19, startMinute: 5, completion: 1, intensity: 'moderate' },
  { dayOffset: -5, planIndex: 4, startHour: 7, startMinute: 25, completion: 1, intensity: 'hard' },
  { dayOffset: -6, planIndex: 5, startHour: 9, startMinute: 0, completion: 1, intensity: 'light' },
  { dayOffset: -8, planIndex: 0, startHour: 7, startMinute: 0, completion: 1, intensity: 'hard' },
  { dayOffset: -9, planIndex: 1, startHour: 18, startMinute: 30, completion: 0.72, intensity: 'moderate' },
  { dayOffset: -10, planIndex: 3, startHour: 20, startMinute: 15, completion: 1, intensity: 'moderate' },
  { dayOffset: -11, planIndex: 2, startHour: 6, startMinute: 45, completion: 1, intensity: 'hard' },
  { dayOffset: -13, planIndex: 4, startHour: 7, startMinute: 15, completion: 0.88, intensity: 'hard' },
  { dayOffset: -14, planIndex: 5, startHour: 10, startMinute: 30, completion: 1, intensity: 'light' },
  { dayOffset: -15, planIndex: 0, startHour: 7, startMinute: 5, completion: 1, intensity: 'hard' },
  { dayOffset: -16, planIndex: 1, startHour: 18, startMinute: 20, completion: 1, intensity: 'moderate' },
  { dayOffset: -17, planIndex: 3, startHour: 19, startMinute: 45, completion: 1, intensity: 'moderate' },
  { dayOffset: -18, planIndex: 2, startHour: 7, startMinute: 0, completion: 1, intensity: 'hard' },
  { dayOffset: -20, planIndex: 0, startHour: 7, startMinute: 20, completion: 0.8, intensity: 'hard' },
  { dayOffset: -21, planIndex: 4, startHour: 18, startMinute: 55, completion: 1, intensity: 'hard' },
  { dayOffset: -22, planIndex: 5, startHour: 9, startMinute: 15, completion: 1, intensity: 'light' },
  { dayOffset: -23, planIndex: 1, startHour: 19, startMinute: 10, completion: 1, intensity: 'moderate' },
  { dayOffset: -25, planIndex: 3, startHour: 7, startMinute: 30, completion: 1, intensity: 'moderate' },
  { dayOffset: -26, planIndex: 0, startHour: 18, startMinute: 40, completion: 1, intensity: 'hard' },
  { dayOffset: -27, planIndex: 2, startHour: 7, startMinute: 10, completion: 0.92, intensity: 'hard' },
  { dayOffset: -28, planIndex: 4, startHour: 19, startMinute: 0, completion: 1, intensity: 'hard' },
  { dayOffset: -30, planIndex: 1, startHour: 7, startMinute: 45, completion: 1, intensity: 'moderate' },
  { dayOffset: -31, planIndex: 5, startHour: 10, startMinute: 0, completion: 1, intensity: 'light' },
  { dayOffset: -32, planIndex: 0, startHour: 18, startMinute: 25, completion: 1, intensity: 'hard' },
  { dayOffset: -33, planIndex: 3, startHour: 7, startMinute: 0, completion: 1, intensity: 'moderate' },
  { dayOffset: -35, planIndex: 2, startHour: 19, startMinute: 20, completion: 1, intensity: 'hard' },
  { dayOffset: -36, planIndex: 4, startHour: 7, startMinute: 15, completion: 0.85, intensity: 'hard' },
  { dayOffset: -38, planIndex: 0, startHour: 18, startMinute: 50, completion: 1, intensity: 'hard' },
  { dayOffset: -39, planIndex: 1, startHour: 7, startMinute: 5, completion: 1, intensity: 'moderate' },
  { dayOffset: -40, planIndex: 5, startHour: 9, startMinute: 40, completion: 1, intensity: 'light' },
  { dayOffset: -41, planIndex: 3, startHour: 19, startMinute: 30, completion: 1, intensity: 'moderate' },
  { dayOffset: -42, planIndex: 2, startHour: 7, startMinute: 20, completion: 1, intensity: 'hard' },
]

export function buildSampleSessions(
  plans: WorkoutPlan[],
  weightKg: number,
  userId: string,
): WorkoutSession[] {
  const sessions: WorkoutSession[] = []

  SLOTS.forEach((slot, index) => {
    const plan = plans[slot.planIndex]
    if (!plan || plan.category === 'Rest Day') return
    const day = addDays(startOfDay(new Date()), slot.dayOffset)
    const start = new Date(day)
    start.setHours(slot.startHour, slot.startMinute, 0, 0)
    const minutes = Math.max(6, Math.round(plan.duration * slot.completion))
    const end = new Date(start.getTime() + minutes * 60000)
    const totalExercises = plan.exercise_ids.length
    const exercisesCompleted = Math.max(
      1,
      Math.round(totalExercises * Math.min(1, slot.completion + 0.05)),
    )

    sessions.push({
      id: `seed_session_${index}`,
      user_id: userId,
      workout_plan_id: plan.id,
      workout_name: plan.workout_name,
      category: plan.category,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      duration_minutes: minutes,
      calories_burned: caloriesFor(plan.category, minutes, weightKg, slot.intensity),
      completion_status: slot.completion >= 0.95 ? 'completed' : 'partial',
      exercises_completed: exercisesCompleted,
      total_exercises: totalExercises,
      sets_completed: Math.round(plan.sets * exercisesCompleted * 0.9),
    })
  })

  return sessions.sort((a, b) => a.start_time.localeCompare(b.start_time))
}

/** Weight drift over the last ten weeks: a slow cut, the way it actually looks. */
export function buildWeightLogs(startWeight: number, userId: string) {
  const points = [0, -0.3, -0.5, -0.8, -1.1, -1.2, -1.6, -1.9, -2.1, -2.3, -2.5]
  return points.map((delta, index) => {
    const date = addDays(startOfDay(new Date()), -(points.length - 1 - index) * 7)
    return {
      id: `seed_weight_${index}`,
      user_id: userId,
      weight: Math.round((startWeight + delta) * 10) / 10,
      date: formatDateKey(date),
    }
  })
}

export function emptyProgressRow() {
  return {
    id: '',
    user_id: '',
    session_id: '',
    exercise_id: '',
    exercise_name: '',
    sets: 0,
    repetitions: 0,
    duration: 0,
    date: '',
  }
}

export type SeedDatabase = Database
