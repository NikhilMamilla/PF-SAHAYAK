import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useAuth } from '@/context/AuthContext'
import { useSession } from '@/context/SessionContext'
import { AuthField, AuthShell } from '@/components/landing/AuthShell'
import { emberButton, focusRing } from '@/components/landing/styles'
import { useTheme } from '@/context/ThemeContext'

function signupMessage(code: string, lang: 'en' | 'hi') {
  if (code === 'auth/email-already-in-use') return t(lang, 'signup.err.exists')
  if (code === 'auth/invalid-email') return t(lang, 'signup.err.invalid')
  if (code === 'auth/weak-password') return t(lang, 'signup.err.weak')
  if (code === 'auth/operation-not-allowed') return t(lang, 'signup.err.disabled')
  if (code === 'auth/network-request-failed') return t(lang, 'login.err.network')
  if (code === 'auth/too-many-requests') return t(lang, 'login.err.rate')
  return t(lang, 'signup.err.generic')
}

export function SignupPage() {
  const { theme, toggleTheme } = useTheme()
  const { signUp } = useAuth()
  const { lang } = useSession()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (password.length < 6) {
      setError(t(lang, 'signup.err.weak'))
      return
    }
    if (password !== confirm) {
      setError(t(lang, 'signup.err.mismatch'))
      return
    }

    setError('')
    setBusy(true)
    try {
      await signUp(name, email, password)
      navigate('/demo-login', { replace: true })
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: string }).code) : ''
      setError(signupMessage(code, lang))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell theme={theme} onToggleTheme={toggleTheme} title={t(lang, 'signup.title')}>
      <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <AuthField
            label={t(lang, 'signup.name')}
            type="text"
            autoComplete="name"
            placeholder={t(lang, 'signup.namePh')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <AuthField
            label={t(lang, 'login.email')}
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <AuthField
            label={t(lang, 'login.password')}
            type="password"
            autoComplete="new-password"
            placeholder={t(lang, 'signup.hint')}
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <AuthField
            label={t(lang, 'signup.confirm')}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={6}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            required
          />
        </div>

        {error && (
          <p role="alert" className="neu-inset flex gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-snug text-land-ember">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={cn(emberButton, 'w-full disabled:opacity-70')}>
          {busy ? t(lang, 'signup.creating') : t(lang, 'signup.submit')}
          {!busy && <ArrowRight className="h-4 w-4" aria-hidden />}
        </button>
      </form>

      <p className="mt-5 text-[14px] text-land-muted">
        {t(lang, 'signup.have')}{' '}
        <Link to="/login" className={cn('font-semibold text-land-ember hover:underline', focusRing)}>
          {t(lang, 'signup.signIn')}
        </Link>
      </p>
    </AuthShell>
  )
}
