import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

export function DisclaimerBanner() {
  const { lang } = useSession()
  return (
    <div
      role="note"
      className="flex min-h-8 items-center justify-center border-b border-warning/20 bg-warning-bg px-4 py-1.5 text-center text-small leading-relaxed text-neutral-950"
    >
      {t(lang, 'disclaimer')}
    </div>
  )
}
