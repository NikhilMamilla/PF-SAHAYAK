import { useState } from 'react'
import { Check, Copy, Mail } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { aiEmployerDraft } from '@/lib/aiExplain'
import { focusRing } from '@/components/landing/styles'

export function EmployerDraft({ situation }: { situation: string }) {
  const { lang } = useSession()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  async function open() {
    setBusy(true)
    try {
      setDraft(await aiEmployerDraft(situation, lang))
    } catch {
      setDraft(
        lang === 'hi'
          ? 'नमस्ते, मैं अपने EPF दावे की जाँच कर रहा/रही हूँ। कुछ स्रोत कहते हैं कि नियोक्ता की डिजिटल KYC पुष्टि अभी भी चाहिए हो सकती है (नियम R-06 — यह हर मामले में लागू नहीं हो सकता)। क्या आप EPFO पोर्टल पर मेरी KYC स्थिति की पुष्टि कर सकते हैं? धन्यवाद।'
          : 'Hello, I am preparing an EPF claim. Some sources say employer digital KYC confirmation may still be needed (rule R-06 — this may not apply in every case). Could you please check my KYC status on the EPFO portal and confirm? Thank you.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  if (!draft) {
    return (
      <button
        type="button"
        onClick={() => void open()}
        disabled={busy}
        className={cn(
          'neu mt-3 inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
          focusRing,
        )}
      >
        <Mail className="h-3.5 w-3.5" aria-hidden />
        {busy ? t(lang, 'hr.drafting') : t(lang, 'hr.draft')}
      </button>
    )
  }

  return (
    <div className="mt-3">
      <textarea
        readOnly
        value={draft}
        rows={4}
        className="neu-inset w-full rounded-2xl border-0 px-3 py-2.5 font-ai text-[14px] leading-relaxed text-land-ink"
      />
      <button
        type="button"
        onClick={() => void copy()}
        className={cn(
          'neu mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-land-ink',
          focusRing,
        )}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-land-jade" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
        {copied ? t(lang, 'hr.copied') : t(lang, 'hr.copy')}
      </button>
    </div>
  )
}
