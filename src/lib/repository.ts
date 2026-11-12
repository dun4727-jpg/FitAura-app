import type { Database } from '../types'
import { createSeedDatabase } from '../data/seed'
import { localAdapter, type StorageAdapter } from './localAdapter'
import { createSupabaseAdapter } from './supabaseAdapter'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * One place decides where data lives. Supplying both Supabase env vars switches
 * the whole app to Postgres without touching a single component.
 */
export const adapter: StorageAdapter =
  supabaseUrl && supabaseKey
    ? createSupabaseAdapter({ url: supabaseUrl, anonKey: supabaseKey })
    : localAdapter

export const persistenceTarget: StorageAdapter['kind'] = adapter.kind

export async function loadDatabase(): Promise<Database> {
  const existing = await adapter.load()
  if (existing) return existing
  const seeded = createSeedDatabase()
  await adapter.save(seeded)
  return seeded
}

export async function persistDatabase(database: Database): Promise<void> {
  await adapter.save(database)
}

export async function resetDatabase(): Promise<Database> {
  await adapter.clear()
  const seeded = createSeedDatabase()
  await adapter.save(seeded)
  return seeded
}
