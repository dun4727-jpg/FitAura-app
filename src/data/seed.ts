import type { Database, User, WorkoutPlan, WorkoutSession } from '../types'
import { SEED_EXERCISES } from './exercises'
import { SEED_PLANS } from './plans'
import { buildSampleSessions, buildWeightLogs } from './history'
import { caloriesFor } from '../lib/metrics'
import { startOfDay } from '../lib/utils'

export const DEMO_USER_ID = 'user_ava'

export function buildSeedUser(): User {
  return {
    id: DEMO_USER_ID,
    name: 'Ava Bennett',
    email: 'ava@pulsefit.app',
    profile_photo: '/images/avatar.jpg',
    fitness_level: 'Intermediate',
    fitness_goal: 'Build muscle',
    weight: 62.5,
    height: 168,
    age: 31,
    preferred_duration: 30,
    units: 'metric',
    reminders: {
      enabled: true,
      time: '07:00',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    notifications: {
      workout_reminders: true,
      rest_day_nudges: false,
      weekly_report: true,
      streak_alerts: true,
    },
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 120).toISOString(),
  }
}

/** A partially finished session for today so the dashboard is never dead on arrival. */
function buildTodaySession(plans: WorkoutPlan[], weightKg: number): WorkoutSession | null {
  const today = startOfDay(new Date())
  const weekday = today.toLocaleDateString('en-US', { weekday: 'long' })
  const plan =
    plans.find((candidate) => candidate.scheduled_day === weekday && candidate.category !== 'Rest Day') ??
    plans.find((candidate) => candidate.category !== 'Rest Day')
  if (!plan) return null

  const end = new Date()
  const minutes = 12
  const start = new Date(end.getTime() - minutes * 60000)
  const totalExercises = plan.exercise_ids.length

  return {
    id: 'seed_session_today',
    user_id: DEMO_USER_ID,
    workout_plan_id: plan.id,
    workout_name: plan.workout_name,
    category: plan.category,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    duration_minutes: minutes,
    calories_burned: caloriesFor(plan.category, minutes, weightKg, 'moderate'),
    completion_status: 'partial',
    exercises_completed: Math.max(1, totalExercises - 1),
    total_exercises: totalExercises,
    sets_completed: Math.round(plan.sets * 0.6),
  }
}

export function createSeedDatabase(): Database {
  const user = buildSeedUser()
  const plans: WorkoutPlan[] = SEED_PLANS.map((plan) => ({ ...plan, user_id: user.id }))
  const history = buildSampleSessions(plans, user.weight, user.id)
  const today = buildTodaySession(plans, user.weight)

  return {
    users: [user],
    exercises: SEED_EXERCISES,
    workout_plans: plans,
    workout_sessions: today ? [...history, today] : history,
    workout_progress: [],
    weight_logs: buildWeightLogs(65, user.id),
  }
}
