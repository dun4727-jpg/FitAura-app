import { BarChart3, Dumbbell, House, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/utils'

const ITEMS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/library', label: 'Workouts', icon: Dumbbell },
  { to: '/profile', label: 'Profile', icon: UserRound },
] as const

export function BottomNav() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center pb-[max(16px,env(safe-area-inset-bottom))]">
      <nav className="pointer-events-auto flex w-[calc(100%-32px)] max-w-[424px] items-center justify-between gap-1 rounded-pill border border-white/[0.08] bg-[#111113]/92 px-2 py-2 shadow-nav backdrop-blur-xl">
        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="flex-1">
            {({ isActive }) => (
              <span
                className={cn(
                  'press flex h-11 items-center justify-center gap-2 rounded-pill font-display text-[13px] font-medium transition-all duration-200',
                  isActive
                    ? 'bg-violet text-white shadow-[0_10px_25px_-12px_rgba(124,92,255,0.9)]'
                    : 'text-white/40 hover:text-white/70',
                )}
              >
                <item.icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                {isActive && <span className="pr-1">{item.label}</span>}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
