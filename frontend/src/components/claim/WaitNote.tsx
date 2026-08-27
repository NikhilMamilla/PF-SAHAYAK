import { useState } from 'react'
import { Bell } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t, tf } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { formatWaitDate, waitForRule } from '@/lib/waitCountdown'
import { focusRing } from '@/components/landing/styles'
import type { ClaimRequest, Member } from '@/types'

export function WaitNote({
  ruleId,
  member,
  claim,
}: {
  ruleId: string
  member: Member
  claim: ClaimRequest
}) {
  const { lang } = useSession()
  const wait = waitForRule(ruleId, member, claim)
  const [reminded, setReminded] = useState(false)
  if (!wait || !Number.isFinite(wait.days)) return null

  const copy = tf(lang, wait.illustrative ? 'wait.illus' : 'wait.line', {
    n: wait.days,
    date: formatWaitDate(wait.onDate, lang),
  })

  return (
    <div className="neu-inset mt-3 rounded-2xl px-3.5 py-2.5">
      <p className="text-[13px] leading-snug text-land-ink">{copy}</p>
      <button
        type="button"
        onClick={() => setReminded(true)}
        className={cn(
          'mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-land-muted hover:text-land-ember',
          focusRing,
        )}
      >
        <Bell className="h-3.5 w-3.5" aria-hidden />
        {reminded ? t(lang, 'wait.reminded') : t(lang, 'wait.remind')}
      </button>
    </div>
  )
}
