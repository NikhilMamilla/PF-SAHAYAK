import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Clock,
  FileText,
  IdCard,
  MessageSquare,
  ScanSearch,
  Sparkles,
  Users,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { t, tf, categoryLabel, claimResultLabel } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, emberButton, focusRing, glassCard, neuCard, skeuCard } from '@/components/landing/styles'
import type { Member, StoredClaim } from '@/types'

type Level = 'fail' | 'warn' | 'info'

type ProfileCheck = {
  ruleId: string
  level: Level
  fixTo: string
}

/** Profile-only pre-check. The full 12-rule engine still runs in Claim Readiness. */
const PROFILE_RULES_CHECKED = 8

function profileChecks(member: Member): ProfileCheck[] {
  const checks: ProfileCheck[] = []
  if (!member.kyc.aadhaar_seeded) checks.push({ ruleId: 'R-01', level: 'fail', fixTo: '/profile/kyc' })
  if (!member.kyc.pan_linked) checks.push({ ruleId: 'R-02', level: 'fail', fixTo: '/profile/kyc' })
  if (!member.kyc.bank_verified || member.kyc.bank_ifsc_mismatch)
    checks.push({ ruleId: 'R-03', level: 'fail', fixTo: '/profile/kyc' })
  if (!member.kyc.employer_kyc_approved) checks.push({ ruleId: 'R-06', level: 'warn', fixTo: '/profile/kyc' })
  if (member.approx_service_months < 12) checks.push({ ruleId: 'R-04', level: 'warn', fixTo: '/claims/readiness' })
  if (member.prior_uan_count > 0) checks.push({ ruleId: 'R-11', level: 'warn', fixTo: '/transfer' })
  if (member.employment_status === 'recently_exited' && (member.months_since_exit ?? 99) < 2)
    checks.push({ ruleId: 'R-09', level: 'warn', fixTo: '/claims/readiness' })
  if (!member.nomination_filed) checks.push({ ruleId: 'R-12', level: 'info', fixTo: '/nomination' })
  return checks
}

const LEVEL_STYLE: Record<Level, { dot: string; text: string }> = {
  fail: { dot: 'bg-land-ember', text: 'text-land-ember' },
  warn: { dot: 'bg-land-saffron', text: 'text-land-saffron' },
  info: { dot: 'bg-land-muted', text: 'text-land-muted' },
}

