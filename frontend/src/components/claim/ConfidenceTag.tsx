import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { confidenceKey } from '@/lib/confidence'
import type { RuleResult } from '@/types'

export function ConfidenceTag({ rule }: { rule: Pick<RuleResult, 'rule_id' | 'source_confidence' | 'confidence_status'> }) {
  const { lang } = useSession()
  const key = confidenceKey(rule)
  const tone =
    key === 'VERIFIED' ? 'text-land-jade' : key === 'PARTIALLY_VERIFIED' ? 'text-land-saffron' : 'text-land-saffron'

  return (
    <span className={cn('neu-inset mt-2 inline-flex max-w-full rounded-full px-2.5 py-1 text-[11px] font-semibold leading-snug', tone)}>
      {t(lang, `conf.tag.${key}`)}
    </span>
  )
}
