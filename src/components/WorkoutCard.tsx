import { ArrowUpRight, Clock3, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { WorkoutPlan } from '../types'
import { CATEGORY_STYLE, cn } from '../lib/utils'

interface WorkoutCardProps {
  plan: WorkoutPlan
  exerciseCount: number
  delay?: number
}

export function WorkoutCard({ plan, exerciseCount, delay = 0 }: WorkoutCardProps) {
  const style = CATEGORY_STYLE[plan.category]
  const isRest = plan.category === 'Rest Day'
  const isRecovery = plan.category === 'Active Recovery'
  const dark = plan.category === 'Core' || isRecovery

  return (
    <article
      className="group relative animate-riseIn overflow-hidden rounded-card shadow-card"
      style={{
        animationDelay: `${delay}ms`,
        background: style.bg,
        color: style.text,
      }}
    >
      <div className="absolute inset-y-0 right-0 w-[54%]">
        <img
          src={plan.image_url}
          alt={`${plan.workout_name} demonstration`}
          className="fade-mask-r h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${style.bg} 0%, ${style.bg}00 55%)`,
            mixBlendMode: 'multiply',
            opacity: dark ? 0.25 : 0,
          }}
        />
      </div>

      <div className="relative flex min-h-[186px] flex-col justify-between p-5">
        <div className="max-w-[62%]">
          <div className="flex items-center gap-2">
            <span
              className="label rounded-pill px-2.5 py-1"
              style={{ background: dark ? 'rgba(26,17,64,0.12)' : 'rgba(255,255,255,0.24)' }}
            >
              {plan.category}
            </span>
            <span className="label opacity-55">{plan.intensity}</span>
          </div>

          <h3 className="mt-3 text-[22px] font-semibold uppercase leading-[1.05] tracking-[-0.01em]">
            {plan.workout_name.replace(' Workout', '')}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium opacity-80">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={13} /> {isRest ? 'Full recovery' : `${plan.duration} min`}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers size={13} /> {isRest ? '—' : `${exerciseCount} exercises`}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.08em] opacity-55">
            {plan.target_muscles.join(' / ')}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between">
          {isRest ? (
            <span className="rounded-pill bg-black/10 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em]">
              Scheduled rest
            </span>
          ) : (
            <Link
              to={`/workout/${plan.id}`}
              className={cn(
                'press inline-flex items-center gap-2 rounded-pill px-4 py-2.5 font-display text-[12px] font-semibold uppercase tracking-[0.1em] shadow-sm',
                dark || isRecovery ? 'bg-ink text-white' : 'bg-white text-ink',
              )}
            >
              Start workout
              <ArrowUpRight size={14} strokeWidth={2.6} />
            </Link>
          )}
          <span className="hidden text-[11px] font-medium tabular-nums opacity-60 sm:block">
            {isRest ? 'Adapt' : `${plan.sets} × ${plan.reps}`}
          </span>
        </div>
      </div>
    </article>
  )
}
