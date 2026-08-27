import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

const PRIORITY_AB = [
  { titleKey: 'svc.a1.title', blurbKey: 'svc.a1.blurb', to: '/claims', priority: 'A' },
  { titleKey: 'svc.a2.title', blurbKey: 'svc.a2.blurb', to: '/claims/readiness', priority: 'A' },
  { titleKey: 'svc.a3.title', blurbKey: 'svc.a3.blurb', to: '/claims/decoder', priority: 'A' },
  { titleKey: 'svc.a4.title', blurbKey: 'svc.a4.blurb', to: '/claims/status', priority: 'A' },
  { titleKey: 'svc.a5.title', blurbKey: 'svc.a5.blurb', to: '/profile/kyc', priority: 'A' },
  { titleKey: 'svc.b1.title', blurbKey: 'svc.b1.blurb', to: '/passbook', priority: 'B' },
  { titleKey: 'svc.b2.title', blurbKey: 'svc.b2.blurb', to: '/transfer', priority: 'B' },
  { titleKey: 'svc.b3.title', blurbKey: 'svc.b3.blurb', to: '/nomination', priority: 'B' },
  { titleKey: 'svc.b4.title', blurbKey: 'svc.b4.blurb', to: '/grievance', priority: 'B' },
]

const PRIORITY_C = [
  { titleKey: 'svc.c1.title', noteKey: 'svc.c1.note' },
  { titleKey: 'svc.c2.title', noteKey: 'svc.c2.note' },
  { titleKey: 'svc.c3.title', noteKey: 'svc.c3.note' },
  { titleKey: 'svc.c4.title', noteKey: 'svc.c4.note' },
]

export function ServicesPage() {
  const { lang } = useSession()
  return (
    <div className="space-y-8">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'svc.title')}</h1>
        <p className="mt-2 max-w-reading leading-relaxed text-muted-foreground">{t(lang, 'svc.lead')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {PRIORITY_AB.map((item) => (
          <Link key={item.to} to={item.to} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="leading-snug break-words">{t(lang, item.titleKey)}</CardTitle>
                  <StatusBadge
                    status={item.priority === 'A' ? 'pass' : 'info'}
                    label={item.priority === 'A' ? t(lang, 'status.fullFlow') : t(lang, 'status.representative')}
                  />
                </div>
                <CardDescription className="leading-relaxed">{t(lang, item.blurbKey)}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
      <div>
        <h2 className="mb-3 leading-snug break-words">{t(lang, 'svc.notIn')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRIORITY_C.map((item) => (
            <Card key={item.titleKey} className="bg-muted/50">
              <CardHeader className="p-4">
                <CardTitle className="text-base leading-snug break-words">{t(lang, item.titleKey)}</CardTitle>
                <CardDescription className="leading-relaxed">{t(lang, item.noteKey)}</CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <StatusBadge status="info" label={t(lang, 'status.comingSoon')} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
