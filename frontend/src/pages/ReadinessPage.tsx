import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, Check, ClipboardCheck, Mic, Sparkles, Wand2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ProgressTracker } from '@/components/ProgressTracker'
import { api } from '@/lib/api'
import { t, tf, overallLabel } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, emberButton, focusRing, glassCard, neuCard, skeuCard } from '@/components/landing/styles'
import { JourneyStrip } from '@/components/claim/JourneyStrip'
import { evaluateClaim } from '@shared/evaluateClaim'
import type { ClaimRequest } from '@/types'

type QuestionKey =
  | 'employment_status'
  | 'exit_date_iso'
  | 'approx_service_months'
  | 'requested_amount'
  | 'category'
  | 'stated_reason_category'
  | 'aadhaar'
  | 'pan'
  | 'bank'
  | 'includes_eps'

type Answers = Record<QuestionKey, string>
type Source = 'profile' | 'text' | 'user'

type Question = {
  key: QuestionKey
  labelKey: string
  hintKey: string
  kind: 'select' | 'date' | 'number' | 'yesno'
  options?: { value: string; labelKey: string }[]
  allowNotSure?: boolean
}

const QUESTIONS: Question[] = [
  {
    key: 'employment_status',
    labelKey: 'ready.employment',
    hintKey: 'ready.h.employment',
    kind: 'select',
    options: [
      { value: 'employed', labelKey: 'ready.employed' },
      { value: 'recently_exited', labelKey: 'ready.exited' },
      { value: 'long_term_unemployed', labelKey: 'ready.unemployed' },
    ],
  },
  { key: 'exit_date_iso', labelKey: 'ready.exitDate', hintKey: 'ready.h.exitDate', kind: 'date' },
  { key: 'approx_service_months', labelKey: 'ready.service', hintKey: 'ready.h.service', kind: 'number' },
  { key: 'requested_amount', labelKey: 'ready.amount', hintKey: 'ready.h.amount', kind: 'number' },
  {
    key: 'category',
    labelKey: 'ready.category',
    hintKey: 'ready.h.category',
    kind: 'select',
    options: [
      { value: 'essential_needs', labelKey: 'cat.essential_needs' },
      { value: 'housing', labelKey: 'cat.housing' },
      { value: 'special_circumstances', labelKey: 'cat.special_circumstances' },
      { value: 'full_settlement', labelKey: 'cat.full_settlement' },
    ],
  },
  {
    key: 'stated_reason_category',
    labelKey: 'ready.reason',
    hintKey: 'ready.h.reason',
    kind: 'select',
    options: [
      { value: 'medical', labelKey: 'cat.medical' },
      { value: 'education', labelKey: 'cat.education' },
      { value: 'marriage', labelKey: 'cat.marriage' },
      { value: 'housing', labelKey: 'cat.housing' },
      { value: 'unemployment', labelKey: 'cat.unemployment' },
      { value: 'retirement', labelKey: 'cat.retirement' },
    ],
  },
  { key: 'aadhaar', labelKey: 'ready.aadhaarQ', hintKey: 'ready.h.aadhaar', kind: 'yesno', allowNotSure: true },
  { key: 'pan', labelKey: 'ready.panQ', hintKey: 'ready.h.pan', kind: 'yesno', allowNotSure: true },
  { key: 'bank', labelKey: 'ready.bankQ', hintKey: 'ready.h.bank', kind: 'yesno', allowNotSure: true },
  { key: 'includes_eps', labelKey: 'ready.eps', hintKey: 'ready.h.eps', kind: 'yesno' },
]

const SAMPLE_CLAIMS: Record<string, Partial<Answers>> = {
  'demo-001': { category: 'essential_needs', stated_reason_category: 'medical', requested_amount: '150000' },
  'demo-002': { category: 'essential_needs', stated_reason_category: 'medical', requested_amount: '150000' },
  'demo-003': { category: 'housing', stated_reason_category: 'housing', requested_amount: '300000' },
  'demo-004': { category: 'special_circumstances', stated_reason_category: 'unemployment', requested_amount: '180000' },
}

