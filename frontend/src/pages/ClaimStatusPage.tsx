import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { useSession } from '@/context/SessionContext'
import { t, claimResultLabel, timelineLabel } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function ClaimStatusPage() {
  const { claims, submitted, lang } = useSession()
  const location = useLocation()
  const fromSubmit = (location.state as { submitted?: { claim_id: string; result: string; timeline: string[]; remark_id?: string } } | null)?.submitted
  const current = fromSubmit || submitted || (claims[0] ? {
    claim_id: claims[0].claim_id,
    result: claims[0].status === 'Settled' ? 'Approved' : claims[0].status,
    timeline: claims[0].timeline,
    remark_id: claims[0].remark_id || undefined,
  } : null)

  if (!current) {
    return (
      <div className="mx-auto max-w-reading text-center">
        <h1 className="leading-snug break-words">{t(lang, 'statusPage.title')}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t(lang, 'statusPage.empty')}</p>
        <Button className="mt-4" asChild>
          <Link to="/claims/readiness">{t(lang, 'statusPage.checkFirst')}</Link>
        </Button>
      </div>
    )
  }

  const rejected = current.result === 'Rejected'
  const stages = current.timeline
  const active = stages[stages.length - 1]

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'statusPage.title')}</h1>
        <p className="mt-2 text-muted-foreground">
          {t(lang, 'statusPage.ref')} <span className="font-semibold text-foreground">{current.claim_id}</span>
        </p>
        <p className="mt-1 text-small leading-relaxed text-muted-foreground">{t(lang, 'statusPage.illus')}</p>
      </div>
      <StatusBadge
        status={rejected ? 'fail' : 'pass'}
        label={rejected ? t(lang, 'status.rejected') : current.result === 'Approved' ? t(lang, 'status.settled') : claimResultLabel(lang, current.result)}
      />
      <ol className="space-y-3">
        {stages.map((stage) => (
          <li key={stage} className="flex items-center gap-3">
            <span
              className={cn(
                'h-3 w-3 rounded-full',
                stage === active ? (rejected ? 'bg-fail' : 'bg-pass') : 'bg-border',
              )}
            />
            <span className={stage === active ? 'font-semibold' : 'text-muted-foreground'}>{timelineLabel(lang, stage)}</span>
          </li>
        ))}
      </ol>
      {rejected && (
        <Card className="border-fail/30">
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'statusPage.rejectedTitle')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'statusPage.rejectedDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/claims/decoder" state={{ remark_id: current.remark_id }}>
                {t(lang, 'dash.why')}
              </Link>
            </Button>
            <Button variant="outline" asChild className="ml-2">
              <Link to="/grievance">{t(lang, 'statusPage.grievance')}</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
