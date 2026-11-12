import { Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { DayName, Exercise, FitnessGoal, WorkoutCategory, WorkoutPlan } from '../types'
import { CATEGORY_STYLE, WEEK_ORDER, WORKOUT_CATEGORIES, cn, uid } from '../lib/utils'
import { PrimaryButton, SelectField, Sheet, TextField } from './ui'

const GOALS: FitnessGoal[] = [
  'Build muscle',
  'Lose fat',
  'Get stronger',
  'Improve endurance',
  'Stay consistent',
  'Mobility',
]

const FOCUS: Record<WorkoutCategory, Exercise['category'][]> = {
  'Lower Body': ['Legs', 'Glutes'],
  'Upper Body': ['Chest', 'Back', 'Shoulders', 'Arms'],
  Core: ['Abs'],
  Cardio: ['Cardio'],
  'Full Body': ['Full Body', 'Legs', 'Back'],
  'Active Recovery': ['Full Body'],
  'Rest Day': [],
}

interface PlanFormProps {
  open: boolean
  onClose: () => void
  plan?: WorkoutPlan | null
  defaultDay?: DayName
  exercises: Exercise[]
  userId: string
  onSave: (plan: WorkoutPlan) => void
  onDelete?: (planId: string) => void
}

export function PlanForm({
  open,
  onClose,
  plan,
  defaultDay = 'Monday',
  exercises,
  userId,
  onSave,
  onDelete,
}: PlanFormProps) {
  const [name, setName] = useState('')
  const [day, setDay] = useState<DayName>(defaultDay)
  const [category, setCategory] = useState<WorkoutCategory>('Lower Body')
  const [duration, setDuration] = useState(30)
  const [goal, setGoal] = useState<FitnessGoal>('Build muscle')
  const [sets, setSets] = useState(4)
  const [reps, setReps] = useState(10)
  const [rest, setRest] = useState(60)
  const [note, setNote] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (plan) {
      setName(plan.workout_name)
      setDay(plan.scheduled_day)
      setCategory(plan.category)
      setDuration(plan.duration)
      setGoal(plan.goal)
      setSets(plan.sets)
      setReps(plan.reps)
      setRest(plan.rest_seconds)
      setNote(plan.note)
      setSelected(plan.exercise_ids)
    } else {
      setName('')
      setDay(defaultDay)
      setCategory('Lower Body')
      setDuration(30)
      setGoal('Build muscle')
      setSets(4)
      setReps(10)
      setRest(60)
      setNote('')
      setSelected([])
    }
    setError('')
  }, [open, plan, defaultDay])

  const focusCategories = FOCUS[category]
  const options = useMemo(
    () => exercises.filter((exercise) => focusCategories.includes(exercise.category)),
    [exercises, focusCategories],
  )

  const isRest = category === 'Rest Day'

  function toggleExercise(id: string) {
    setSelected((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    )
  }

  function handleSave() {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Give the session a name — "Heavy Lower", "Push Day", anything you will recognise.')
      return
    }
    if (!isRest && selected.length === 0) {
      setError('Pick at least one exercise, or set the category to Rest Day.')
      return
    }

    const picked = exercises.filter((exercise) => selected.includes(exercise.id))
    const muscles = Array.from(
      new Set(picked.flatMap((exercise) => exercise.target_muscles)),
    ).slice(0, 4)

    const nextPlan: WorkoutPlan = {
      id: plan?.id ?? uid('plan'),
      user_id: userId,
      workout_name: trimmed,
      category,
      duration: isRest ? 0 : duration,
      scheduled_day: day,
      exercise_ids: isRest ? [] : selected,
      target_muscles: muscles.length ? muscles : ['Recovery'],
      sets: isRest ? 0 : sets,
      reps: isRest ? 0 : reps,
      rest_seconds: isRest ? 0 : rest,
      goal,
      image_url: picked[0]?.image_url ?? plan?.image_url ?? '/images/flatlay.jpg',
      accent: CATEGORY_STYLE[category].accent,
      intensity: plan?.intensity ?? 'Intermediate',
      note: note.trim() || (isRest ? 'Walk, eat protein, sleep. Adaptation happens today.' : ''),
    }
    onSave(nextPlan)
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={plan ? 'Edit session' : 'New session'}
      subtitle="Programme the week the way you will actually train it."
      footer={
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleSave}>{plan ? 'Save changes' : 'Add to programme'}</PrimaryButton>
          {plan && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(plan.id)
                onClose()
              }}
              className="press flex w-full items-center justify-center gap-2 rounded-pill border border-blush/20 bg-blush/[0.08] py-3 font-display text-[12px] font-semibold uppercase tracking-[0.1em] text-blush"
            >
              <Trash2 size={14} /> Delete session
            </button>
          )}
        </div>
      }
    >
      <TextField label="Session name" value={name} onChange={setName} placeholder="Heavy Lower Body" />

      <div>
        <span className="field-label">Day</span>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {WEEK_ORDER.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDay(option)}
              className={cn('chip press w-[46px] shrink-0 justify-center px-0 text-[11px]', day === option && 'chip-active')}
            >
              {option.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="field-label">Category</span>
        <div className="flex flex-wrap gap-1.5">
          {[...WORKOUT_CATEGORIES, 'Rest Day' as WorkoutCategory].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setCategory(option)
                setSelected([])
              }}
              className={cn('chip press', category === option && 'chip-active')}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {!isRest && (
        <>
          <div>
            <span className="field-label">Duration · {duration} min</span>
            <div className="flex items-center gap-2">
              {[15, 20, 30, 45, 60].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDuration(value)}
                  className={cn('chip press flex-1 justify-center px-0', duration === value && 'chip-active')}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <TextField label="Sets" value={sets} onChange={(value) => setSets(Number(value) || 0)} type="number" min={1} max={10} />
            <TextField label="Reps" value={reps} onChange={(value) => setReps(Number(value) || 0)} type="number" min={1} max={50} />
            <TextField
              label="Rest"
              value={rest}
              onChange={(value) => setRest(Number(value) || 0)}
              type="number"
              min={0}
              max={300}
              suffix="sec"
            />
          </div>

          <SelectField label="Goal" value={goal} options={GOALS} onChange={(value) => setGoal(value as FitnessGoal)} />

          <div>
            <span className="field-label">
              Exercises · {selected.length} selected
            </span>
            <div className="max-h-[240px] space-y-1.5 overflow-y-auto rounded-2xl border border-white/[0.06] bg-black/20 p-2">
              {options.map((exercise) => {
                const active = selected.includes(exercise.id)
                return (
                  <button
                    key={exercise.id}
                    type="button"
                    onClick={() => toggleExercise(exercise.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors',
                      active ? 'bg-lime/[0.12]' : 'hover:bg-white/[0.04]',
                    )}
                  >
                    <img src={exercise.image_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[13px] font-medium text-chalk">
                        {exercise.name}
                      </span>
                      <span className="block text-[10.5px] text-white/35">
                        {exercise.category} · {exercise.recommended_sets} × {exercise.recommended_reps}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px]',
                        active ? 'border-lime bg-lime text-ink' : 'border-white/20 text-transparent',
                      )}
                    >
                      ✓
                    </span>
                  </button>
                )
              })}
              {options.length === 0 && (
                <p className="px-2 py-4 text-center text-[12px] text-white/35">
                  No exercises in this category yet.
                </p>
              )}
            </div>
          </div>

          <label className="block">
            <span className="field-label">Coach note</span>
            <textarea
              className="field min-h-[76px] resize-none"
              value={note}
              placeholder="Leave two reps in reserve on the last set."
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
        </>
      )}

      {isRest && (
        <p className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 text-[12px] leading-relaxed text-white/50">
          Rest days are programmed, not accidental. This day will show as scheduled recovery on the
          dashboard and will not count toward the weekly session target.
        </p>
      )}

      {error && <p className="text-[12px] leading-snug text-blush">{error}</p>}
    </Sheet>
  )
}
