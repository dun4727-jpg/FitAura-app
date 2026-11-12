import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { cn } from '../lib/utils'

export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className={cn('mx-auto w-full max-w-[480px] px-5 pb-36 pt-6', className)}>{children}</main>
  )
}

export function SectionHeader({
  title,
  kicker,
  action,
  className,
}: {
  title: string
  kicker?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-4 flex items-end justify-between gap-4', className)}>
      <div>
        {kicker && <p className="label mb-1.5 text-white/35">{kicker}</p>}
        <h2 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-chalk">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function StatTile({
  label,
  value,
  unit,
  hint,
  tone = 'surface',
  className,
}: {
  label: string
  value: string | number
  unit?: string
  hint?: string
  tone?: 'surface' | 'lime' | 'violet' | 'white'
  className?: string
}) {
  const tones = {
    surface: 'bg-surface border-white/[0.06] text-chalk',
    lime: 'bg-lime border-lime text-ink',
    violet: 'bg-violet border-violet text-white',
    white: 'bg-white border-white text-ink',
  }
  return (
    <div className={cn('rounded-[22px] border p-4', tones[tone], className)}>
      <p className={cn('label', tone === 'surface' ? 'text-white/35' : 'opacity-60')}>{label}</p>
      <p className="mt-2 flex items-baseline gap-1 font-display text-[26px] font-semibold leading-none tnum">
        {value}
        {unit && <span className="text-[11px] font-medium uppercase tracking-[0.1em] opacity-60">{unit}</span>}
      </p>
      {hint && <p className={cn('mt-2 text-[11px]', tone === 'surface' ? 'text-white/35' : 'opacity-60')}>{hint}</p>}
    </div>
  )
}

export function Chip({
  active,
  children,
  onClick,
  className,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('chip press', active && 'chip-active', className)}
      aria-pressed={active}
    >
      {children}
    </button>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly T[]
  value: T
  onChange: (next: T) => void
  className?: string
}) {
  return (
    <div className={cn('no-scrollbar flex gap-1.5 overflow-x-auto', className)}>
      {options.map((option) => (
        <Chip key={option} active={value === option} onClick={() => onChange(option)}>
          {option}
        </Chip>
      ))}
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  suffix,
  min,
  max,
  step,
}: {
  label: string
  value: string | number
  onChange: (next: string) => void
  placeholder?: string
  type?: 'text' | 'email' | 'number' | 'time'
  suffix?: string
  min?: number
  max?: number
  step?: number
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <span className="relative block">
        <input
          className={cn('field', suffix && 'pr-14')}
          value={value}
          type={type}
          inputMode={type === 'number' ? 'decimal' : undefined}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30">
            {suffix}
          </span>
        )}
      </span>
    </label>
  )
}

export function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (next: string) => void
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <div className="relative">
        <select
          className="field appearance-none pr-10"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option} className="bg-surface text-chalk">
              {option}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/30">
          ▾
        </span>
      </div>
    </label>
  )
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left"
      role="switch"
      aria-checked={checked}
    >
      <span>
        <span className="block font-display text-[14px] font-medium text-chalk">{label}</span>
        {description && <span className="mt-0.5 block text-[11.5px] leading-snug text-white/35">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-pill transition-colors duration-200',
          checked ? 'bg-lime' : 'bg-white/12',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  )
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 animate-fadeIn bg-black/70 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div className="relative max-h-[88vh] w-full max-w-[480px] animate-sheetUp overflow-y-auto rounded-t-[30px] border border-white/10 bg-surface p-5 pb-8 shadow-sheet sm:rounded-[30px]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15 sm:hidden" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-[20px] font-semibold text-chalk">{title}</h3>
            {subtitle && <p className="mt-1 text-[12px] leading-snug text-white/40">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="press grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/50"
            aria-label="Close sheet"
          >
            <X size={16} />
          </button>
        </div>
        <div className="space-y-4">{children}</div>
        {footer && <div className="mt-6">{footer}</div>}
      </div>
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  tone = 'lime',
  className,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  tone?: 'lime' | 'white' | 'ghost' | 'violet'
  className?: string
  disabled?: boolean
}) {
  const tones = {
    lime: 'bg-lime text-ink shadow-lime',
    white: 'bg-white text-ink',
    violet: 'bg-violet text-white',
    ghost: 'bg-white/[0.06] text-white/70 border border-white/10',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'press flex w-full items-center justify-center gap-2 rounded-pill px-5 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.1em] disabled:opacity-40',
        tones[tone],
        className,
      )}
    >
      {children}
    </button>
  )
}
