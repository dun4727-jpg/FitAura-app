import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Exercise, WorkoutPlan } from '../types'
import { caloriesFor } from '../lib/metrics'

export type EnginePhase = 'ready' | 'work' | 'rest' | 'paused' | 'done'

export interface ExerciseResult {
  exercise_id: string
  exercise_name: string
  sets: number
  repetitions: number
  duration: number
  completed: boolean
}

interface EngineState {
  phase: EnginePhase
  /** Phase to return to when resuming from a pause. */
  resumePhase: EnginePhase
  index: number
  setNumber: number
  elapsed: number
  remaining: number
  blockLength: number
  results: Record<string, ExerciseResult>
}

export interface WorkoutEngine {
  phase: EnginePhase
  isPaused: boolean
  index: number
  setNumber: number
  totalSets: number
  elapsed: number
  remaining: number
  blockLength: number
  progress: number
  calories: number
  exercise: Exercise | undefined
  exercises: Exercise[]
  results: ExerciseResult[]
  start: () => void
  pause: () => void
  resume: () => void
  togglePause: () => void
  next: () => void
  previous: () => void
  skip: () => void
  restart: () => void
  finish: () => void
}

const TICK_MS = 1000

export function useWorkoutEngine(
  plan: WorkoutPlan | undefined,
  exercises: Exercise[],
  weightKg: number,
): WorkoutEngine {
  const sets = Math.max(1, plan?.sets ?? 3)
  const restLength = Math.max(10, plan?.rest_seconds ?? 45)

  /** Seconds of work per set, derived from the planned duration. */
  const workLength = useMemo(() => {
    if (!plan || !exercises.length) return 40
    const totalSeconds = plan.duration * 60
    const workShare = 0.78
    return Math.max(20, Math.round((totalSeconds * workShare) / (exercises.length * sets)))
  }, [plan, exercises.length, sets])

  const [state, setState] = useState<EngineState>({
    phase: 'ready',
    resumePhase: 'work',
    index: 0,
    setNumber: 1,
    elapsed: 0,
    remaining: workLength,
    blockLength: workLength,
    results: {},
  })

  // Keep the initial block length in sync when the plan arrives or changes.
  useEffect(() => {
    setState((previous) =>
      previous.phase === 'ready' && previous.blockLength !== workLength
        ? { ...previous, remaining: workLength, blockLength: workLength }
        : previous,
    )
  }, [workLength])

  const advanceExercise = useCallback(
    (current: EngineState, completed: boolean): EngineState => {
      const exercise = exercises[current.index]
      const results = { ...current.results }
      if (exercise) {
        const previousResult = results[exercise.id]
        results[exercise.id] = {
          exercise_id: exercise.id,
          exercise_name: exercise.name,
          sets: completed ? sets : Math.max(0, current.setNumber - 1),
          repetitions: completed ? sets * parseInt(exercise.recommended_reps, 10) || sets * 10 : 0,
          duration: (previousResult?.duration ?? 0) + workLength * (completed ? sets : current.setNumber - 1),
          completed,
        }
      }
      if (current.index >= exercises.length - 1) {
        return { ...current, phase: 'done', results, remaining: 0 }
      }
      return {
        ...current,
        index: current.index + 1,
        setNumber: 1,
        phase: 'work',
        remaining: workLength,
        blockLength: workLength,
        results,
      }
    },
    [exercises, sets, workLength],
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((previous) => {
        if (previous.phase !== 'work' && previous.phase !== 'rest') return previous
        const elapsed = previous.elapsed + 1
        const remaining = previous.remaining - 1

        if (remaining > 0) {
          return { ...previous, elapsed, remaining }
        }

        if (previous.phase === 'rest') {
          return {
            ...previous,
            elapsed,
            phase: 'work',
            remaining: workLength,
            blockLength: workLength,
            setNumber: Math.min(sets, previous.setNumber + 1),
          }
        }

        // A work block just ended.
        if (previous.setNumber < sets) {
          return {
            ...previous,
            elapsed,
            phase: 'rest',
            remaining: restLength,
            blockLength: restLength,
          }
        }

        return advanceExercise({ ...previous, elapsed }, true)
      })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [advanceExercise, restLength, sets, workLength])

  const start = useCallback(() => {
    setState((previous) => (previous.phase === 'ready' ? { ...previous, phase: 'work' } : previous))
  }, [])

  const pause = useCallback(() => {
    setState((previous) =>
      previous.phase === 'work' || previous.phase === 'rest'
        ? { ...previous, resumePhase: previous.phase, phase: 'paused' }
        : previous,
    )
  }, [])

  const resume = useCallback(() => {
    setState((previous) =>
      previous.phase === 'paused' ? { ...previous, phase: previous.resumePhase } : previous,
    )
  }, [])

  const togglePause = useCallback(() => {
    setState((previous) => {
      if (previous.phase === 'work' || previous.phase === 'rest') {
        return { ...previous, resumePhase: previous.phase, phase: 'paused' }
      }
      if (previous.phase === 'paused') {
        return { ...previous, phase: previous.resumePhase }
      }
      return previous
    })
  }, [])

  const next = useCallback(() => {
    setState((previous) =>
      previous.phase === 'done' ? previous : advanceExercise(previous, true),
    )
  }, [advanceExercise])

  const previous = useCallback(() => {
    setState((current) => {
      if (current.index === 0) {
        return { ...current, setNumber: 1, remaining: workLength, blockLength: workLength, phase: 'work' }
      }
      return {
        ...current,
        index: current.index - 1,
        setNumber: 1,
        phase: 'work',
        remaining: workLength,
        blockLength: workLength,
      }
    })
  }, [workLength])

  const skip = useCallback(() => {
    setState((current) => advanceExercise(current, false))
  }, [advanceExercise])

  const restart = useCallback(() => {
    setState((current) => ({
      ...current,
      phase: 'work',
      resumePhase: 'work',
      remaining: workLength,
      blockLength: workLength,
    }))
  }, [workLength])

  const finish = useCallback(() => {
    setState((current) => ({ ...current, phase: 'done', remaining: 0 }))
  }, [])

  const exercise = exercises[state.index]
  const progress = plan
    ? Math.min(100, Math.round((state.elapsed / Math.max(plan.duration * 60, 1)) * 100))
    : 0
  const calories = plan ? caloriesFor(plan.category, state.elapsed / 60, weightKg) : 0

  return {
    phase: state.phase,
    isPaused: state.phase === 'paused',
    index: state.index,
    setNumber: state.setNumber,
    totalSets: sets,
    elapsed: state.elapsed,
    remaining: state.remaining,
    blockLength: state.blockLength,
    progress,
    calories,
    exercise,
    exercises,
    results: Object.values(state.results),
    start,
    pause,
    resume,
    togglePause,
    next,
    previous,
    skip,
    restart,
    finish,
  }
}
