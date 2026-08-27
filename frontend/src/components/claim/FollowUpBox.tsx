import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { aiFollowUp } from '@/lib/aiExplain'
import { emberButton } from '@/components/landing/styles'
import type { RuleResult } from '@/types'

export function FollowUpBox({ rules, overall }: { rules: RuleResult[]; overall: string }) {
  const { lang } = useSession()
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!question.trim()) return
    setBusy(true)
    try {
      setAnswer(await aiFollowUp(question, rules, overall, lang))
    } catch {
      setAnswer(
        lang === 'hi'
          ? 'अभी उत्तर नहीं दे सके। ऊपर दिए नियम परिणाम नहीं बदले हैं।'
          : 'Could not answer that just now. The rule results above are unchanged.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 border-t border-land-line/60 pt-4">
      <label htmlFor="follow-up" className="block text-[13px] font-semibold text-land-ink">
        {t(lang, 'follow.label')}
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="follow-up"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={240}
          placeholder={t(lang, 'follow.ph')}
          className="neu-inset min-h-11 min-w-[12rem] flex-1 rounded-2xl border-0 px-4 text-[14px] text-land-ink"
        />
        <button type="submit" disabled={busy} className={cn(emberButton, 'min-h-11 px-4 text-[13.5px]')}>
          <Send className="h-3.5 w-3.5" aria-hidden />
          {busy ? t(lang, 'follow.asking') : t(lang, 'follow.ask')}
        </button>
      </div>
      {answer && <p className="mt-3 font-ai text-[15px] leading-relaxed text-land-ink">{answer}</p>}
    </form>
  )
}
