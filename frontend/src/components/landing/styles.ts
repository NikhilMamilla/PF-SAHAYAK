export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-land-ember focus-visible:ring-offset-2 focus-visible:ring-offset-land-bg'

/* Surface recipes. Each maps to one of the four morphism utilities in index.css. */
export const clayCard = 'clay rounded-[28px] border border-land-line/50'
export const glassCard = 'glass rounded-[28px]'
export const skeuCard = 'skeu rounded-[28px]'
export const neuCard = 'neu rounded-[28px]'

export const emberButton = `skeu-ember inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-land-bg transition-transform active:translate-y-px ${focusRing}`

export const outlineButton = `neu inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-land-ink transition-colors hover:text-land-ember active:neu-inset ${focusRing}`

export const quietLink = `rounded text-land-muted transition-colors hover:text-land-ember ${focusRing}`

export const sectionShell =
  'relative flex min-h-screen scroll-mt-20 flex-col justify-center border-t border-land-line/60 px-5 py-20 sm:px-8'
