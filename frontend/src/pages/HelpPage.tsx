import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

const FAQ_KEYS = [1, 2, 3, 4, 5, 6] as const

export function HelpPage() {
  const { lang } = useSession()
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="mx-auto max-w-reading space-y-6">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'help.title')}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t(lang, 'help.lead')}</p>
      </div>
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {FAQ_KEYS.map((n, i) => (
          <div key={n}>
            <button
              type="button"
              className="flex min-h-touch w-full items-center justify-between gap-3 px-4 py-3 text-left font-semibold leading-snug break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {t(lang, `help.q${n}`)}
              <span aria-hidden>{open === i ? '−' : '+'}</span>
            </button>
            <div className={cn('px-4 pb-4 text-[15px] leading-relaxed text-muted-foreground', open === i ? 'block' : 'hidden')}>
              {t(lang, `help.a${n}`)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
