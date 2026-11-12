import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

interface ProgressRingProps {
  value: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
  className?: string
  /** Fill counter-clockwise from the top, like a dial easing back. */
  reverse?: boolean
  animate?: boolean
}

export function ProgressRing({
  value,
  size = 84,
  stroke = 6,
  color = '#0A0A0B',
  track = 'rgba(10,10,11,0.15)',
  children,
  className,
  reverse = false,
  animate = true,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)

  return (
    <div
      className={cn('relative grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={reverse ? -offset : offset}
          style={{
            transition: animate ? 'stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)' : undefined,
            transform: reverse ? 'scaleX(-1)' : undefined,
            transformOrigin: 'center',
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}
