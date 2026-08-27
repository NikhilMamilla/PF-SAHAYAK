import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, KeyRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { EVALUATOR_EMAIL, EVALUATOR_PASSWORD, useAuth } from '@/context/AuthContext'
import { useSession } from '@/context/SessionContext'
import { AuthField, AuthShell } from '@/components/landing/AuthShell'
import { emberButton, focusRing } from '@/components/landing/styles'
import { useTheme } from '@/context/ThemeContext'

function authMessage(code: string, lang: 'en' | 'hi') {
  if (code === 'auth/too-many-requests') return t(lang, 'login.err.rate')
  if (code === 'auth/invalid-email') return t(lang, 'login.err.invalid')
  if (code === 'auth/network-request-failed') return t(lang, 'login.err.network')
  return t(lang, 'login.err.wrong')
}

export function LoginPage() {
  const { theme, toggleTheme } = useTheme()
  const { signIn } = useAuth()
  const { lang } = useSession()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(nextEmail = email, nextPassword = password) {
    setError('')
    setBusy(true)
    try {
      await signIn(nextEmail, nextPassword)
      navigate('/demo-login', { replace: true })
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: string }).code) : ''
      setError(authMessage(code, lang))
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void submit()
  }

  function autofill() {
    setEmail(EVALUATOR_EMAIL)
    setPassword(EVALUATOR_PASSWORD)
    void submit(EVALUATOR_EMAIL, EVALUATOR_PASSWORD)
  }

  return (
    <AuthShell theme={theme} onToggleTheme={toggleTheme} title={t(lang, 'login.title')}>
      <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
        <AuthField
          label={t(lang, 'login.email')}
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <AuthField
          label={t(lang, 'login.password')}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && (
          <p role="alert" className="neu-inset flex gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-snug text-land-ember">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={cn(emberButton, 'w-full disabled:opacity-70')}>
          {busy ? t(lang, 'login.signing') : t(lang, 'login.submit')}
          {!busy && <ArrowRight className="h-4 w-4" aria-hidden />}
        </button>
      </form>

      <div className="glass mt-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-jade">
            {t(lang, 'login.eval.title')}
          </p>
          <p className="mt-1.5 font-mono text-[13px] text-land-ink">
            {EVALUATOR_EMAIL} <span className="text-land-muted">·</span> {EVALUATOR_PASSWORD}
          </p>
        </div>
        <button
          type="button"
          onClick={autofill}
          disabled={busy}
          className={cn(
            'neu inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-semibold text-land-jade active:neu-inset disabled:opacity-70',
            focusRing,
          )}
        >
          <KeyRound className="h-3.5 w-3.5" aria-hidden />
          {t(lang, 'login.eval.cta')}
        </button>
      </div>

      <p className="mt-5 text-[14px] text-land-muted">
        {t(lang, 'login.noAccount')}{' '}
        <Link to="/signup" className={cn('font-semibold text-land-ember hover:underline', focusRing)}>
          {t(lang, 'login.createOne')}
        </Link>
      </p>
    </AuthShell>
  )
}
