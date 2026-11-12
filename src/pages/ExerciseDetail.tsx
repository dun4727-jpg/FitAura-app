import { ArrowLeft, Check, Clock3, Layers, Plus, Repeat } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { PrimaryButton, Screen, Sheet } from '../components/ui'
import { cn } from '../lib/utils'

export function ExerciseDetail() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const navigate = useNavigate()
  const { db, upsertPlan, showToast } = useApp()
  const [pickerOpen, setPickerOpen] = useState(false)

  const exercise = db.exercises.find((item) => item.id === exerciseId)
  const eligiblePlans = useMemo(
    () => db.workout_plans.filter((plan) => plan.category !== 'Rest Day'),
    [db.workout_plans],
  )

  if (!exercise) {
    return (
      <Screen>
        <p className="font-display text-lg">Exercise not found</p>
        <button type="button" onClick={() => navigate('/library')} className="mt-4 text-lime underline">
          Back to library
        </button>
      </Screen>
    )
  }

  function addToPlan(planId: string) {
    const plan = db.workout_plans.find((item) => item.id === planId)
    if (!plan) return
    if (plan.exercise_ids.includes(exercise!.id)) {
      showToast(`${exercise!.name} is already in ${plan.workout_name}`)
      setPickerOpen(false)
      return
    }
    upsertPlan({
      ...plan,
      exercise_ids: [...plan.exercise_ids, exercise!.id],
      target_muscles: Array.from(
        new Set([...plan.target_muscles, ...exercise!.target_muscles]),
      ).slice(0, 4),
    })
    showToast(`Added to ${plan.workout_name}`)
    setPickerOpen(false)
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[480px]">
        <div className="relative h-[340px]">
          <img
            src={exercise.image_url}
            alt={`${exercise.name} demonstration`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink" />
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="press absolute left-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-white/80 backdrop-blur-md"
            aria-label="Back"
          >
            <ArrowLeft size={17} />
          </button>
          <div className="absolute inset-x-5 bottom-4">
            <div className="flex items-center gap-2">
              <span className="label rounded-pill bg-lime px-2.5 py-1 text-ink">{exercise.category}</span>
              <span className="label rounded-pill border border-white/20 bg-black/40 px-2.5 py-1 text-white/70 backdrop-blur-sm">
                {exercise.difficulty}
              </span>
            </div>
            <h1 className="mt-3 font-display text-[30px] font-semibold leading-[0.98] tracking-[-0.03em] text-white">
              {exercise.name}
            </h1>
          </div>
        </div>

        <div className="px-5 pb-36">
          <div className="grid grid-cols-4 gap-2 rounded-[22px] border border-white/[0.06] bg-surface p-3">
            {[
              { icon: Layers, label: 'Sets', value: exercise.recommended_sets },
              { icon: Repeat, label: 'Reps', value: exercise.recommended_reps },
              { icon: Clock3, label: 'Rest', value: `${exercise.rest_seconds}s` },
              { icon: Check, label: 'Level', value: exercise.difficulty.slice(0, 3) },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon size={13} className="mx-auto text-white/25" />
                <p className="mt-1.5 font-display text-[14px] font-semibold leading-none text-chalk tnum">
                  {stat.value}
                </p>
                <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-white/30">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[13px] leading-relaxed text-white/60">{exercise.description}</p>

          <div className="mt-5">
            <p className="label mb-2.5 text-white/35">Target muscles</p>
            <div className="flex flex-wrap gap-1.5">
              {exercise.target_muscles.map((muscle) => (
                <span
                  key={muscle}
                  className="rounded-pill border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] font-medium text-white/65"
                >
                  {muscle}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="label mb-3 text-white/35">How to do it</p>
            <ol className="space-y-3">
              {exercise.instructions.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime/15 font-display text-[10.5px] font-semibold text-lime">
                    {index + 1}
                  </span>
                  <span className="text-[12.5px] leading-relaxed text-white/60">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-4">
            <p className="label text-white/35">Load it right</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-white/50">
              Pick a weight where the last two reps are hard but technically clean. At{' '}
              {exercise.rest_seconds}s rest you should feel ready for the next set, not fresh.
            </p>
          </div>

          <div className="mt-5">
            <PrimaryButton onClick={() => setPickerOpen(true)}>
              <Plus size={15} /> Add to a plan
            </PrimaryButton>
          </div>
        </div>
      </div>

      <Sheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add to a session"
        subtitle="The movement is appended to the end of that day's session."
      >
        <div className="space-y-2">
          {eligiblePlans.map((plan) => {
            const already = plan.exercise_ids.includes(exercise.id)
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => addToPlan(plan.id)}
                className={cn(
                  'press flex w-full items-center gap-3 rounded-[18px] border border-white/[0.06] p-3 text-left',
                  already ? 'bg-lime/[0.06]' : 'bg-white/[0.02]',
                )}
              >
                <img src={plan.image_url} alt="" className="h-10 w-10 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[13.5px] font-medium text-chalk">
                    {plan.workout_name}
                  </span>
                  <span className="block text-[10.5px] text-white/35">
                    {plan.scheduled_day} · {plan.duration}m · {plan.exercise_ids.length} exercises
                  </span>
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-lime">
                  {already ? 'Added' : 'Add'}
                </span>
              </button>
            )
          })}
        </div>
      </Sheet>
    </>
  )
}
