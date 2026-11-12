/**
 * Domain types. Field names mirror the requested database entities so the
 * same shapes can be written straight into Supabase/Postgres columns.
 */

export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export type MuscleCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Glutes'
  | 'Abs'
  | 'Cardio'
  | 'Full Body'

export type WorkoutCategory =
  | 'Lower Body'
  | 'Upper Body'
  | 'Core'
  | 'Cardio'
  | 'Full Body'
  | 'Active Recovery'
  | 'Rest Day'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export type DayName =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'

export type CompletionStatus = 'completed' | 'partial' | 'abandoned'

export type FitnessGoal =
  | 'Build muscle'
  | 'Lose fat'
  | 'Get stronger'
  | 'Improve endurance'
  | 'Stay consistent'
  | 'Mobility'

export type Accent = 'violet' | 'blush' | 'lav' | 'sky' | 'lime'

export interface ReminderSettings {
  enabled: boolean
  time: string
  /** Days the athlete wants a nudge for. */
  days: DayName[]
}

export interface NotificationSettings {
  workout_reminders: boolean
  rest_day_nudges: boolean
  weekly_report: boolean
  streak_alerts: boolean
}

export interface User {
  id: string
  name: string
  email: string
  profile_photo: string
  fitness_level: FitnessLevel
  fitness_goal: FitnessGoal
  weight: number
  height: number
  age: number
  preferred_duration: number
  units: 'metric' | 'imperial'
  reminders: ReminderSettings
  notifications: NotificationSettings
  created_at: string
}

export interface Exercise {
  id: string
  name: string
  category: MuscleCategory
  description: string
  instructions: string[]
  target_muscles: string[]
  difficulty: Difficulty
  image_url: string
  video_url: string | null
  recommended_sets: number
  recommended_reps: string
  rest_seconds: number
  met: number
}

export interface WorkoutPlan {
  id: string
  user_id: string
  workout_name: string
  category: WorkoutCategory
  duration: number
  scheduled_day: DayName
  exercise_ids: string[]
  target_muscles: string[]
  sets: number
  reps: number
  rest_seconds: number
  goal: FitnessGoal
  image_url: string
  accent: Accent
  intensity: Difficulty
  note: string
}

export interface WorkoutSession {
  id: string
  user_id: string
  workout_plan_id: string
  workout_name: string
  category: WorkoutCategory
  start_time: string
  end_time: string
  duration_minutes: number
  calories_burned: number
  completion_status: CompletionStatus
  exercises_completed: number
  total_exercises: number
  sets_completed: number
}

export interface WorkoutProgress {
  id: string
  user_id: string
  session_id: string
  exercise_id: string
  exercise_name: string
  sets: number
  repetitions: number
  duration: number
  date: string
}

export interface WeightLog {
  id: string
  user_id: string
  weight: number
  date: string
}

export interface Database {
  users: User[]
  exercises: Exercise[]
  workout_plans: WorkoutPlan[]
  workout_sessions: WorkoutSession[]
  workout_progress: WorkoutProgress[]
  weight_logs: WeightLog[]
}

export interface ActiveExerciseResult {
  exercise_id: string
  exercise_name: string
  sets: number
  repetitions: number
  duration: number
  completed: boolean
}
