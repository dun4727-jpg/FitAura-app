import type { Database } from '../types'
import type { StorageAdapter } from './localAdapter'

/**
 * Supabase adapter — same interface as the local one, so switching persistence is
 * a two-variable change (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 *
 * It talks to PostgREST directly over fetch to avoid shipping the SDK for a
 * prototype that runs on localStorage by default. Row names match
 * `supabase/schema.sql`. When you move to a real deployment, replace
 * `anonKey` with the signed-in user's access token and Row Level Security will
 * scope every row to `auth.uid()`.
 */
interface SupabaseConfig {
  url: string
  anonKey: string
  accessToken?: string
}

const TABLES = [
  'users',
  'exercises',
  'workout_plans',
  'workout_sessions',
  'workout_progress',
  'weight_logs',
] as const

type Table = (typeof TABLES)[number]

export function createSupabaseAdapter(config: SupabaseConfig): StorageAdapter {
  const base = config.url.replace(/\/$/, '')
  const headers: Record<string, string> = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.accessToken ?? config.anonKey}`,
    'Content-Type': 'application/json',
  }

  async function select<T>(table: Table): Promise<T[]> {
    const response = await fetch(`${base}/rest/v1/${table}?select=*`, { headers })
    if (!response.ok) throw new Error(`Supabase read failed for ${table}: ${response.status}`)
    return (await response.json()) as T[]
  }

  async function upsert(table: Table, rows: unknown[]): Promise<void> {
    if (!rows.length) return
    const response = await fetch(`${base}/rest/v1/${table}`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rows),
    })
    if (!response.ok) throw new Error(`Supabase write failed for ${table}: ${response.status}`)
  }

  return {
    kind: 'supabase',
    async load() {
      const [users, exercises, workout_plans, workout_sessions, workout_progress, weight_logs] =
        await Promise.all([
          select<Database['users'][number]>('users'),
          select<Database['exercises'][number]>('exercises'),
          select<Database['workout_plans'][number]>('workout_plans'),
          select<Database['workout_sessions'][number]>('workout_sessions'),
          select<Database['workout_progress'][number]>('workout_progress'),
          select<Database['weight_logs'][number]>('weight_logs'),
        ])
      if (!users.length) return null
      return { users, exercises, workout_plans, workout_sessions, workout_progress, weight_logs }
    },
    async save(database: Database) {
      await Promise.all([
        upsert('users', database.users),
        upsert('exercises', database.exercises),
        upsert('workout_plans', database.workout_plans),
        upsert('workout_sessions', database.workout_sessions),
        upsert('workout_progress', database.workout_progress),
        upsert('weight_logs', database.weight_logs),
      ])
    },
    async clear() {
      throw new Error('Clearing a Supabase dataset is not supported from the browser client.')
    },
  }
}
