import type { Database } from '../types'

export const STORAGE_KEY = 'pulsefit.db.v1'

export interface StorageAdapter {
  readonly kind: 'local' | 'supabase'
  load(): Promise<Database | null>
  save(database: Database): Promise<void>
  clear(): Promise<void>
}

/**
 * Default persistence: the browser. Writes are synchronous under the hood but
 * the interface stays async so it can be swapped for Supabase untouched.
 */
export const localAdapter: StorageAdapter = {
  kind: 'local',
  async load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as Database
      if (!parsed || !Array.isArray(parsed.users) || !parsed.users.length) return null
      return {
        users: parsed.users,
        exercises: parsed.exercises ?? [],
        workout_plans: parsed.workout_plans ?? [],
        workout_sessions: parsed.workout_sessions ?? [],
        workout_progress: parsed.workout_progress ?? [],
        weight_logs: parsed.weight_logs ?? [],
      }
    } catch (error) {
      console.warn('[pulsefit] could not read local data', error)
      return null
    }
  },
  async save(database: Database) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
    } catch (error) {
      console.warn('[pulsefit] could not persist local data', error)
    }
  },
  async clear() {
    window.localStorage.removeItem(STORAGE_KEY)
  },
}
