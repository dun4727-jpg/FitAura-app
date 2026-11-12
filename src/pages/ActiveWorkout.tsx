import { ArrowLeft, ChevronLeft, ChevronRight, Flag, Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { useWorkoutEngine } from '../hooks/useWorkoutEngine'
import { caloriesFor } from '../lib/metrics'
import { CATEGORY_STYLE, cn, formatClock, uid } from '../lib/utils'
import type { WorkoutProgress, WorkoutSession } from '../types'

export function ActiveWorkout() {
  const { planId } = useParams<{ planId: string }>()
  const navigate = useNavigate()
  const { db, user, recordSession } = useApp()

  const plan = db.workout_plans.find((candidate) => candidate.id === planId)
  const exercises = useMemo(() => {
    if (!plan) return []
    return plan.exercise_ids
      .map((id) => db.exercises.find((exercise) => exercise.id === id))
      .filter((exercise): exercise is NonNullable<typeof exercise> => Boolean(exercise))
  }, [plan, db.exercises])

  const engine = useWorkoutEngine(plan, exercises, user.weight)
  const completedRef = useRef(false)

  const completeSession = useCallback(
    (status: 'completed' | 'partial') => {
      if (!plan || completedRef.current) return
      completedRef.current = true

      const durationMinutes = Math.max(1, Math.round(engine.elapsed / 60))
      const results = engine.results
      const completedExercises = results.filter((result) => result.completed).length
      const end = new Date()
      const start = new Date(end.getTime() - engine.elapsed * 1000)
      const sessionId = uid('session')

      const session: WorkoutSession = {
        id: sessionId,
        user_id: user.id,
        workout_plan_id: plan.id,
        workout_name: plan.workout_name,
        category: plan.category,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        duration_minutes: durationMinutes,
        calories_burned: engine.calories || caloriesFor(plan.category, durationMinutes, user.weight),
        completion_status:
          status === 'partial' || completedExercises < exercises.length ? 'partial' : 'completed',
        exercises_completed: completedExercises,
        total_exercises: exercises.length,
        sets_completed: results.reduce((sum, result) => sum + result.sets, 0),
      }

      const progress: WorkoutProgress[] = results
        .filter((result) => result.sets > 0)
        .map((result) => ({
          id: uid('prog'),
          user_id: user.id,
          session_id: sessionId,
          exercise_id: result.exercise_id,
          exercise_name: result.exercise_name,
          sets: result.sets,
          repetitions: result.repetitions,
          duration: result.duration,
          date: start.toISOString().slice(0, 10),
        }))

      recordSession(session, progress)
      navigate(`/complete/${sessionId}`, {
        replace: true,
        state: { session, results },
      })
    },
    [plan, engine.elapsed, engine.results, engine.calories, user.id, user.weight, exercises.length, recordSession, navigate],
  )

  // Auto-start on entering the session, and hand off when the plan completes.
  useEffect(() => {
    if (engine.phase === 'ready') engine.start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (engine.phase === 'done') completeSession('completed')
  }, [engine.phase, completeSession])

  if (!plan) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p className="font-display text-lg text-chalk">Session not found</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 rounded-pill bg-white px-5 py-2.5 font-display text-[12px] font-semibold uppercase tracking-[0.1em] text-ink"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    )
  }

  const exercise = engine.exercise
  const isRest = engine.phase === 'rest'
  const secondsLeft = engine.remaining
  const blockProgress =
    engine.blockLength > 0
      ? Math.min(100, Math.max(0, ((engine.blockLength - engine.remaining) / engine.blockLength) * 100))
      : 0
  const nextExercise = engine.exercises[engine.index + 1]
  const style = CATEGORY_STYLE[plan.category]

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[480px] overflow-hidden bg-ink">
      {/* Full-bleed demonstration photography */}
      <div className="absolute inset-x-0 top-0 h-[62%]">
        <img
          src={exercise?.image_url ?? plan.image_url}
          alt={exercise?.name ?? plan.workout_name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/10 to-ink" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="relative flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="press grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-white/80 backdrop-blur-md"
            aria-label="Leave workout"
          >
            <ArrowLeft size={17} />
          </button>
          <div className="text-center">
            <p className="label text-white/45">Your workout</p>
            <p className="font-display text-[13px] font-medium text-chalk">{plan.workout_name}</p>
          </div>
          <div className="rounded-pill border border-white/15 bg-black/40 px-3 py-2 text-center backdrop-blur-md">
            <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/40">Elapsed</p>
            <p
              data-testid="workout-elapsed"
              className="font-display text-[12px] font-semibold leading-none text-lime tnum"
            >
              {formatClock(engine.elapsed)}
            </p>
          </div>
        </header>

        <div className="mt-auto px-5 pb-6">
          <div className="flex items-center gap-2">
            <span
              className="label rounded-pill px-2.5 py-1 text-ink"
              style={{ background: style.dot }}
            >
              {plan.category}
            </span>
            <span className="label text-white/50">
              Exercise {Math.min(engine.index + 1, engine.exercises.length)} of {engine.exercises.length}
            </span>
          </div>
          <h1 className="mt-3 font-display text-[34px] font-semibold leading-[0.95] tracking-[-0.03em] text-white">
            {isRest ? 'Rest' : exercise?.name}
          </h1>
          <p className="mt-2 max-w-[300px] text-[12px] leading-snug text-white/45">
            {isRest
              ? nextExercise
                ? `Breathe through the nose. Next up: ${nextExercise.name}.`
                : 'Final rest. Finish strong.'
              : exercise?.target_muscles.join(' · ')}
          </p>
        </div>

        {/* Floating control icons straddling the sheet */}
        <div className="relative z-20 -mb-5 flex justify-end gap-2 px-5">
          {[
            { icon: RotateCcw, label: 'Restart this set', action: engine.restart },
            { icon: SkipForward, label: 'Skip exercise', action: engine.skip },
            { icon: Flag, label: 'Finish workout', action: () => completeSession('partial') },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              aria-label={item.label}
              className="press grid h-10 w-10 place-items-center rounded-full border border-black/5 bg-white text-ink shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)]"
            >
              <item.icon size={15} strokeWidth={2.4} />
            </button>
          ))}
        </div>

        {/* White curved control panel */}
        <section className="relative z-10 rounded-t-[34px] bg-white px-5 pb-8 pt-4 text-ink shadow-sheet">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink/12" />

          <div className="flex items-baseline justify-between">
            <div className="flex items-center gap-2">
              <span className="label rounded-pill bg-ink px-2.5 py-1 text-white">
                {isRest ? 'Rest' : `Set ${engine.setNumber}/${engine.totalSets}`}
              </span>
              <span className="label text-ink/35">
                {isRest ? 'Recovery' : `Exercise ${engine.index + 1}`}
              </span>
            </div>
            <span className="font-display text-[12px] font-medium text-ink/50 tnum">
              {engine.progress}% of session
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p
                data-testid="workout-countdown"
                className="font-display text-[64px] font-semibold leading-none tracking-[-0.04em] tnum"
              >
                {formatClock(secondsLeft)}
              </p>
              <p className="mt-1 label text-ink/35">{isRest ? 'Until next set' : 'Until set ends'}</p>
            </div>
            <div className="pb-2 text-right">
              <p className="label text-ink/35">Calories</p>
              <p className="font-display text-[18px] font-semibold leading-tight tnum">
                {engine.calories}
                <span className="ml-1 text-[10px] uppercase text-ink/40">kcal</span>
              </p>
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
            <div
              className={cn('h-full rounded-full transition-all duration-500', isRest ? 'bg-violet' : 'bg-lime')}
              style={{ width: `${blockProgress}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: 'Elapsed', value: formatClock(engine.elapsed) },
              { label: 'Sets done', value: `${engine.setNumber - 1}/${engine.totalSets}` },
              { label: 'Exercises', value: `${engine.results.filter((r) => r.completed).length}/${engine.exercises.length}` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[16px] bg-ink/[0.045] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/35">
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-[14px] font-semibold tnum">{stat.value}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 line-clamp-2 text-[11.5px] leading-snug text-ink/45">
            <span className="font-semibold text-ink/60">Cue · </span>
            {isRest
              ? 'Shake the limbs out, breathe out longer than you breathe in.'
              : exercise?.instructions[0]}
          </p>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={engine.previous}
              className="press grid h-14 w-14 place-items-center rounded-full border border-ink/10 bg-ink/[0.04] text-ink/70"
              aria-label="Previous exercise"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={engine.togglePause}
              className="press flex h-16 flex-1 items-center justify-center gap-2.5 rounded-pill bg-ink font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-white"
            >
              {engine.isPaused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
              {engine.isPaused ? 'Resume' : isRest ? 'Skip rest' : 'Pause'}
            </button>

            <button
              type="button"
              onClick={engine.next}
              className="press grid h-14 w-14 place-items-center rounded-full bg-lime text-ink shadow-[0_12px_26px_-14px_rgba(185,224,31,0.9)]"
              aria-label="Next exercise"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => completeSession('partial')}
            className="mt-3 w-full rounded-pill py-2 text-center font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/35"
          >
            Finish &amp; save session
          </button>
        </section>
      </div>
    </div>
  )
}
