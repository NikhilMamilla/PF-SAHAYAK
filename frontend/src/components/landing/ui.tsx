import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useReveal } from './useReveal'

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const { ref, shown } = useReveal()
  return (
    <div
      ref={ref}
      data-shown={shown}
      className={cn('land-reveal', className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}

export function Eyebrow({ children, tone = 'ember' }: { children: ReactNode; tone?: 'ember' | 'jade' }) {
  return (
    <span className="neu inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-land-muted">
      <span className={cn('h-1.5 w-1.5 rounded-full', tone === 'jade' ? 'bg-land-jade' : 'bg-land-ember')} aria-hidden />
      {children}
    </span>
  )
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  tone = 'ember',
  center,
  className,
}: {
  eyebrow: string
  title: string
  lead?: string
  tone?: 'ember' | 'jade'
  center?: boolean
  className?: string
}) {
  return (
    <div className={cn(center && 'mx-auto max-w-3xl text-center', className)}>
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2 className="mt-6 max-w-3xl font-heading text-[clamp(1.85rem,4vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.02em] text-land-ink">
        {title}
      </h2>
      {lead && (
        <p className={cn('mt-5 max-w-2xl text-[17px] leading-relaxed text-land-muted', center && 'mx-auto')}>{lead}</p>
      )}
    </div>
  )
}

export function StatusDot({ tone }: { tone: 'pass' | 'fail' | 'warn' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-2 w-2 shrink-0 rounded-full',
        tone === 'pass' && 'bg-land-jade',
        tone === 'fail' && 'bg-land-ember',
        tone === 'warn' && 'bg-land-saffron',
      )}
    />
  )
}
