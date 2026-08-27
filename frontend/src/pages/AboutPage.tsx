import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

const ABOUT_ROWS = [1, 2, 3, 4, 5, 6] as const

export function AboutPage() {
  const { lang } = useSession()
  return (
    <div className="mx-auto max-w-reading space-y-8">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'about.title')}</h1>
        <p className="mt-3 text-[15px] leading-relaxed">{t(lang, 'about.p')}</p>
      </div>
      <section>
        <h2 className="leading-snug break-words">{t(lang, 'about.real')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-muted text-small font-semibold">
              <tr>
                <th className="px-3 py-2">{t(lang, 'about.col1')}</th>
                <th className="px-3 py-2">{t(lang, 'about.col2')}</th>
              </tr>
            </thead>
            <tbody>
              {ABOUT_ROWS.map((n) => (
                <tr key={n} className="border-t border-border">
                  <td className="px-3 py-2 font-semibold leading-relaxed">{t(lang, `about.r${n}k`)}</td>
                  <td className="px-3 py-2 leading-relaxed text-muted-foreground">{t(lang, `about.r${n}v`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 className="leading-snug break-words">{t(lang, 'about.hack')}</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t(lang, 'about.hackP')}</p>
      </section>
      <section id="sources" className="scroll-mt-20">
        <h2 className="leading-snug break-words">{t(lang, 'about.src')}</h2>
        <p className="mt-2 text-small leading-relaxed text-muted-foreground">{t(lang, 'about.srcP')}</p>
      </section>
    </div>
  )
}
