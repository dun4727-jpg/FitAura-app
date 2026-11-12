import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Database,
  NotificationSettings,
  User,
  WorkoutPlan,
  WorkoutProgress,
  WorkoutSession,
} from '../types'
import { loadDatabase, persistenceTarget, persistDatabase, resetDatabase } from '../lib/repository'
import { formatDateKey, uid } from '../lib/utils'

interface AppApi {
  db: Database
  user: User
  ready: boolean
  persistence: 'local' | 'supabase'
  toastMessage: string | null
  showToast: (message: string) => void
  updateUser: (patch: Partial<User>) => void
  updateNotifications: (patch: Partial<NotificationSettings>) => void
  upsertPlan: (plan: WorkoutPlan) => void
  deletePlan: (planId: string) => void
  duplicatePlan: (planId: string, day: WorkoutPlan['scheduled_day']) => void
  recordSession: (session: WorkoutSession, progress: WorkoutProgress[]) => void
  logWeight: (weight: number) => void
  resetEverything: () => Promise<void>
}

const AppContext = createContext<AppApi | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    loadDatabase()
      .then((database) => {
        if (!cancelled) setDb(database)
      })
      .catch((error) => {
        console.error('[pulsefit] failed to load data', error)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const commit = useCallback((updater: (previous: Database) => Database) => {
    setDb((previous) => {
      if (!previous) return previous
      const next = updater(previous)
      void persistDatabase(next)
      return next
    })
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const updateUser = useCallback(
    (patch: Partial<User>) => {
      commit((previous) => ({
        ...previous,
        users: previous.users.map((user) => ({ ...user, ...patch })),
      }))
    },
    [commit],
  )

  const updateNotifications = useCallback(
    (patch: Partial<NotificationSettings>) => {
      commit((previous) => ({
        ...previous,
        users: previous.users.map((user) => ({
          ...user,
          notifications: { ...user.notifications, ...patch },
        })),
      }))
    },
    [commit],
  )

  const upsertPlan = useCallback(
    (plan: WorkoutPlan) => {
      commit((previous) => {
        const exists = previous.workout_plans.some((candidate) => candidate.id === plan.id)
        return {
          ...previous,
          workout_plans: exists
            ? previous.workout_plans.map((candidate) => (candidate.id === plan.id ? plan : candidate))
            : [...previous.workout_plans, plan],
        }
      })
    },
    [commit],
  )

  const deletePlan = useCallback(
    (planId: string) => {
      commit((previous) => ({
        ...previous,
        workout_plans: previous.workout_plans.filter((plan) => plan.id !== planId),
      }))
    },
    [commit],
  )

  const duplicatePlan = useCallback(
    (planId: string, day: WorkoutPlan['scheduled_day']) => {
      commit((previous) => {
        const source = previous.workout_plans.find((plan) => plan.id === planId)
        if (!source) return previous
        const copy: WorkoutPlan = {
          ...source,
          id: uid('plan'),
          scheduled_day: day,
          workout_name: source.workout_name,
        }
        const others = previous.workout_plans.filter((plan) => plan.scheduled_day !== day)
        return { ...previous, workout_plans: [...others, copy] }
      })
    },
    [commit],
  )

  const recordSession = useCallback(
    (session: WorkoutSession, progress: WorkoutProgress[]) => {
      commit((previous) => ({
        ...previous,
        workout_sessions: [...previous.workout_sessions, session],
        workout_progress: [...previous.workout_progress, ...progress],
      }))
    },
    [commit],
  )

  const logWeight = useCallback(
    (weight: number) => {
      commit((previous) => {
        const today = formatDateKey(new Date())
        const filtered = previous.weight_logs.filter((log) => log.date !== today)
        return {
          ...previous,
          users: previous.users.map((user) => ({ ...user, weight })),
          weight_logs: [...filtered, { id: uid('wlog'), user_id: previous.users[0]?.id ?? '', weight, date: today }],
        }
      })
    },
    [commit],
  )

  const resetEverything = useCallback(async () => {
    const seeded = await resetDatabase()
    setDb(seeded)
    showToast('Demo data restored')
  }, [showToast])

  const api = useMemo<AppApi | null>(() => {
    if (!db) return null
    const user = db.users[0]
    if (!user) return null
    return {
      db,
      user,
      ready: true,
      persistence: persistenceTarget,
      toastMessage,
      showToast,
      updateUser,
      updateNotifications,
      upsertPlan,
      deletePlan,
      duplicatePlan,
      recordSession,
      logWeight,
      resetEverything,
    }
  }, [
    db,
    toastMessage,
    showToast,
    updateUser,
    updateNotifications,
    upsertPlan,
    deletePlan,
    duplicatePlan,
    recordSession,
    logWeight,
    resetEverything,
  ])

  if (!api) return <BootScreen />

  return (
    <AppContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[80] flex justify-center px-6">
        {api.toastMessage && (
          <div className="animate-riseIn rounded-pill border border-white/10 bg-white/95 px-5 py-2.5 font-display text-[13px] font-medium text-ink shadow-lg">
            {api.toastMessage}
          </div>
        )}
      </div>
    </AppContext.Provider>
  )
}

function BootScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-coal">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-pulse rounded-full border-2 border-lime/30 border-t-lime" />
        <p className="label text-white/30">Loading your programme</p>
      </div>
    </div>
  )
}

export function useApp(): AppApi {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
