import { ChevronRight, Flame, Plus, TrendingDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../store/AppContext'
import { ProgressRing } from '../components/ProgressRing'
import { PrimaryButton, Screen, SectionHeader, Sheet, StatTile, TextField } from '../components/ui'
import {
  currentStreak,
  dailySeries,
  lastNDaysAverageWeight,
  monthlySeries,
  totalsFor,
  weeklyGoalProgress,
  weightTrend,
} from '../lib/metrics'
import { CATEGORY_STYLE, cn, displayWeight, formatHours, weightUnit } from '../lib/utils'

type Range = 'Weekly' | 'Monthly'

export function Progress() {
  const { db, user, logWeight, showToast } = useApp()
  const [range, setRange] = useState<Range>('Weekly')
  const [weightOpen, setWeightOpen] = useState(false)
  const [weightInput, setWeightInput] = useState(String(displayWeight(user.weight, user.units)))

  const sessions = db.workout_sessions

  const weekly = useMemo(() => dailySeries(sessions, 7), [sessions])
  const monthly = useMemo(() => monthlySeries(sessions, 6), [sessions])

  const scopedSessions = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - (range === 'Weekly' ? 7 : 30))
    return sessions.filter((session) => new Date(session.start_time) >= cutoff)
  }, [sessions, range])

  const totals = useMemo(() => totalsFor(scopedSessions), [scopedSessions])
  const allTotals = useMemo(() => totalsFor(sessions), [sessions])
  const goal = useMemo(() => weeklyGoalProgress(sessions, 5), [sessions])
  const unit = weightUnit(user.units)
  const trend = useMemo(
    () =>
      weightTrend(db.weight_logs).map((point) => ({
        ...point,
        weight: displayWeight(point.weight, user.units),
      })),
    [db.weight_logs, user.units],
  )
  const avgWeight = lastNDaysAverageWeight(db.weight_logs, 7) ?? user.weight
  const weightDelta = Math.round((avgWeight - (db.weight_logs[0]?.weight ?? avgWeight)) * 10) / 10
  const displayAvg = displayWeight(avgWeight, user.units)
  const displayDelta = displayWeight(Math.abs(weightDelta), user.units)

  const bars = range === 'Weekly' ? weekly : monthly
  const totalMinutes = bars.reduce((sum, bar) => sum + bar.minutes, 0)

  const streakDays = useMemo(() => {
    const days: Array<{ label: string; trained: boolean }> = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const key = date.toISOString().slice(0, 10)
      days.push({
        label: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
        trained: sessions.some((session) => session.start_time.slice(0, 10) === key),
      })
    }
    return days
  }, [sessions])

  const recent = useMemo(
    () =>
      [...sessions]
        .sort((a, b) => b.start_time.localeCompare(a.start_time))
        .slice(0, 5),
    [sessions],
  )

  function submitWeight() {
    const parsed = Number(weightInput)
    const min = user.units === 'metric' ? 30 : 66
    const max = user.units === 'metric' ? 250 : 550
    if (!parsed || parsed < min || parsed > max) {
      showToast(`Enter a weight between ${min} and ${max} ${unit}`)
      return
    }
    const kg = user.units === 'metric' ? parsed : parsed * 0.45359237
    logWeight(Math.round(kg * 10) / 10)
    showToast(`Weight logged at ${parsed} ${unit}`)
    setWeightOpen(false)
  }

  return (
    <>
      <Screen>
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="label text-white/35">Analytics</p>
            <h1 className="mt-1 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
              Progress
            </h1>
          </div>
          <div className="flex rounded-pill border border-white/[0.08] bg-white/[0.03] p-1">
            {(['Weekly', 'Monthly'] as Range[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRange(option)}
                className={cn(
                  'rounded-pill px-3.5 py-1.5 font-display text-[11.5px] font-medium transition-colors',
                  range === option ? 'bg-white text-ink' : 'text-white/45',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </header>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <StatTile label="Workouts" value={totals.workouts} hint={range === 'Weekly' ? 'last 7 days' : 'last 30 days'} />
          <StatTile label="Hours" value={(totals.minutes / 60).toFixed(1)} hint={`${formatHours(totals.minutes)} total`} />
          <StatTile label="Calories" value={totals.calories} hint="burned" />
        </div>

        <section className="mt-4 rounded-card border border-white/[0.06] bg-surface p-4">
          <div className="mb-1 flex items-end justify-between">
            <div>
              <p className="label text-white/35">{range === 'Weekly' ? 'Last 7 days' : 'Last 6 months'}</p>
              <p className="mt-1 font-display text-[24px] font-semibold leading-none tnum">
                {formatHours(totalMinutes)}
                <span className="ml-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-white/30">
                  trained
                </span>
              </p>
            </div>
            <span className="rounded-pill bg-lime/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-lime">
              {totals.avgMinutes}m avg
            </span>
          </div>

          <div className="mt-3 h-[168px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barCategoryGap="28%">
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8E8E96', fontSize: 10, fontFamily: 'Inter' }}
                />
                <YAxis hide domain={[0, 'dataMax + 12']} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    background: '#0A0A0B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 14,
                    fontSize: 11,
                    fontFamily: 'Inter',
                    color: '#F4F4F2',
                    padding: '8px 12px',
                  }}
                  formatter={(value: number) => [`${value} min`, 'Trained']}
                />
                <Bar dataKey="minutes" radius={[6, 6, 6, 6]} maxBarSize={26} isAnimationActive={false}>
                  {bars.map((bar) => (
                    <Cell key={bar.key} fill={bar.minutes > 0 ? '#D8FF3E' : 'rgba(255,255,255,0.07)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-card border border-white/[0.06] bg-surface p-4">
            <div className="flex items-center gap-1.5 text-lime">
              <Flame size={14} />
              <p className="label text-lime/80">Streak</p>
            </div>
            <p className="mt-2 font-display text-[34px] font-semibold leading-none tnum">
              {currentStreak(sessions)}
              <span className="ml-1 text-[11px] font-medium uppercase tracking-[0.1em] text-white/30">days</span>
            </p>
            <div className="mt-3 flex gap-1">
              {streakDays.map((day, index) => (
                <div key={index} className="flex-1 text-center">
                  <div
                    className={cn(
                      'mx-auto h-1.5 w-full rounded-full',
                      day.trained ? 'bg-lime' : 'bg-white/10',
                    )}
                  />
                  <p className="mt-1.5 text-[8.5px] font-medium text-white/25">{day.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-white/[0.06] bg-surface p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="label text-white/35">Weekly goal</p>
                <p className="mt-2 font-display text-[16px] font-semibold leading-none">
                  {Math.min(goal.done, goal.target)}/{goal.target}
                  <span className="ml-1 text-[10px] font-medium uppercase tracking-[0.1em] text-white/30">
                    sessions
                  </span>
                </p>
              </div>
              <ProgressRing value={goal.percent} size={44} stroke={4} color="#B9A9FF" track="rgba(255,255,255,0.08)">
                <span className="text-[9px] font-semibold text-white/60 tnum">{goal.percent}%</span>
              </ProgressRing>
            </div>
            <p className="mt-3 text-[10.5px] leading-snug text-white/35">
              {goal.done >= goal.target
                ? 'Target hit. Recovery is part of the plan now.'
                : `${goal.target - goal.done} more to close the week.`}
            </p>
          </div>
        </div>

        <section className="mt-4 rounded-card border border-white/[0.06] bg-surface p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="label text-white/35">Body weight</p>
              <p className="mt-1.5 font-display text-[26px] font-semibold leading-none tnum">
                {displayAvg}
                <span className="ml-1 text-[11px] font-medium uppercase tracking-[0.1em] text-white/30">{unit}</span>
              </p>
              <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-white/35">
                <TrendingDown size={11} className={weightDelta <= 0 ? 'text-lime' : 'text-blush'} />
                {weightDelta > 0 ? '+' : ''}
                {displayDelta} {unit} since {new Date(db.weight_logs[0]?.date ?? Date.now()).toLocaleDateString('en-US', { month: 'short' })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWeightInput(String(displayWeight(user.weight, user.units)))
                setWeightOpen(true)
              }}
              className="press flex items-center gap-1.5 rounded-pill border border-white/10 bg-white/[0.04] px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white/60"
            >
              <Plus size={12} /> Log
            </button>
          </div>

          <div className="mt-3 h-[132px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D8FF3E" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#D8FF3E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  tick={{ fill: '#8E8E96', fontSize: 9, fontFamily: 'Inter' }}
                />
                <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{
                    background: '#0A0A0B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 14,
                    fontSize: 11,
                    fontFamily: 'Inter',
                    color: '#F4F4F2',
                    padding: '8px 12px',
                  }}
                  formatter={(value: number) => [`${value} ${unit}`, 'Weight']}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#D8FF3E"
                  strokeWidth={2}
                  fill="url(#weightFill)"
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4, fill: '#D8FF3E', stroke: '#0A0A0B', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="mt-4 rounded-card border border-white/[0.06] bg-surface p-4">
          <p className="label mb-3 text-white/35">Where the time goes</p>
          <div className="space-y-2.5">
            {allTotals.categoryMix.slice(0, 5).map((item) => {
              const percent = Math.round((item.count / Math.max(allTotals.workouts, 1)) * 100)
              return (
                <div key={item.category}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-white/60">{item.category}</span>
                    <span className="text-white/30 tnum">
                      {item.count} · {percent}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${percent}%`, background: CATEGORY_STYLE[item.category].dot }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader
            title="Recent sessions"
            kicker={`${allTotals.workouts} logged all time`}
            action={
              <Link to="/planner" className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/35">
                Plan <ChevronRight size={13} />
              </Link>
            }
          />
          <div className="space-y-2">
            {recent.map((session) => (
              <div
                key={session.id}
                className="flex items-center gap-3 rounded-[20px] border border-white/[0.06] bg-surface p-3"
              >
                <span
                  className="h-9 w-1 shrink-0 rounded-full"
                  style={{ background: CATEGORY_STYLE[session.category].dot }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[13px] font-medium text-chalk">
                    {session.workout_name}
                  </p>
                  <p className="text-[10.5px] text-white/30">
                    {new Date(session.start_time).toLocaleDateString('en-US', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}{' '}
                    · {session.duration_minutes}m · {session.calories_burned} kcal
                  </p>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-pill px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em]',
                    session.completion_status === 'completed'
                      ? 'bg-lime/10 text-lime'
                      : 'bg-white/[0.06] text-white/40',
                  )}
                >
                  {session.completion_status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </Screen>

      <Sheet
        open={weightOpen}
        onClose={() => setWeightOpen(false)}
        title="Log your weight"
        subtitle="One number, once a week. Trends beat single readings."
        footer={<PrimaryButton onClick={submitWeight}>Save reading</PrimaryButton>}
      >
        <TextField
          label="Weight"
          type="number"
          step={0.1}
          value={weightInput}
          onChange={setWeightInput}
          suffix={unit}
        />
        <p className="text-[11.5px] leading-relaxed text-white/40">
          Today's reading replaces any earlier entry for today, so logging twice will not skew the
          trend line.
        </p>
      </Sheet>
    </>
  )
}