const EMPTY: Answers = {
  employment_status: '',
  exit_date_iso: '',
  approx_service_months: '',
  requested_amount: '',
  category: '',
  stated_reason_category: '',
  aadhaar: '',
  pan: '',
  bank: '',
  includes_eps: '',
}

const selectClass =
  'neu-inset mt-2 flex h-11 w-full appearance-none rounded-2xl border-0 px-4 text-[15px] text-land-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-land-ember'

const inputClass =
  'neu-inset mt-2 flex h-11 w-full rounded-2xl border-0 px-4 text-[15px] text-land-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-land-ember'

function monthsSince(iso: string) {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return null
  return Math.max(0, Math.round((Date.now() - then) / (1000 * 60 * 60 * 24 * 30.44)))
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="neu inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-land-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-land-ember" aria-hidden />
      {children}
    </p>
  )
}

export function ReadinessPage() {
  const { member, sessionId, lang, setClaimDraft, setEligibility, setMember, setIntakeExtracted, intakeExtracted } = useSession()
  const navigate = useNavigate()

  const [phase, setPhase] = useState<'intake' | 'questions' | 'review'>('intake')
  const [text, setText] = useState('')
  const [answers, setAnswers] = useState<Answers>(EMPTY)
  const [sources, setSources] = useState<Partial<Record<QuestionKey, Source>>>({})
  const [step, setStep] = useState(0)
  const [fieldError, setFieldError] = useState('')
  const [reading, setReading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [compare, setCompare] = useState(false)

  useEffect(() => {
    if (!member) return
    setAnswers((prev) => ({
      ...prev,
      employment_status: member.employment_status || prev.employment_status,
      approx_service_months: String(member.approx_service_months),
      aadhaar: member.kyc.aadhaar_seeded ? 'yes' : 'no',
      pan: member.kyc.pan_linked ? 'yes' : 'no',
      bank: member.kyc.bank_verified ? 'yes' : 'no',
    }))
    setSources((prev) => ({
      ...prev,
      employment_status: prev.employment_status || 'profile',
      approx_service_months: prev.approx_service_months || 'profile',
      aadhaar: prev.aadhaar || 'profile',
      pan: prev.pan || 'profile',
      bank: prev.bank || 'profile',
    }))
  }, [member])

  /** The exit-date question only applies to members who have left a job. */
  const active = useMemo(
    () => QUESTIONS.filter((q) => q.key !== 'exit_date_iso' || answers.employment_status !== 'employed'),
    [answers.employment_status],
  )

  useEffect(() => {
    setStep((prev) => Math.min(prev, active.length - 1))
  }, [active.length])

  const current = active[Math.min(step, active.length - 1)]
  const balance = member?.total_balance ?? 0

  function label(question: Question, value: string) {
    if (!value) return t(lang, 'ready.notSet')
    if (question.kind === 'yesno') {
      if (value === 'yes') return t(lang, 'common.yes')
      if (value === 'no') return t(lang, 'common.no')
      return t(lang, 'common.notSure')
    }
    if (question.kind === 'select') {
      const option = question.options?.find((o) => o.value === value)
      return option ? t(lang, option.labelKey) : value
    }
    if (question.key === 'requested_amount') return `₹${Number(value).toLocaleString('en-IN')}`
    if (question.key === 'approx_service_months') return tf(lang, 'dash.facts.months', { n: value })
    return value
  }

  function validate(question: Question, value: string) {
    if (!value) return t(lang, 'ready.err.required')
    if (question.key === 'requested_amount') {
      const amount = Number(value)
      if (!Number.isFinite(amount) || amount < 1 || amount > balance)
        return tf(lang, 'ready.err.amount', { max: balance.toLocaleString('en-IN') })
    }
    if (question.key === 'approx_service_months') {
      const months = Number(value)
      if (!Number.isInteger(months) || months < 0 || months > 600) return t(lang, 'ready.err.months')
    }
    if (question.key === 'exit_date_iso' && new Date(value).getTime() > Date.now()) return t(lang, 'ready.err.future')
    return ''
  }

  /** Answering never advances the wizard — only Next does. */
  function patch(key: QuestionKey, value: string, source: Source = 'user') {
    setAnswers((prev) => ({ ...prev, [key]: value }))
    setSources((prev) => ({ ...prev, [key]: source }))
    setFieldError('')
  }

  function goNext(event?: FormEvent) {
    event?.preventDefault()
    const problem = validate(current, answers[current.key])
    if (problem) {
      setFieldError(problem)
      return
    }
    setFieldError('')
    if (step >= active.length - 1) {
      setPhase('review')
      return
    }
    setStep((prev) => prev + 1)
  }

  function goBack() {
    setFieldError('')
    if (step === 0) {
      setPhase('intake')
      return
    }
    setStep((prev) => prev - 1)
  }

  function editFrom(key: QuestionKey) {
    const index = active.findIndex((q) => q.key === key)
    setStep(index < 0 ? 0 : index)
    setFieldError('')
    setPhase('questions')
  }

  async function readDescription(event: FormEvent) {
    event.preventDefault()
    if (!member) {
      navigate('/demo-login')
      return
    }
    setReading(true)
    setNotice('')
    try {
      const res = await api.intake({
        member_id: member.member_id,
        session_id: sessionId,
        free_text: text,
        lang,
        known_answers: {},
      })
      const x = res.extracted as Record<string, unknown>
      const picked: Partial<Answers> = {}
      if (x.stated_category_guess) picked.category = String(x.stated_category_guess)
      if (x.stated_reason_category) picked.stated_reason_category = String(x.stated_reason_category)
      if (x.employment_status) picked.employment_status = String(x.employment_status)
      if (x.exit_date_iso) picked.exit_date_iso = String(x.exit_date_iso)
      if (x.approx_service_months != null) picked.approx_service_months = String(x.approx_service_months)
      if (x.requested_amount != null) picked.requested_amount = String(x.requested_amount)

      setAnswers((prev) => ({ ...prev, ...picked }))
      setSources((prev) => {
        const next = { ...prev }
        for (const key of Object.keys(picked) as QuestionKey[]) next[key] = 'text'
        return next
      })
      if (Object.keys(picked).length === 0) setNotice(t(lang, 'ready.understoodNone'))
      setIntakeExtracted(x)
      setStep(0)
      setPhase('questions')
    } catch {
      setNotice(t(lang, 'ready.parseFail'))
      setStep(0)
      setPhase('questions')
    } finally {
      setReading(false)
    }
  }

  function useSample() {
    if (!member) return
    const sample = SAMPLE_CLAIMS[member.member_id]
    if (!sample) return
    setAnswers((prev) => ({ ...prev, ...sample }))
    setSources((prev) => {
      const next = { ...prev }
      for (const key of Object.keys(sample) as QuestionKey[]) next[key] = 'text'
      return next
    })
    setStep(0)
    setPhase('questions')
  }

  function startVoice() {
    const Speech = (
      window as unknown as {
        webkitSpeechRecognition?: new () => {
          lang: string
          onresult: ((ev: { results: { 0: { 0: { transcript: string } } } }) => void) | null
          start: () => void
        }
      }
    ).webkitSpeechRecognition
    if (!Speech) {
      setNotice(t(lang, 'ready.voiceOff'))
      return
    }
    const rec = new Speech()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.onresult = (ev) => {
      const said = ev.results[0][0].transcript
      setText((prev) => (prev ? `${prev} ${said}` : said))
    }
    rec.start()
  }

  async function runCheck() {
    if (!member) return
    for (const question of active) {
      const problem = validate(question, answers[question.key])
      if (problem) {
        editFrom(question.key)
        setFieldError(problem)
        return
      }
    }
    setChecking(true)
    setError('')
    try {
      const employed = answers.employment_status === 'employed'
      const nextMember = {
        ...member,
        employment_status: answers.employment_status,
        approx_service_months: Number(answers.approx_service_months),
        months_since_exit: employed ? null : (monthsSince(answers.exit_date_iso) ?? member.months_since_exit),
        kyc: {
          ...member.kyc,
          aadhaar_seeded: answers.aadhaar === 'yes',
          pan_linked: answers.pan === 'yes',
          bank_verified: answers.bank === 'yes',
        },
      }
      const claim: ClaimRequest = {
        member_id: member.member_id,
        category: answers.category as ClaimRequest['category'],
        stated_reason_category: answers.stated_reason_category as ClaimRequest['stated_reason_category'],
        requested_amount: Number(answers.requested_amount),
        includes_eps_component: answers.includes_eps === 'yes',
      }
      setMember(nextMember)
      setClaimDraft(claim)
      setIntakeExtracted(intakeExtracted || { ...claim, employment_status: answers.employment_status })
      const result = await api.checkEligibility({
        member_id: member.member_id,
        session_id: sessionId,
        member: nextMember,
        claim,
        lang,
        goal: text,
      })
      setEligibility(result)
      navigate('/claims/readiness/result')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'ready.checkFail'))
    } finally {
      setChecking(false)
    }
  }

  if (!member) {
    return (
      <div className={cn(clayCard, 'mx-auto max-w-xl p-7 text-center')}>
        <h1 className="font-heading text-[22px] font-bold text-land-ink">{t(lang, 'ready.title')}</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'ready.pick')}</p>
        <Link to="/demo-login" className={cn(emberButton, 'mt-5')}>
          {t(lang, 'common.demoCta')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    )
  }

  const understood = (Object.keys(sources) as QuestionKey[]).filter((key) => sources[key] === 'text' && answers[key])

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <ProgressTracker stage="submitted" />
      <JourneyStrip current="/claims/readiness" />

      <header>
        <Eyebrow>{t(lang, 'ready.rules')}</Eyebrow>
        <h1 className="display-cut mt-4 font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold leading-[1.1] tracking-[-0.012em] text-land-ink">
          {t(lang, 'ready.title')}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'ready.lead')}</p>
      </header>

      {phase === 'intake' && (
        <section className={cn(clayCard, 'p-5 sm:p-6')}>
          <form onSubmit={readDescription} className="space-y-3">
            <label htmlFor="intake" className="block text-[14px] font-semibold text-land-ink">
              {t(lang, 'ready.free')}
            </label>
            <div className="relative">
              <textarea
                id="intake"
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={500}
                required
                rows={4}
                placeholder={t(lang, 'ready.placeholder')}
                className="neu-inset block w-full rounded-2xl border-0 px-4 py-3 pr-14 text-[15px] leading-relaxed text-land-ink placeholder:text-land-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-land-ember"
              />
              <button
                type="button"
                onClick={startVoice}
                aria-label={t(lang, 'common.voice')}
                title={t(lang, 'common.voice')}
                className={cn(
                  'neu absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-land-muted hover:text-land-ember active:neu-inset',
                  focusRing,
                )}
              >
                <Mic className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="text-right font-mono text-[10.5px] text-land-muted">{tf(lang, 'ready.chars', { n: text.length })}</p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button type="submit" disabled={reading} className={cn(emberButton, 'disabled:opacity-70')}>
                <Sparkles className="h-4 w-4" aria-hidden />
                {reading ? t(lang, 'ready.reading') : t(lang, 'ready.useText')}
              </button>
              {SAMPLE_CLAIMS[member.member_id] && (
                <button
                  type="button"
                  onClick={useSample}
                  className={cn(
                    'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
                    focusRing,
                  )}
                >
                  <Wand2 className="h-4 w-4" aria-hidden />
                  {t(lang, 'ready.sample')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setStep(0)
                  setPhase('questions')
                }}
                className={cn('rounded text-[13.5px] font-semibold text-land-muted hover:text-land-ember', focusRing)}
              >
                {t(lang, 'ready.skip')}
              </button>
            </div>
          </form>

          {notice && (
            <p className="neu-inset mt-4 flex gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-snug text-land-saffron">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {notice}
            </p>
          )}
        </section>
      )}

      {phase === 'questions' && (
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <ol className={cn(neuCard, 'flex flex-col gap-1.5 p-4')}>
            {active.map((question, index) => {
              const state = index === step ? 'now' : answers[question.key] ? 'done' : 'todo'
              return (
                <li key={question.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setFieldError('')
                      setStep(index)
                    }}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left transition-colors',
                      focusRing,
                      state === 'now' ? 'neu-inset' : 'hover:text-land-ember',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-bold',
                        state === 'now'
                          ? 'skeu-ember text-land-bg'
                          : state === 'done'
                            ? 'neu text-land-jade'
                            : 'neu text-land-muted',
                      )}
                    >
                      {state === 'done' ? <Check className="h-3 w-3" aria-hidden /> : index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          'block truncate text-[13px] leading-snug',
                          state === 'now' ? 'font-semibold text-land-ink' : 'text-land-muted',
                        )}
                      >
                        {t(lang, question.labelKey)}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <form onSubmit={goNext} className={cn(clayCard, 'flex flex-col p-5 sm:p-6')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-land-muted">
                {tf(lang, 'ready.q.of', { n: step + 1, total: active.length })}
              </p>
              {sources[current.key] && (
                <p className="neu rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-land-muted">
                  {t(lang, `ready.src.${sources[current.key]}`)}
                </p>
              )}
            </div>

            <div className="neu-inset mt-3 h-1.5 overflow-hidden rounded-full" aria-hidden>
              <span
                className="block h-full rounded-full bg-land-ember transition-[width] duration-300"
                style={{ width: `${((step + 1) / active.length) * 100}%` }}
              />
            </div>

            <div className="mt-5 flex-1">
              <h2 className="font-heading text-[18px] font-bold leading-snug text-land-ink">
                {t(lang, current.labelKey)}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-land-muted">
                {current.key === 'requested_amount'
                  ? tf(lang, 'ready.h.amount', { bal: balance.toLocaleString('en-IN') })
                  : t(lang, current.hintKey)}
              </p>

              {current.kind === 'select' && (
                <select
                  className={selectClass}
                  value={answers[current.key]}
                  onChange={(event) => patch(current.key, event.target.value)}
                  aria-label={t(lang, current.labelKey)}
                >
                  <option value="">{t(lang, 'common.select')}</option>
                  {current.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(lang, option.labelKey)}
                    </option>
                  ))}
                </select>
              )}

              {current.kind === 'date' && (
                <input
                  type="date"
                  className={inputClass}
                  value={answers[current.key]}
                  onChange={(event) => patch(current.key, event.target.value)}
                  aria-label={t(lang, current.labelKey)}
                />
              )}

              {current.kind === 'number' && (
                <input
                  type="number"
                  inputMode="numeric"
                  min={current.key === 'requested_amount' ? 1 : 0}
                  max={current.key === 'requested_amount' ? balance : 600}
                  className={inputClass}
                  value={answers[current.key]}
                  onChange={(event) => patch(current.key, event.target.value)}
                  aria-label={t(lang, current.labelKey)}
                />
              )}

              {current.kind === 'yesno' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {['yes', 'no', ...(current.allowNotSure ? ['not_sure'] : [])].map((option) => {
                    const selected = answers[current.key] === option
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => patch(current.key, option)}
                        aria-pressed={selected}
                        className={cn(
                          'inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-colors',
                          focusRing,
                          selected ? 'skeu-ember text-land-bg' : 'neu text-land-ink hover:text-land-ember',
                        )}
                      >
                        {option === 'yes'
                          ? t(lang, 'common.yes')
                          : option === 'no'
                            ? t(lang, 'common.no')
                            : t(lang, 'common.notSure')}
                      </button>
                    )
                  })}
                </div>
              )}

              {fieldError && (
                <p role="alert" className="mt-3 flex gap-2 text-[13px] font-medium text-land-ember">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  {fieldError}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={goBack}
                className={cn(
                  'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
                  focusRing,
                )}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {t(lang, 'ready.back')}
              </button>
              <button type="submit" className={emberButton}>
                {step >= active.length - 1 ? t(lang, 'ready.toReview') : t(lang, 'ready.next')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </form>
        </div>
      )}

      {phase === 'review' && (
        <section className={cn(clayCard, 'p-5 sm:p-6')}>
          <h2 className="font-heading text-[18px] font-bold leading-snug text-land-ink">{t(lang, 'ready.review')}</h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-land-muted">{t(lang, 'ready.reviewDesc')}</p>

          <ul className="mt-4 space-y-2">
            {active.map((question) => (
              <li key={question.key} className={cn(neuCard, 'flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3')}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] text-land-muted">{t(lang, question.labelKey)}</span>
                  <span className="block text-[14.5px] font-semibold leading-snug text-land-ink">
                    {label(question, answers[question.key])}
                  </span>
                </span>
                {sources[question.key] && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-land-muted">
                    {t(lang, `ready.src.${sources[question.key]}`)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => editFrom(question.key)}
                  className={cn('rounded text-[13px] font-semibold text-land-ember hover:underline', focusRing)}
                >
                  {t(lang, 'ready.edit')}
                </button>
              </li>
            ))}
          </ul>

          {understood.length > 0 && (
            <div className={cn(glassCard, 'mt-4 p-4')}>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">
                {t(lang, 'ready.understood')}
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {understood.map((key) => {
                  const question = QUESTIONS.find((q) => q.key === key)
                  if (!question) return null
                  return (
                    <li key={key} className="neu rounded-full px-3.5 py-1.5 text-[12.5px] text-land-ink">
                      {label(question, answers[key])}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 flex gap-2 text-[13.5px] font-medium text-land-ember">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => setCompare((open) => !open)}
            className={cn('mt-4 rounded text-[13px] font-semibold text-land-ember hover:underline', focusRing)}
          >
            {compare ? t(lang, 'ready.compare.hide') : t(lang, 'ready.compare')}
          </button>
          {compare && member && (
            <div className="mt-3">
              <p className="text-[12.5px] text-land-muted">{t(lang, 'ready.compare.note')}</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                {(['essential_needs', 'housing', 'special_circumstances'] as const).map((category) => {
                  const monthsRaw = Number(answers.approx_service_months)
                  const amountRaw = Number(answers.requested_amount)
                  const previewMember = {
                    ...member,
                    employment_status: answers.employment_status || member.employment_status,
                    approx_service_months:
                      answers.approx_service_months !== '' && Number.isFinite(monthsRaw)
                        ? monthsRaw
                        : member.approx_service_months,
                    kyc: {
                      ...member.kyc,
                      aadhaar_seeded: answers.aadhaar === 'yes',
                      pan_linked: answers.pan === 'yes',
                      bank_verified: answers.bank === 'yes',
                    },
                  }
                  const previewClaim: ClaimRequest = {
                    member_id: member.member_id,
                    category,
                    stated_reason_category: (answers.stated_reason_category ||
                      'unclear') as ClaimRequest['stated_reason_category'],
                    requested_amount: Number.isFinite(amountRaw) && amountRaw > 0 ? amountRaw : 1,
                    includes_eps_component: answers.includes_eps === 'yes',
                  }
                  const { overall_status, rules } = evaluateClaim(previewMember, previewClaim)
                  const hits = rules.filter((r: { status: string }) => r.status === 'FAIL' || r.status === 'WARNING').length
                  return (
                    <li key={category} className={cn(neuCard, 'p-3')}>
                      <p className="text-[13px] font-semibold text-land-ink">{t(lang, `cat.${category}`)}</p>
                      <p className="mt-1 text-[12.5px] text-land-muted">{overallLabel(lang, overall_status)}</p>
                      <p className="mt-1 font-mono text-[10px] text-land-muted">{hits} FAIL/WARN</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setStep(0)
                setPhase('questions')
              }}
              className={cn(
                'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
                focusRing,
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {t(lang, 'ready.back')}
            </button>
            <button
              type="button"
              onClick={() => void runCheck()}
              disabled={checking}
              className={cn(emberButton, 'disabled:opacity-70')}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden />
              {checking ? t(lang, 'ready.checking') : t(lang, 'ready.cta')}
            </button>
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed text-land-muted">{t(lang, 'ready.checkNote')}</p>
        </section>
      )}

      {phase === 'questions' && notice && (
        <p className={cn(skeuCard, 'flex gap-2.5 px-4 py-3 text-[13.5px] leading-snug text-land-saffron')}>
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {notice}
        </p>
      )}
    </div>
  )
}
