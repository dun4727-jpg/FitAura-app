import { Bell, ChevronRight, Database, Mail, Pencil, RotateCcw, Ruler, Scale, Target, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { PrimaryButton, Screen, SectionHeader, Sheet, TextField, Toggle } from '../components/ui'
import {
  WEEK_ORDER,
  cn,
  displayHeight,
  displayWeight,
  formatHours,
  heightUnit,
  weightUnit,
} from '../lib/utils'
import type { DayName, FitnessGoal, FitnessLevel } from '../types'

const LEVELS: FitnessLevel[] = ['Beginner', 'Intermediate', 'Advanced']
const GOALS: FitnessGoal[] = [
  'Build muscle',
  'Lose fat',
  'Get stronger',
  'Improve endurance',
  'Stay consistent',
  'Mobility',
]

export function Profile() {
  const { user, db, updateUser, updateNotifications, resetEverything, persistence } = useApp()
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [draft, setDraft] = useState(user)

  const totalMinutes = db.workout_sessions.reduce((sum, session) => sum + session.duration_minutes, 0)
  const totalWorkouts = db.workout_sessions.length

  function openDetails() {
    setDraft(user)
    setDetailsOpen(true)
  }

  function saveDetails() {
    updateUser({
      name: draft.name.trim() || user.name,
      email: draft.email,
      profile_photo: draft.profile_photo,
      age: Number(draft.age) || user.age,
      height: Number(draft.height) || user.height,
      weight: Number(draft.weight) || user.weight,
      fitness_level: draft.fitness_level,
      fitness_goal: draft.fitness_goal,
      preferred_duration: Number(draft.preferred_duration) || user.preferred_duration,
      units: draft.units,
    })
    setDetailsOpen(false)
  }

  function toggleReminderDay(day: DayName) {
    const days = user.reminders.days.includes(day)
      ? user.reminders.days.filter((item) => item !== day)
      : [...user.reminders.days, day]
    updateUser({ reminders: { ...user.reminders, days } })
  }

  return (
    <>
      <Screen>
        <header className="flex items-center justify-between">
          <div>
            <p className="label text-white/35">Athlete</p>
            <h1 className="mt-1 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
              Profile
            </h1>
          </div>
          <button
            type="button"
            onClick={openDetails}
            className="press flex items-center gap-1.5 rounded-pill border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white/60"
          >
            <Pencil size={12} /> Edit
          </button>
        </header>

        <section className="relative mt-5 overflow-hidden rounded-slab border border-white/[0.06] bg-surface">
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-lime/10 to-transparent" />
          <div className="relative p-5">
            <div className="flex items-center gap-4">
              <img
                src={user.profile_photo}
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-lime/70 ring-offset-2 ring-offset-surface"
              />
              <div className="min-w-0">
                <p className="font-display text-[21px] font-semibold leading-tight text-chalk">{user.name}</p>
                <p className="mt-0.5 truncate text-[11.5px] text-white/35">{user.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="label rounded-pill bg-lime px-2 py-1 text-ink">{user.fitness_level}</span>
                  <span className="label rounded-pill border border-white/10 px-2 py-1 text-white/45">
                    {user.fitness_goal}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-4 divide-x divide-white/[0.07]">
              {[
                { label: 'Age', value: user.age },
                { label: 'Height', value: `${displayHeight(user.height, user.units)}${heightUnit(user.units)}` },
                { label: 'Weight', value: `${displayWeight(user.weight, user.units)}${weightUnit(user.units)}` },
                { label: 'Logged', value: `${totalWorkouts}` },
              ].map((stat) => (
                <div key={stat.label} className="px-2 text-center first:pl-0 last:pr-0">
                  <p className="font-display text-[15px] font-semibold leading-none text-chalk tnum">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-white/30">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-[16px] bg-ink/40 px-3.5 py-2.5">
              <span className="text-[11px] text-white/40">All-time training time</span>
              <span className="font-display text-[12px] font-semibold text-lime tnum">
                {formatHours(totalMinutes)}
              </span>
            </div>
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Goal" kicker="What this block is for" />
          <div className="flex flex-wrap gap-1.5">
            {GOALS.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => updateUser({ fitness_goal: goal })}
                className={cn(
                  'press flex items-center gap-1.5 rounded-pill border px-3.5 py-2 text-[11.5px] font-medium transition-colors',
                  user.fitness_goal === goal
                    ? 'border-lime bg-lime text-ink'
                    : 'border-white/10 bg-white/[0.03] text-white/50',
                )}
              >
                {user.fitness_goal === goal && <Target size={11} />}
                {goal}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Training setup" kicker="Defaults for new sessions" />
          <div className="space-y-2.5">
            <div className="rounded-[20px] border border-white/[0.06] bg-surface p-4">
              <p className="field-label mb-2.5">Fitness level</p>
              <div className="flex gap-1.5">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateUser({ fitness_level: level })}
                    className={cn(
                      'flex-1 rounded-pill py-2 font-display text-[11.5px] font-medium transition-colors',
                      user.fitness_level === level ? 'bg-white text-ink' : 'bg-white/[0.05] text-white/45',
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[20px] border border-white/[0.06] bg-surface p-4">
              <p className="field-label mb-2.5">Preferred session length</p>
              <div className="flex gap-1.5">
                {[15, 20, 30, 45, 60].map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => updateUser({ preferred_duration: minutes })}
                    className={cn(
                      'flex-1 rounded-pill py-2 font-display text-[11.5px] font-medium transition-colors',
                      user.preferred_duration === minutes
                        ? 'bg-lime text-ink'
                        : 'bg-white/[0.05] text-white/45',
                    )}
                  >
                    {minutes}m
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateUser({ units: user.units === 'metric' ? 'imperial' : 'metric' })}
              className="press flex w-full items-center justify-between rounded-[20px] border border-white/[0.06] bg-surface p-4"
            >
              <span className="flex items-center gap-3">
                <Ruler size={15} className="text-white/35" />
                <span className="text-left">
                  <span className="block font-display text-[13.5px] font-medium text-chalk">
                    Measurement units
                  </span>
                  <span className="text-[11px] text-white/35">
                    {user.units === 'metric' ? 'Kilograms, centimetres' : 'Pounds, inches'}
                  </span>
                </span>
              </span>
              <span className="rounded-pill bg-white/[0.07] px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white/60">
                {user.units}
              </span>
            </button>
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Reminders" kicker="Nudges, not noise" />
          <div className="rounded-[20px] border border-white/[0.06] bg-surface px-4">
            <Toggle
              label="Workout reminders"
              description={
                user.reminders.enabled
                  ? `Every selected day at ${user.reminders.time}`
                  : 'Off — the plan still shows on the dashboard'
              }
              checked={user.reminders.enabled}
              onChange={(enabled) => updateUser({ reminders: { ...user.reminders, enabled } })}
            />
            {user.reminders.enabled && (
              <div className="border-t border-white/[0.06] py-3.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[12px] text-white/50">Reminder time</span>
                  <input
                    type="time"
                    value={user.reminders.time}
                    onChange={(event) =>
                      updateUser({ reminders: { ...user.reminders, time: event.target.value } })
                    }
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 font-display text-[12.5px] text-chalk outline-none"
                  />
                </div>
                <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
                  {WEEK_ORDER.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleReminderDay(day)}
                      className={cn(
                        'press w-[42px] shrink-0 rounded-pill py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em]',
                        user.reminders.days.includes(day)
                          ? 'bg-lime text-ink'
                          : 'bg-white/[0.05] text-white/35',
                      )}
                    >
                      {day.slice(0, 2)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="border-t border-white/[0.06]">
              <Toggle
                label="Streak alerts"
                description="A nudge when a training streak is about to break."
                checked={user.notifications.streak_alerts}
                onChange={(value) => updateNotifications({ streak_alerts: value })}
              />
            </div>
            <div className="border-t border-white/[0.06]">
              <Toggle
                label="Weekly report"
                description="Sunday recap: volume, calories and what changed."
                checked={user.notifications.weekly_report}
                onChange={(value) => updateNotifications({ weekly_report: value })}
              />
            </div>
            <div className="border-t border-white/[0.06]">
              <Toggle
                label="Rest day nudges"
                description="Gentle reminders to actually rest on recovery days."
                checked={user.notifications.rest_day_nudges}
                onChange={(value) => updateNotifications({ rest_day_nudges: value })}
              />
            </div>
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Account" kicker="Data and access" />
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="press flex w-full items-center justify-between rounded-[20px] border border-white/[0.06] bg-surface p-4"
            >
              <span className="flex items-center gap-3">
                <Mail size={15} className="text-white/35" />
                <span className="text-left">
                  <span className="block font-display text-[13.5px] font-medium text-chalk">Email</span>
                  <span className="text-[11px] text-white/35">{user.email}</span>
                </span>
              </span>
              <ChevronRight size={15} className="text-white/25" />
            </button>

            <div className="flex items-center justify-between rounded-[20px] border border-white/[0.06] bg-surface p-4">
              <span className="flex items-center gap-3">
                <Database size={15} className="text-white/35" />
                <span className="text-left">
                  <span className="block font-display text-[13.5px] font-medium text-chalk">Storage</span>
                  <span className="text-[11px] text-white/35">
                    {persistence === 'supabase' ? 'Supabase (Postgres)' : 'This device (local storage)'}
                  </span>
                </span>
              </span>
              <span className="rounded-pill bg-lime/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-lime">
                {persistence === 'supabase' ? 'Cloud' : 'Local'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                void resetEverything()
              }}
              className="press flex w-full items-center justify-between rounded-[20px] border border-white/[0.06] bg-surface p-4"
            >
              <span className="flex items-center gap-3">
                <RotateCcw size={15} className="text-white/35" />
                <span className="text-left">
                  <span className="block font-display text-[13.5px] font-medium text-chalk">Reset demo data</span>
                  <span className="text-[11px] text-white/35">Restores the seeded six-week history</span>
                </span>
              </span>
              <ChevronRight size={15} className="text-white/25" />
            </button>

            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="press flex w-full items-center justify-between rounded-[20px] border border-white/[0.06] bg-surface p-4"
            >
              <span className="flex items-center gap-3">
                <Bell size={15} className="text-white/35" />
                <span className="text-left">
                  <span className="block font-display text-[13.5px] font-medium text-chalk">
                    Notification preferences
                  </span>
                  <span className="text-[11px] text-white/35">
                    {Object.values(user.notifications).filter(Boolean).length} of 4 enabled
                  </span>
                </span>
              </span>
              <ChevronRight size={15} className="text-white/25" />
            </button>
          </div>
        </section>

        <p className="mt-8 text-center text-[10.5px] leading-relaxed text-white/20">
          PulseFit · built as a working product prototype.
          <br />
          Data lives in this browser until Supabase keys are supplied.
        </p>
      </Screen>

      <Sheet
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="Your details"
        subtitle="These set your calorie estimates and the dashboard greeting."
        footer={<PrimaryButton onClick={saveDetails}>Save profile</PrimaryButton>}
      >
        <TextField label="Name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} />
        <TextField
          label="Email"
          type="email"
          value={draft.email}
          onChange={(value) => setDraft({ ...draft, email: value })}
        />
        <TextField
          label="Profile photo URL"
          value={draft.profile_photo}
          onChange={(value) => setDraft({ ...draft, profile_photo: value })}
        />
        <div className="grid grid-cols-3 gap-2">
          <TextField
            label="Age"
            type="number"
            value={draft.age}
            onChange={(value) => setDraft({ ...draft, age: Number(value) })}
          />
          <TextField
            label="Height"
            type="number"
            value={draft.height}
            onChange={(value) => setDraft({ ...draft, height: Number(value) })}
            suffix="cm"
          />
          <TextField
            label="Weight"
            type="number"
            step={0.1}
            value={draft.weight}
            onChange={(value) => setDraft({ ...draft, weight: Number(value) })}
            suffix="kg"
          />
        </div>
        <div>
          <span className="field-label">Fitness level</span>
          <div className="flex gap-1.5">
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDraft({ ...draft, fitness_level: level })}
                className={cn(
                  'flex-1 rounded-pill py-2 font-display text-[11.5px] font-medium',
                  draft.fitness_level === level ? 'bg-white text-ink' : 'bg-white/[0.05] text-white/45',
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="field-label">Goal</span>
          <div className="flex flex-wrap gap-1.5">
            {GOALS.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setDraft({ ...draft, fitness_goal: goal })}
                className={cn(
                  'rounded-pill border px-3 py-1.5 text-[11px] font-medium',
                  draft.fitness_goal === goal
                    ? 'border-lime bg-lime text-ink'
                    : 'border-white/10 bg-white/[0.03] text-white/50',
                )}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>
      </Sheet>

      <Sheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        title="Account"
        subtitle="This build ships with a single local athlete profile."
      >
        <div className="flex items-center gap-3 rounded-[18px] border border-white/[0.06] bg-white/[0.02] p-4">
          <UserRound size={16} className="text-white/35" />
          <div>
            <p className="font-display text-[13px] font-medium text-chalk">{user.name}</p>
            <p className="text-[11px] text-white/35">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-[18px] border border-white/[0.06] bg-white/[0.02] p-4">
          <Scale size={16} className="text-white/35" />
          <p className="text-[11.5px] leading-relaxed text-white/45">
            Add <code className="text-lime">VITE_SUPABASE_URL</code> and{' '}
            <code className="text-lime">VITE_SUPABASE_ANON_KEY</code>, run the SQL in{' '}
            <code className="text-lime">supabase/schema.sql</code>, and every read and write moves to
            Postgres with row-level security.
          </p>
        </div>
        <p className="text-[11px] leading-relaxed text-white/30">
          Authentication in this prototype is a single seeded athlete: the sign-in flow is the
          Supabase integration described above rather than a fake password box.
        </p>
      </Sheet>
    </>
  )
}