function rupees(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

function ModuleHead({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <h2 className="font-heading text-[15px] font-bold tracking-tight text-land-ink">{title}</h2>
      {meta && <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-land-muted">{meta}</p>}
    </div>
  )
}

function Tile({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('p-4', className)}>{children}</section>
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="neu-inset rounded-xl px-3 py-2">
      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-land-muted">{label}</p>
      <p className="mt-0.5 text-[13.5px] font-semibold leading-snug text-land-ink">{value}</p>
    </div>
  )
}

function KycRow({ label, ok }: { label: string; ok: boolean }) {
  const { lang } = useSession()
  return (
    <li className="flex items-center gap-2.5 border-t border-land-line/60 py-1.5 first:border-t-0 first:pt-0">
      <span
        className={cn(
          'neu flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
          ok ? 'text-land-jade' : 'text-land-ember',
        )}
      >
        {ok ? <Check className="h-3 w-3" aria-hidden /> : <X className="h-3 w-3" aria-hidden />}
      </span>
      <span className="min-w-0 flex-1 text-[13px] leading-snug text-land-ink">{label}</span>
      <span className={cn('shrink-0 text-[11.5px] font-semibold', ok ? 'text-land-jade' : 'text-land-ember')}>
        {ok ? t(lang, 'dash.kyc.verified') : t(lang, 'dash.kyc.missing')}
      </span>
    </li>
  )
}

const QUICK_ACTIONS: { to: string; icon: LucideIcon; labelKey: string; descKey: string }[] = [
  { to: '/claims/readiness', icon: ClipboardCheck, labelKey: 'nav.readiness', descKey: 'dash.qa.readiness' },
  { to: '/claims/decoder', icon: ScanSearch, labelKey: 'nav.decoder', descKey: 'dash.qa.decoder' },
  { to: '/claims/status', icon: Clock, labelKey: 'nav.status', descKey: 'dash.qa.status' },
  { to: '/passbook', icon: BookOpen, labelKey: 'nav.passbook', descKey: 'dash.qa.passbook' },
  { to: '/profile/kyc', icon: IdCard, labelKey: 'nav.kyc', descKey: 'dash.qa.kyc' },
  { to: '/transfer', icon: ArrowLeftRight, labelKey: 'nav.transfer', descKey: 'dash.qa.transfer' },
  { to: '/nomination', icon: Users, labelKey: 'nav.nomination', descKey: 'dash.qa.nomination' },
  { to: '/grievance', icon: MessageSquare, labelKey: 'nav.grievance', descKey: 'dash.qa.grievance' },
]

function ClaimCard({ claim }: { claim: StoredClaim }) {
  const { lang } = useSession()
  const tone =
    claim.status === 'Rejected' ? 'text-land-ember' : claim.status === 'Settled' ? 'text-land-jade' : 'text-land-saffron'

  return (
    <li className={cn(neuCard, 'p-3.5')}>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className="font-mono text-[12.5px] font-semibold text-land-ink">{claim.claim_id}</p>
        <p className={cn('text-[12px] font-semibold', tone)}>{claimResultLabel(lang, claim.status)}</p>
      </div>
      <p className="mt-0.5 text-[12.5px] text-land-muted">
        {categoryLabel(lang, claim.category)} · {rupees(claim.requested_amount)}
      </p>

      <ol className="mt-2.5 flex flex-wrap items-center gap-x-2">
        {claim.timeline.map((step, index) => {
          const last = index === claim.timeline.length - 1
          return (
            <li key={step} className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em]">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    last && claim.status === 'Rejected'
                      ? 'bg-land-ember'
                      : last && claim.status === 'Settled'
                        ? 'bg-land-jade'
                        : 'bg-land-muted',
                  )}
                  aria-hidden
                />
                <span className={last ? 'text-land-ink' : 'text-land-muted'}>{claimResultLabel(lang, step)}</span>
              </span>
              {!last && (
                <span className="text-land-line" aria-hidden>
                  —
                </span>
              )}
            </li>
          )
        })}
      </ol>

      {claim.status === 'Rejected' && (
        <Link
          to="/claims/decoder"
          state={{ remark_id: claim.remark_id }}
          className={cn(
            'mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-land-ember hover:underline',
            focusRing,
          )}
        >
          {t(lang, 'dash.why')}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      )}
    </li>
  )
}

