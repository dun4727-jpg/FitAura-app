import { CalendarDays, ChevronRight, Clock3, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useApp } from '../store/AppContext'
import { PlanForm } from '../components/PlanForm'
import { Screen, SectionHeader } from '../components/ui'
import { CATEGORY_STYLE, WEEK_ORDER, cn, formatHours } from '../lib/utils'
import type { DayName, WorkoutPlan } from '../types'

export function Planner() {
  const { db, user, upsertPlan, deletePlan, showToast } = useApp()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<WorkoutPlan | null>(null)
  const [targetDay, setTargetDay] = useState<DayName>('Monday')

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as DayName

  const planForDay = (day: DayName) =>
    db.workout_plans.find((plan) => plan.scheduled_day === day) ?? null

  const summary = useMemo(() => {
    const trainingDays = db.workout_plans.filter((plan) => plan.category !== 'Rest Day')
    const restDays = db.workout_plans.filter((plan) => plan.category === 'Rest Day')
    return {
      sessions: trainingDays.length,
      minutes: trainingDays.reduce((sum, plan) => sum + plan.duration, 0),
      rest: restDays.length,
      exercises: trainingDays.reduce((sum, plan) => sum + plan.exercise_ids.length, 0),
    }
  }, [db.workout_plans])

  function openCreate(day: DayName) {
    setEditing(null)
    setTargetDay(day)
    setFormOpen(true)
  }

  function openEdit(plan: WorkoutPlan) {
    setEditing(plan)
    setTargetDay(plan.scheduled_day)
    setFormOpen(true)
  }

  function handleSave(plan: WorkoutPlan) {
    // One session per day keeps the calendar honest.
    db.workout_plans
      .filter((existing) => existing.scheduled_day === plan.scheduled_day && existing.id !== plan.id)
      .forEach((existing) => deletePlan(existing.id))
    upsertPlan(plan)
    showToast(`${plan.workout_name} saved to ${plan.scheduled_day}`)
  }

  return (
    <>
      <Screen>
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="label text-white/35">Programme</p>
            <h1 className="mt-1 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
              Planner
            </h1>
            <p className="mt-2 max-w-[240px] text-[12px] leading-snug text-white/40">
              Seven days, one programme. Change a day and the dashboard follows.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreate(todayName)}
            className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime text-ink shadow-lime"
            aria-label="Create a session"
          >
            <Plus size={19} strokeWidth={2.6} />
          </button>
        </header>

        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {[
            { label: 'Sessions', value: summary.sessions },
            { label: 'Weekly load', value: formatHours(summary.minutes) },
            { label: 'Rest days', value: summary.rest },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[20px] border border-white/[0.06] bg-surface p-3.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/30">
                {stat.label}
              </p>
              <p className="mt-1.5 font-display text-[19px] font-semibold leading-none tnum">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-7">
          <SectionHeader
            title="Your week"
            kicker="Tap a day to edit"
            action={
              <span className="flex items-center gap-1.5 text-[11px] text-white/30">
                <CalendarDays size={13} /> {summary.exercises} exercises
              </span>
            }
          />

          <div className="space-y-2.5">
            {WEEK_ORDER.map((day, index) => {
              const plan = planForDay(day)
              const style = plan ? CATEGORY_STYLE[plan.category] : null
              const isToday = day === todayName
              const isRest = plan?.category === 'Rest Day'

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => (plan ? openEdit(plan) : openCreate(day))}
                  className={cn(
                    'press flex w-full animate-riseIn items-center gap-3.5 rounded-[22px] border p-3.5 text-left transition-colors',
                    isToday
                      ? 'border-lime/30 bg-lime/[0.06]'
                      : 'border-white/[0.06] bg-surface hover:bg-raised',
                  )}
                  style={{ animationDelay: `${index * 35}ms` }}
                >
                  <div className="w-[42px] shrink-0 text-center">
                    <p className={cn('label', isToday ? 'text-lime' : 'text-white/30')}>
                      {day.slice(0, 3)}
                    </p>
                    {isToday && <p className="mt-1 text-[9px] font-semibold text-lime/70">TODAY</p>}
                  </div>

                  {plan ? (
                    <>
                      <span
                        className="h-9 w-1 shrink-0 rounded-full"
                        style={{ background: style?.dot }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[14.5px] font-medium text-chalk">
                          {plan.workout_name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-2 text-[10.5px] text-white/35">
                          <span>{plan.category}</span>
                          {!isRest && (
                            <>
                              <span className="text-white/15">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock3 size={10} /> {plan.duration}m
                              </span>
                              <span className="text-white/15">·</span>
                              <span>{plan.exercise_ids.length} ex</span>
                            </>
                          )}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-1 items-center gap-2 text-[12.5px] text-white/35">
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-dashed border-white/20">
                        <Plus size={13} />
                      </span>
                      Add a session
                    </div>
                  )}

                  <ChevronRight size={16} className="shrink-0 text-white/20" />
                </button>
              )
            })}
          </div>
        </section>

        <div className="mt-5 flex items-start gap-3 rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-4">
          <Sparkles size={15} className="mt-0.5 shrink-0 text-lime" />
          <p className="text-[11.5px] leading-relaxed text-white/45">
            {user.fitness_goal === 'Mobility'
              ? 'You are training for mobility: keep at least three recovery days and never chase load on a stretch.'
              : `Your programme totals ${formatHours(summary.minutes)} this week. Change one variable at a time — volume first, then load.`}
          </p>
        </div>
      </Screen>

      <PlanForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        plan={editing}
        defaultDay={targetDay}
        exercises={db.exercises}
        userId={user.id}
        onSave={handleSave}
        onDelete={(planId) => {
          deletePlan(planId)
          showToast('Session removed from the week')
        }}
      />
    </>
  )
}
