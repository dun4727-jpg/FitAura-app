import { ArrowRight, BarChart3, Check, Flame, Layers, Timer } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { ProgressRing } from '../components/ProgressRing'
import { Screen } from '../components/ui'
import { formatHours } from '../lib/utils'
import type { WorkoutSession } from '../types'

export function WorkoutComplete() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const location = useLocation()
  const { db, user } = useApp()

  const fallback = (location.state as { session?: WorkoutSession } | null)?.session
  const session = db.workout_sessions.find((item) => item.id === sessionId) ?? fallback

  if (!session) {
    return (
      <Screen>
        <p className="font-display text-lg">Session not found</p>
        <Link to="/" className="mt-4 inline-block text-lime underline">
          Back to dashboard
        </Link>
      </Screen>
    )
  }

  const completion = Math.round(
    (session.exercises_completed / Math.max(session.total_exercises, 1)) * 100,
  )
  const isComplete = session.completion_status === 'completed'

  return (
    <Screen className="pt-8">
      <div className="text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-lime text-ink shadow-lime">
          <Check size={24} strokeWidth={3} />
        </div>
        <p className="mt-5 label text-lime">{isComplete ? 'Session complete' : 'Session saved'}</p>
        <h1 className="mt-2 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
          {session.workout_name}
        </h1>
        <p className="mt-2 text-[12.5px] text-white/40">
          {new Date(session.start_time).toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'short',
          })}{' '}
          · {session.category}
        </p>
      </div>

      <div className="mt-7 flex items-center justify-center">
        <ProgressRing value={completion} size={172} stroke={10} color="#D8FF3E" track="rgba(255,255,255,0.08)">
          <div className="text-center">
            <p className="font-display text-[44px] font-semibold leading-none tnum">{formatHours(session.duration_minutes)}</p>
            <p className="mt-1 label text-white/35">Moving time</p>
          </div>
        </ProgressRing>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2.5">
        {[
          { icon: Flame, label: 'Calories', value: session.calories_burned, unit: 'kcal' },
          { icon: Layers, label: 'Exercises', value: `${session.exercises_completed}/${session.total_exercises}` },
          { icon: Timer, label: 'Sets', value: session.sets_completed },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[20px] border border-white/[0.06] bg-surface p-3.5 text-center"
          >
            <stat.icon size={14} className="mx-auto text-white/30" />
            <p className="mt-2 font-display text-[18px] font-semibold leading-none tnum">{stat.value}</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/30">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-card border border-lime/25 bg-lime/[0.07] p-4">
        <p className="label text-lime/70">Coach note</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/65">
          {isComplete
            ? `That is ${completion}% of the session banked. Refuel with ${Math.round(user.weight * 0.3)}g of protein in the next hour and let the adaptation happen.`
            : `You logged ${completion}% of the session. A partial session still counts — finish the remaining exercises before the day is out if you have the energy.`}
        </p>
      </div>

      <div className="mt-5 space-y-2.5">
        <Link
          to="/progress"
          className="press flex items-center justify-between rounded-pill bg-white px-5 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-ink"
        >
          <span className="flex items-center gap-2">
            <BarChart3 size={15} /> See the numbers
          </span>
          <ArrowRight size={16} />
        </Link>
        <Link
          to="/"
          className="press flex items-center justify-center rounded-pill border border-white/10 bg-white/[0.04] px-5 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.1em] text-white/70"
        >
          Back to dashboard
        </Link>
      </div>
    </Screen>
  )
}