export function DashboardPage() {
  const { member, claims, lang, eligibility } = useSession()

  if (!member) {
    return (
      <div className={cn(clayCard, 'mx-auto max-w-xl p-7 text-center')}>
        <h1 className="font-heading text-[22px] font-bold text-land-ink">{t(lang, 'dash.title')}</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'dash.pick')}</p>
        <Link to="/demo-login" className={cn(emberButton, 'mt-5')}>
          {t(lang, 'common.demoCta')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    )
  }

  const checks = profileChecks(member)
  const blocking = checks.filter((c) => c.level === 'fail')
  const watch = checks.filter((c) => c.level === 'warn')
  const overall = blocking.length > 0 ? 'fail' : watch.length > 0 ? 'warn' : 'pass'
  const overallLabel =
    overall === 'fail'
      ? t(lang, 'status.notReady')
      : overall === 'warn'
        ? t(lang, 'status.needsAttention')
        : t(lang, 'status.ready')
  const overallTone = overall === 'fail' ? 'text-land-ember' : overall === 'warn' ? 'text-land-saffron' : 'text-land-jade'

  const employeeShare = Math.round(member.total_balance * 0.4)
  const employerShare = Math.round(member.total_balance * 0.4)
  const pensionShare = member.total_balance - employeeShare - employerShare

  const topIssue = blocking[0] || watch[0] || null
  const aiCopy = topIssue
    ? tf(lang, blocking.length > 0 ? 'dash.ai.blocked' : 'dash.ai.warn', { rule: t(lang, `rule.${topIssue.ruleId}`) })
    : t(lang, 'dash.ai.clear')

  const rejected = claims.find((claim) => claim.status === 'Rejected') || null

  const activity = [
    tf(lang, 'dash.act.session', { name: member.display_name }),
    ...claims.map((claim) =>
      tf(lang, 'dash.act.claim', { id: claim.claim_id || '—', status: claimResultLabel(lang, claim.status) }),
    ),
    t(lang, 'dash.act.kyc'),
  ]

  const goals: { to: string; titleKey: string; descKey: string; icon: LucideIcon }[] = [
    { to: '/claims/readiness', titleKey: 'dash.goal.ready', descKey: 'dash.goal.readyD', icon: ClipboardCheck },
    { to: '/claims/decoder', titleKey: 'dash.goal.failed', descKey: 'dash.goal.failedD', icon: ScanSearch },
    { to: eligibility ? '/claims/readiness/result' : '/claims/readiness', titleKey: 'dash.goal.fix', descKey: 'dash.goal.fixD', icon: Wrench },
    { to: '/grievance', titleKey: 'dash.goal.grievance', descKey: 'dash.goal.grievanceD', icon: MessageSquare },
    { to: '/claims/documents', titleKey: 'dash.goal.docs', descKey: 'dash.goal.docsD', icon: FileText },
  ]

  return (
    <div className="space-y-3.5">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="display-cut font-hero text-[clamp(1.45rem,3.2vw,1.9rem)] font-bold leading-[1.1] tracking-[-0.012em] text-land-ink">
            {t(lang, 'dash.goal.h')}
          </h1>
          <p className="mt-1 text-[13.5px] text-land-muted">{tf(lang, 'dash.sub', { name: member.display_name })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="neu rounded-full px-3 py-1.5 font-mono text-[11px] tracking-wide text-land-ink">
            UAN {member.masked_uan}
          </span>
          <span className="neu rounded-full px-3 py-1.5 text-[12px] font-semibold text-land-ink">
            {t(lang, `emp.${member.employment_status}`)}
          </span>
        </div>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const Icon = goal.icon
          return (
            <li key={goal.titleKey}>
              <Link
                to={goal.to}
                className={cn(clayCard, 'flex h-full flex-col p-5 transition-colors hover:border-land-ember/40', focusRing)}
              >
                <span className="skeu flex h-10 w-10 items-center justify-center rounded-full text-land-ember">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="mt-3 block font-heading text-[16px] font-bold leading-snug text-land-ink">
                  {t(lang, goal.titleKey)}
                </span>
                <span className="mt-1.5 block flex-1 text-[13px] leading-relaxed text-land-muted">
                  {t(lang, goal.descKey)}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-land-ember">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="grid gap-3.5 lg:grid-cols-6">
        {rejected && (
          <Tile className={cn(glassCard, 'flex flex-wrap items-center gap-3 lg:col-span-6')}>
            <AlertTriangle className="h-5 w-5 shrink-0 text-land-ember" aria-hidden />
            <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-land-ink">
              {tf(lang, 'dash.alert.rejected', { id: rejected.claim_id || '—' })}
            </p>
            <Link
              to="/claims/decoder"
              state={{ remark_id: rejected.remark_id }}
              className={cn(
                'neu inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-land-ember active:neu-inset',
                focusRing,
              )}
            >
              <ScanSearch className="h-3.5 w-3.5" aria-hidden />
              {t(lang, 'dash.alert.cta')}
            </Link>
          </Tile>
        )}

        <Tile className={cn(clayCard, 'lg:col-span-4')}>
          <ModuleHead
            title={t(lang, 'dash.snap.title')}
            meta={tf(lang, 'dash.snap.ruleCount', { n: PROFILE_RULES_CHECKED })}
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className={cn('font-hero text-[clamp(1.3rem,2.6vw,1.6rem)] font-bold leading-none', overallTone)}>
              {overallLabel}
            </p>
            <span className="neu-inset rounded-full px-2.5 py-1 text-[11.5px] text-land-muted">
              {t(lang, 'dash.snap.blocking')}: <span className="font-semibold text-land-ember">{blocking.length}</span>
            </span>
            <span className="neu-inset rounded-full px-2.5 py-1 text-[11.5px] text-land-muted">
              {t(lang, 'dash.snap.watch')}: <span className="font-semibold text-land-saffron">{watch.length}</span>
            </span>
          </div>

          {checks.length === 0 ? (
            <p className="mt-3 text-[13.5px] leading-relaxed text-land-muted">{t(lang, 'dash.snap.allClear')}</p>
          ) : (
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {checks.map((check) => (
                <li key={check.ruleId} className="neu flex items-center gap-2.5 rounded-xl px-3 py-2">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', LEVEL_STYLE[check.level].dot)} aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-land-ink">
                    {t(lang, `rule.${check.ruleId}`)}
                  </span>
                  <Link
                    to={check.fixTo}
                    className={cn(
                      'shrink-0 rounded text-[11.5px] font-semibold hover:underline',
                      LEVEL_STYLE[check.level].text,
                      focusRing,
                    )}
                  >
                    {t(lang, 'dash.snap.fix')}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Link to="/claims/readiness" className={cn(emberButton, 'min-h-10 px-5 text-[14px]')}>
              {t(lang, 'dash.snap.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <p className="min-w-[16rem] flex-1 text-[11.5px] leading-snug text-land-muted">
              {t(lang, 'dash.snap.desc')}
            </p>
          </div>
        </Tile>

        <Tile className={cn(skeuCard, 'lg:col-span-2')}>
          <ModuleHead title={t(lang, 'dash.bal.title')} meta={t(lang, 'dash.bal.illus')} />
          <p className="display-cut mt-2 font-hero text-[clamp(1.5rem,3vw,1.9rem)] font-bold leading-none text-land-ink">
            {rupees(member.total_balance)}
          </p>

          <div className="neu-inset mt-3 flex h-2.5 overflow-hidden rounded-full" aria-hidden>
            <span className="h-full bg-land-ember" style={{ width: '40%' }} />
            <span className="h-full bg-land-saffron" style={{ width: '40%' }} />
            <span className="h-full bg-land-jade" style={{ width: '20%' }} />
          </div>

          <ul className="mt-2.5 space-y-1">
            {[
              { key: 'dash.bal.ee', value: employeeShare, dot: 'bg-land-ember' },
              { key: 'dash.bal.er', value: employerShare, dot: 'bg-land-saffron' },
              { key: 'dash.bal.eps', value: pensionShare, dot: 'bg-land-jade' },
            ].map((row) => (
              <li key={row.key} className="flex items-center gap-2 text-[12.5px]">
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', row.dot)} aria-hidden />
                <span className="flex-1 text-land-muted">{t(lang, row.key)}</span>
                <span className="font-mono font-semibold text-land-ink">{rupees(row.value)}</span>
              </li>
            ))}
          </ul>

          <Link
            to="/passbook"
            className={cn(
              'neu mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
              focusRing,
            )}
          >
            <Wallet className="h-3.5 w-3.5" aria-hidden />
            {t(lang, 'dash.bal.cta')}
          </Link>
          <p className="mt-2 text-[11px] leading-snug text-land-muted">{t(lang, 'dash.bal.note')}</p>
        </Tile>

        <Tile className={cn(glassCard, 'lg:col-span-2')}>
          <ModuleHead title={t(lang, 'dash.ai.title')} />
          <p className="mt-2 font-ai text-[15.5px] leading-relaxed text-land-ink">{aiCopy}</p>
          <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-land-muted">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-land-ember" aria-hidden />
            {t(lang, 'dash.ai.tag')}
          </p>
        </Tile>

        <Tile className={cn(skeuCard, 'lg:col-span-2')}>
          <ModuleHead title={t(lang, 'dash.kyc.title')} />
          <ul className="mt-2.5">
            <KycRow label={t(lang, 'kyc.aadhaar')} ok={member.kyc.aadhaar_seeded} />
            <KycRow label={t(lang, 'kyc.pan')} ok={member.kyc.pan_linked} />
            <KycRow label={t(lang, 'kyc.bank')} ok={member.kyc.bank_verified} />
            <KycRow label={t(lang, 'dash.kyc.ifsc')} ok={!member.kyc.bank_ifsc_mismatch} />
            <KycRow label={t(lang, 'kyc.employerShort')} ok={member.kyc.employer_kyc_approved} />
          </ul>
          <Link
            to="/profile/kyc"
            className={cn(
              'neu mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
              focusRing,
            )}
          >
            <IdCard className="h-3.5 w-3.5" aria-hidden />
            {t(lang, 'dash.kyc.cta')}
          </Link>
        </Tile>

        <Tile className={cn(neuCard, 'lg:col-span-2')}>
          <ModuleHead title={t(lang, 'dash.facts.title')} />
          <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            <Fact
              label={t(lang, 'dash.facts.service')}
              value={tf(lang, 'dash.facts.months', { n: member.approx_service_months })}
            />
            <Fact label={t(lang, 'dash.facts.employment')} value={t(lang, `emp.${member.employment_status}`)} />
            <Fact label={t(lang, 'dash.facts.uans')} value={String(member.prior_uan_count)} />
            <Fact
              label={t(lang, 'dash.facts.exit')}
              value={
                member.months_since_exit === null
                  ? t(lang, 'dash.facts.exitNa')
                  : tf(lang, 'dash.facts.months', { n: member.months_since_exit })
              }
            />
            <Fact
              label={t(lang, 'dash.facts.nomination')}
              value={member.nomination_filed ? t(lang, 'kyc.filed') : t(lang, 'kyc.notFiled')}
            />
            <Fact
              label={t(lang, 'kyc.employerShort')}
              value={member.kyc.employer_kyc_approved ? t(lang, 'kyc.approved') : t(lang, 'kyc.pending')}
            />
          </div>
        </Tile>

        <Tile className={cn(clayCard, 'lg:col-span-6')}>
          <ModuleHead title={t(lang, 'dash.qa.title')} />
          <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon
              return (
                <li key={action.to}>
                  <Link
                    to={action.to}
                    className={cn(
                      'neu flex h-full items-center gap-2.5 rounded-xl p-3 transition-colors hover:text-land-ember active:neu-inset',
                      focusRing,
                    )}
                  >
                    <span className="skeu flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-land-ember">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold leading-snug text-land-ink">
                        {t(lang, action.labelKey)}
                      </span>
                      <span className="block text-[11.5px] leading-snug text-land-muted">
                        {t(lang, action.descKey)}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Tile>

        <Tile className={cn(skeuCard, 'lg:col-span-4')}>
          <ModuleHead title={t(lang, 'dash.claims')} meta={t(lang, 'dash.claims.progress')} />
          {claims.length === 0 ? (
            <div className="neu-inset mt-2.5 flex flex-wrap items-center gap-3 rounded-xl p-3.5">
              <p className="min-w-[12rem] flex-1 text-[13px] leading-snug text-land-muted">{t(lang, 'dash.empty')}</p>
              <Link
                to="/claims/readiness"
                className={cn(
                  'neu inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
                  focusRing,
                )}
              >
                <ClipboardCheck className="h-3.5 w-3.5" aria-hidden />
                {t(lang, 'dash.check')}
              </Link>
            </div>
          ) : (
            <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
              {claims.map((claim) => (
                <ClaimCard key={claim.claim_id} claim={claim} />
              ))}
            </ul>
          )}
        </Tile>

        <Tile className={cn(neuCard, 'lg:col-span-2')}>
          <ModuleHead title={t(lang, 'dash.act.title')} />
          <ol className="mt-2.5 space-y-2">
            {activity.map((entry, index) => (
              <li key={entry} className="flex gap-2.5">
                <span className="relative flex w-2 shrink-0 justify-center" aria-hidden>
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-land-ember" />
                  {index < activity.length - 1 && (
                    <span className="absolute top-3.5 h-[calc(100%-0.25rem)] w-px bg-land-line" />
                  )}
                </span>
                <p className="text-[12.5px] leading-snug text-land-ink">{entry}</p>
              </li>
            ))}
          </ol>
        </Tile>
      </div>

      <p className="text-[11.5px] leading-relaxed text-land-muted">{t(lang, 'dash.note')}</p>
    </div>
  )
}
