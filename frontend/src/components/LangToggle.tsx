import { cn } from '@/lib/utils'
import { useSession } from '@/context/SessionContext'

export function LangToggle({ className, inverted }: { className?: string; inverted?: boolean }) {
  const { lang, setLang } = useSession()
  return (
    <div
      className={cn(
        'inline-flex rounded-md border p-0.5 text-small',
        inverted ? 'border-white/30' : 'border-border',
        className,
      )}
      role="group"
      aria-label={lang === 'hi' ? 'भाषा' : 'Language'}
    >
      {(['en', 'hi'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={cn(
            'min-h-9 rounded px-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            inverted
              ? lang === code
                ? 'bg-white text-primary-900'
                : 'text-white/80 hover:bg-white/10'
              : lang === code
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted',
          )}
        >
          {code === 'en' ? 'EN' : 'हिंदी'}
        </button>
      ))}
    </div>
  )
}
