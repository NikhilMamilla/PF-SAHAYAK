import { Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t, overallLabel, ruleStatusLabel, FIX_STEPS } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { focusRing } from '@/components/landing/styles'
import type { EligibilityResponse } from '@/types'

export function DownloadSummary({ eligibility }: { eligibility: EligibilityResponse }) {
  const { lang, member, claimDraft } = useSession()

  function download() {
    const issues = eligibility.rules.filter((rule) => rule.status === 'FAIL' || rule.status === 'WARNING')
    const lines = [
      'PF Sahayak — Claim readiness summary',
      'Prototype · Synthetic data only · Not affiliated with the real EPFO',
      '',
      `Member: ${member?.display_name || '—'}`,
      `Overall: ${overallLabel(lang, eligibility.overall_status)}`,
      claimDraft
        ? `Claim: ${claimDraft.category} · ${claimDraft.stated_reason_category} · ₹${claimDraft.requested_amount}`
        : '',
      '',
      eligibility.explanation.summary,
      '',
      issues.length ? 'Issues' : 'No FAIL or WARNING issues',
      ...issues.map((rule) => {
        const extra =
          eligibility.explanation.per_rule?.[rule.rule_id] ||
          eligibility.per_rule_meta?.[rule.rule_id]?.explanation ||
          ''
        return `${rule.rule_id}  ${ruleStatusLabel(lang, rule.status)}  ${rule.label}${extra ? `\n  ${extra}` : ''}`
      }),
      '',
      'Fix checklist',
      ...issues.flatMap((rule) => {
        if (rule.rule_id === 'R-04') return [`${rule.rule_id}: wait until eligible — there is no instant fix.`]
        const steps = FIX_STEPS[lang][rule.rule_id] || FIX_STEPS[lang].GENERIC
        return [`${rule.rule_id} ${rule.label}`, ...steps.map((step) => `  - ${step}`)]
      }),
    ].filter((line) => line !== '')

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pf-sahayak-readiness.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      type="button"
      onClick={download}
      className={cn(
        'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
        focusRing,
      )}
    >
      <Download className="h-4 w-4" aria-hidden />
      {t(lang, 'result.download')}
    </button>
  )
}
