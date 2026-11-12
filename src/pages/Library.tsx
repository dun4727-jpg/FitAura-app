import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useApp } from '../store/AppContext'
import { ExerciseCard } from '../components/ExerciseCard'
import { Screen } from '../components/ui'
import { MUSCLE_CATEGORIES, cn } from '../lib/utils'
import type { Difficulty } from '../types'

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced']

export function Library() {
  const { db } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | (typeof MUSCLE_CATEGORIES)[number]>('All')
  const [difficulty, setDifficulty] = useState<'Any' | Difficulty>('Any')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return db.exercises.filter((exercise) => {
      const matchesCategory = category === 'All' || exercise.category === category
      const matchesDifficulty = difficulty === 'Any' || exercise.difficulty === difficulty
      const matchesQuery =
        !needle ||
        exercise.name.toLowerCase().includes(needle) ||
        exercise.category.toLowerCase().includes(needle) ||
        exercise.target_muscles.some((muscle) => muscle.toLowerCase().includes(needle))
      return matchesCategory && matchesDifficulty && matchesQuery
    })
  }, [db.exercises, query, category, difficulty])

  const activeFilters = (category !== 'All' ? 1 : 0) + (difficulty !== 'Any' ? 1 : 0)

  return (
    <Screen>
      <header>
        <p className="label text-white/35">Movement library</p>
        <h1 className="mt-1 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
          Workouts
        </h1>
      </header>

      <div className="relative mt-4 overflow-hidden rounded-card border border-white/[0.06]">
        <img
          src="/images/dumbbell-rack.jpg"
          alt="Dumbbell rack in a training studio"
          className="h-[92px] w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-between px-4">
          <div>
            <p className="font-display text-[15px] font-medium text-chalk">
              {db.exercises.length} movements. Nine categories.
            </p>
            <p className="mt-0.5 text-[11px] text-white/40">Every one with a photo and a coaching cue.</p>
          </div>
          <span className="label rounded-pill bg-lime px-2.5 py-1 text-ink">Library</span>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search squat, glutes, pull…"
            className="field pl-11 pr-10 text-[13.5px]"
            aria-label="Search exercises"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((previous) => !previous)}
          className={cn(
            'press relative grid h-[46px] w-[46px] place-items-center rounded-2xl border',
            filtersOpen || activeFilters
              ? 'border-lime/40 bg-lime/10 text-lime'
              : 'border-white/10 bg-white/[0.04] text-white/50',
          )}
          aria-label="Filters"
        >
          <SlidersHorizontal size={16} />
          {activeFilters > 0 && (
            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-lime text-[9px] font-bold text-ink">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      <div className="no-scrollbar -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5">
        {(['All', ...MUSCLE_CATEGORIES] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setCategory(option)}
            className={cn('chip press', category === option && 'chip-active')}
          >
            {option}
          </button>
        ))}
      </div>

      {filtersOpen && (
        <div className="mt-3 animate-riseIn rounded-2xl border border-white/[0.06] bg-surface p-3">
          <p className="field-label">Difficulty</p>
          <div className="flex flex-wrap gap-1.5">
            {(['Any', ...DIFFICULTIES] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDifficulty(option)}
                className={cn('chip press', difficulty === option && 'chip-active')}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30">
        {results.length} {results.length === 1 ? 'movement' : 'movements'}
        {category !== 'All' && ` · ${category}`}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {results.map((exercise, index) => (
          <ExerciseCard key={exercise.id} exercise={exercise} delay={Math.min(index, 8) * 35} />
        ))}
      </div>

      {results.length === 0 && (
        <div className="mt-6 rounded-card border border-dashed border-white/10 bg-white/[0.02] p-8 text-center">
          <p className="font-display text-[15px] text-chalk">Nothing matches that yet</p>
          <p className="mx-auto mt-1.5 max-w-[260px] text-[12px] leading-snug text-white/40">
            Try a muscle group instead of a movement name, or clear the filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('All')
              setDifficulty('Any')
            }}
            className="press mt-4 rounded-pill bg-white px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
          >
            Reset filters
          </button>
        </div>
      )}
    </Screen>
  )
}
