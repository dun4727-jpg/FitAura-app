import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Exercise } from '../types'
import { cn } from '../lib/utils'

const DIFFICULTY_TONE: Record<Exercise['difficulty'], string> = {
  Beginner: 'bg-lime/15 text-lime',
  Intermediate: 'bg-lav/15 text-lav',
  Advanced: 'bg-blush/15 text-blush',
}

export function ExerciseCard({ exercise, delay = 0 }: { exercise: Exercise; delay?: number }) {
  return (
    <Link
      to={`/library/${exercise.id}`}
      className="group relative animate-riseIn overflow-hidden rounded-[24px] border border-white/[0.06] bg-surface shadow-card"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative h-[132px] overflow-hidden">
        <img
          src={exercise.image_url}
          alt={`${exercise.name} demonstration`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <span
          className={cn(
            'absolute left-3 top-3 rounded-pill px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm',
            DIFFICULTY_TONE[exercise.difficulty],
          )}
        >
          {exercise.difficulty}
        </span>
        <span className="absolute bottom-3 left-3 right-9 font-display text-[14.5px] font-semibold leading-tight text-white">
          {exercise.name}
        </span>
        <span className="absolute bottom-3 right-3 grid h-6 w-6 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm">
          <ArrowUpRight size={13} strokeWidth={2.4} />
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <p className="truncate text-[10.5px] font-medium uppercase tracking-[0.08em] text-white/35">
          {exercise.target_muscles.slice(0, 2).join(' · ')}
        </p>
        <p className="shrink-0 font-display text-[11px] font-medium text-white/55 tnum">
          {exercise.recommended_sets} × {exercise.recommended_reps}
        </p>
      </div>
    </Link>
  )
}
