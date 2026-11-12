import { Bell, ChevronRight, Flame, Play, Sparkles, Timer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { getTodaySnapshot, weeklyGoalProgress } from '../lib/metrics'
import { PLAN_TABS, cn } from '../lib/utils'
import { ProgressRing } from '../components/ProgressRing'
import { WorkoutCard } from '../components/WorkoutCard'
import { WeekStrip } from '../components/WeekStrip'
import { Screen, SectionHeader, Chip, Sheet } from '../components/ui'

export function Dashboard() {
  const { db, user } = useApp()
  const [tab, setTab] = useState<(typeof PLAN_TABS)[number]>('All Workouts')
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const today = useMemo(() => getTodaySnapshot(db), [db])
  const weekly = useMemo(() => weeklyGoalProgress(db.workout_sessions, 5), [db.workout_sessions])

  const plans = useMemo(() => {
    const visible = db.workout_plans.filter((plan) => plan.category !== 'Rest Day')
    if (tab === 'All Workouts') return visible
    return visible.filter((plan) => plan.category === tab)
  }, [db.workout_plans, tab])

  const firstName = user.name.split(' ')[0]
  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
  const plan = today.plan
  const isRest = today.isRestDay || !plan || plan.category === 'Rest Day'
  const exerciseCount = plan?.exercise_ids.length ?? 0

  const notifications = useMemo(() => {
    const items: Array<{ title: string; body: string; tone: 'lime' | 'lav' | 'blush' }> = []
    if (plan && !isRest && today.percent < 100) {
      items.push({
        title: `${plan.workout_name} is ${today.percent}% done`,
        body: `${today.exercisesDone} of ${exerciseCount} exercises logged today. Pick it back up when you are ready.`,
        tone: 'lime',
      })
    }
    items.push({
      title: `${today.streak}-day training streak`,
      body:
        today.streak >= 3
          ? 'Consistency is doing the work. One session today keeps the run alive.'
          : 'Two sessions in a row is where the habit starts. Today counts double.',
      tone: 'lav',
    })
    items.push({
      title: `Week: ${weekly.done} of ${weekly.target} sessions`,
      body:
        weekly.done >= weekly.target
          ? 'Weekly target hit. Extra sessions are a bonus, not a debt.'
          : `${weekly.target - weekly.done} more session${weekly.target - weekly.done === 1 ? '' : 's'} to close the week.`,
      tone: 'blush',
    })
    return items
  }, [plan, isRest, today.percent, today.exercisesDone, today.streak, exerciseCount, weekly])

  return (
    <>
      <Screen className="pt-5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={user.profile_photo}
                alt={user.name}
                className="h-12 w-12 rounded-full object-cover ring-2 ring-lime/70 ring-offset-2 ring-offset-ink"
              />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ink bg-lime" />
            </div>
            <div>
              <p className="label text-white/35">Hi, {firstName}</p>
              <p className="mt-0.5 font-display text-[15px] font-medium text-chalk">
                {user.fitness_level}
                <span className="mx-1.5 text-white/20">/</span>
                <span className="text-white/45">{user.fitness_goal}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            className="press relative grid h-11 w-11 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-white/70"
            aria-label="Notifications"
          >
            <Bell size={17} />
            {notifications.length > 0 && (
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_8px_rgba(216,255,62,0.9)]" />
            )}
          </button>
        </header>

        {/* Today's progress slab — the one loud surface on the screen. */}
        <section className="relative mt-6 animate-riseIn overflow-hidden rounded-slab bg-lime p-5 text-ink shadow-lime">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full opacity-[0.14]"
            style={{ background: 'radial-gradient(circle, #0A0A0B 0%, transparent 70%)' }}
          />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="label opacity-55">{todayLabel} · Today</p>
              <h1 className="mt-1.5 font-display text-[28px] font-semibold leading-[0.95] tracking-[-0.03em]">
                {isRest ? 'Rest Day' : plan?.category}
              </h1>
              <p className="mt-2 truncate text-[12px] font-medium opacity-65">
                {isRest ? 'Sleep, walk, eat. Adaptation happens today.' : plan?.workout_name}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white p-1.5 shadow-[0_10px_24px_-14px_rgba(10,10,11,0.6)]">
              <ProgressRing
                value={isRest ? weekly.percent : today.percent}
                size={78}
                stroke={7}
                color="#0A0A0B"
                track="rgba(10,10,11,0.10)"
              >
                <div className="flex flex-col items-center leading-none">
                  <span className="font-display text-[20px] font-semibold tnum">
                    {isRest ? weekly.percent : today.percent}%
                  </span>
                  <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] opacity-45">
                    {isRest ? 'week' : 'done'}
                  </span>
                </div>
              </ProgressRing>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-ink/15">
            <div className="pr-3">
              <p className="label opacity-45">{isRest ? 'Week' : 'Active'}</p>
              <p className="mt-1 font-display text-[19px] font-semibold tnum">
                {isRest ? weekly.done : today.minutes}
                <span className="ml-1 text-[10px] font-medium uppercase tracking-[0.1em] opacity-55">
                  {isRest ? 'sessions' : 'min'}
                </span>
              </p>
            </div>
            <div className="px-3">
              <p className="label opacity-45">Calories</p>
              <p className="mt-1 font-display text-[19px] font-semibold tnum">{today.calories}</p>
            </div>
            <div className="pl-3">
              <p className="label opacity-45">Exercises</p>
              <p className="mt-1 font-display text-[19px] font-semibold tnum">
                {today.exercisesDone}
                <span className="opacity-45">/{exerciseCount || 0}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-ink/10 pt-4">
            <img
              src={plan?.image_url ?? '/images/flatlay.jpg'}
              alt="Today's session"
              className="h-11 w-11 rounded-[14px] object-cover ring-1 ring-ink/10"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-45">
                {isRest ? 'Recovery focus' : today.minutes > 0 ? 'Resume where you left off' : 'Ready when you are'}
              </p>
              <p className="truncate font-display text-[13px] font-medium opacity-80">
                {isRest
                  ? 'Next session: Monday · Lower Body'
                  : `${plan?.duration} min · ${plan?.target_muscles.slice(0, 2).join(' / ')}`}
              </p>
            </div>
            {plan && !isRest ? (
              <Link
                to={`/workout/${plan.id}`}
                className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-lime"
                aria-label="Start today's workout"
              >
                <Play size={16} fill="currentColor" />
              </Link>
            ) : (
              <Link
                to="/planner"
                className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-lime"
                aria-label="Open planner"
              >
                <ChevronRight size={17} />
              </Link>
            )}
          </div>
        </section>

        {plan?.note && !isRest && (
          <div className="mt-3 flex items-start gap-3 rounded-[20px] border border-white/[0.06] bg-white/[0.03] p-3.5">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-lime" />
            <p className="text-[12px] leading-snug text-white/55">{plan.note}</p>
          </div>
        )}

        <section className="mt-6">
          <SectionHeader
            title="This week"
            kicker="Your rhythm"
            action={
              <Link
                to="/planner"
                className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40"
              >
                Edit <ChevronRight size={13} />
              </Link>
            }
          />
          <WeekStrip plans={db.workout_plans} />
        </section>

        <section className="mt-7">
          <SectionHeader
            title="Your plan"
            kicker={`${plans.length} sessions ready`}
            action={
              <div className="flex items-center gap-3 text-[11px] font-medium text-white/35">
                <span className="inline-flex items-center gap-1">
                  <Timer size={12} /> {db.workout_plans.reduce((sum, item) => sum + item.duration, 0)}m
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame size={12} /> {today.streak}d
                </span>
              </div>
            }
          />

          <div className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">
            {PLAN_TABS.map((option) => (
              <Chip key={option} active={tab === option} onClick={() => setTab(option)}>
                {option === 'All Workouts' ? 'All Workouts' : option}
              </Chip>
            ))}
          </div>

          <div className={cn('space-y-3.5')}>
            {plans.map((item, index) => (
              <WorkoutCard
                key={item.id}
                plan={item}
                exerciseCount={item.exercise_ids.length}
                delay={index * 45}
              />
            ))}
          </div>

          {plans.length === 0 && (
            <div className="rounded-card border border-dashed border-white/10 bg-white/[0.02] p-6 text-center">
              <p className="font-display text-[15px] text-chalk">No {tab.toLowerCase()} session yet</p>
              <p className="mx-auto mt-1.5 max-w-[240px] text-[12px] leading-snug text-white/40">
                Build one in the planner — pick the day, the muscles and the duration.
              </p>
              <Link
                to="/planner"
                className="press mt-4 inline-flex rounded-pill bg-white px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
              >
                Open planner
              </Link>
            </div>
          )}
        </section>
      </Screen>

      <Sheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notifications"
        subtitle="Everything the app would ping you about, in one place."
      >
        {notifications.map((item) => (
          <div
            key={item.title}
            className="flex gap-3 rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-4"
          >
            <span
              className={cn(
                'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                item.tone === 'lime' && 'bg-lime',
                item.tone === 'lav' && 'bg-lav',
                item.tone === 'blush' && 'bg-blush',
              )}
            />
            <div>
              <p className="font-display text-[13.5px] font-medium text-chalk">{item.title}</p>
              <p className="mt-1 text-[12px] leading-snug text-white/40">{item.body}</p>
            </div>
          </div>
        ))}
        <Link
          to="/profile"
          onClick={() => setNotificationsOpen(false)}
          className="press flex items-center justify-between rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-4 text-[13px] text-white/60"
        >
          Manage reminders
          <ChevronRight size={15} />
        </Link>
      </Sheet>
    </>
  )
}
