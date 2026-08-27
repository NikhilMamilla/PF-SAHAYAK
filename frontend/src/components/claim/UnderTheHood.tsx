import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { overallLabel, ruleStatusLabel } from '@/lib/i18n'

export function UnderTheHood({
  extracted,
  rules,
  overall,
  explanation,
}: {
  extracted: unknown
  rules: { rule_id: string; status: string; label: string }[]
  overall?: string
  explanation?: string
}) {
  const { lang } = useSession()
  const payload = {
    extracted: extracted ?? { note: 'No free-text extraction in this session — answers came from the form.' },
    rule_engine_output: rules.map(({ rule_id, status, label }) => ({ rule_id, status, label })),
  }
  let json = ''
  try {
    json = JSON.stringify(payload.extracted, null, 2)
  } catch {
    json = '{"note":"Could not display this payload."}'
  }

  return (
    <details className="neu-inset rounded-2xl px-4 py-3">
      <summary className={cn('cursor-pointer text-[13px] font-semibold text-land-muted')}>
        {t(lang, 'hood.title')}
      </summary>
      <p className="mt-2 inline-flex rounded-full bg-land-ember/10 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-land-ember">
        {t(lang, 'hood.badge')}
      </p>
      <p className="mt-2 text-[12px] leading-relaxed text-land-muted">{t(lang, 'hood.lead')}</p>

      <ol className="mt-4 space-y-3">
        <li>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'hood.input')}</p>
          <p className="mt-1 text-[13px] text-land-ink">{t(lang, 'hood.inputDesc')}</p>
        </li>
        <li>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'hood.extract')}</p>
          <pre className="mt-2 max-h-40 overflow-auto rounded-xl bg-land-lo/20 p-3 font-mono text-[11.5px] leading-relaxed text-land-ink">
            {json}
          </pre>
        </li>
        <li>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'hood.engine')}</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {rules.map((rule) => (
              <li key={rule.rule_id} className="font-mono text-[11.5px] text-land-ink">
                {rule.rule_id} {ruleStatusLabel(lang, rule.status)}
              </li>
            ))}
          </ul>
        </li>
        {overall && (
          <li>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'hood.final')}</p>
            <p className="mt-1 text-[15px] font-bold text-land-ink">{overallLabel(lang, overall)}</p>
          </li>
        )}
        {explanation && (
          <li>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'hood.ai')}</p>
            <p className="mt-1 font-ai text-[14.5px] leading-relaxed text-land-ink">{explanation}</p>
          </li>
        )}
      </ol>
    </details>
  )
}
