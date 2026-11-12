import { Link } from 'react-router-dom'
import type { WorkoutPlan } from '../types'
import { CATEGORY_STYLE, cn } from '../lib/utils'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

export function WeekStrip({ plans }: { plans: WorkoutPlan[] }) {
  const todayIndex = (new Date().getDay() + 6) % 7

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {DAYS.map((day, index) => {
        const plan = plans.find((candidate) => candidate.scheduled_day === FULL[index])
        const style = plan ? CATEGORY_STYLE[plan.category] : null
        const isToday = index === todayIndex
        return (
          <Link
            key={day}
            to="/planner"
            className={cn(
              'press flex flex-col items-center gap-1.5 rounded-[16px] border py-2.5 transition-colors',
              isToday
                ? 'border-lime/40 bg-lime/[0.08]'
                : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]',
            )}
          >
            <span className={cn('label text-[8.5px]', isToday ? 'text-lime' : 'text-white/30')}>{day}</span>
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: style?.dot ?? 'rgba(255,255,255,0.12)' }}
            />
            <span
              className={cn(
                'px-0.5 text-center text-[8.5px] font-medium leading-[1.1]',
                isToday ? 'text-chalk' : 'text-white/40',
              )}
            >
              {plan ? shortLabel(plan.workout_name) : 'Open'}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

function shortLabel(name: string): string {
  if (name.toLowerCase().includes('rest')) return 'Rest'
  if (name.toLowerCase().includes('recovery')) return 'Recover'
  if (name.toLowerCase().includes('core')) return 'Core'
  if (name.toLowerCase().includes('cardio')) return 'Cardio'
  if (name.toLowerCase().includes('upper')) return 'Upper'
  if (name.toLowerCase().includes('lower')) return 'Lower'
  if (name.toLowerCase().includes('full')) return 'Full'
  return name.split(' ')[0]
}
