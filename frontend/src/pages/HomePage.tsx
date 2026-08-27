import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  ClipboardCheck,
  HelpCircle,
  Home as HomeIcon,
  Mic,
  RefreshCw,
  Shield,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'

const GOALS = [
  { key: 'home.goal.claim', to: '/claims/readiness', icon: Banknote },
  { key: 'home.goal.status', to: '/claims/status', icon: ClipboardCheck },
  { key: 'home.goal.kyc', to: '/profile/kyc', icon: Shield },
  { key: 'home.goal.transfer', to: '/transfer', icon: RefreshCw },
  { key: 'home.goal.nomination', to: '/nomination', icon: Users },
  { key: 'home.goal.grievance', to: '/grievance', icon: HelpCircle },
]

const CLARIFY = [
  { key: 'home.clarify.claim', to: '/claims/readiness' },
  { key: 'home.clarify.kyc', to: '/profile/kyc' },
  { key: 'home.clarify.status', to: '/claims/status' },
  { key: 'home.clarify.other', to: '/help' },
]

type BrowserSpeech = {
  lang: string
  onresult: ((ev: { results: { 0: { 0: { transcript: string } } } }) => void) | null
  start: () => void
}

export function HomePage() {
  const navigate = useNavigate()
  const { lang } = useSession()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [clarify, setClarify] = useState(false)
  const [error, setError] = useState('')

  async function onDescribe(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    setClarify(false)
    try {
      const result = await api.intent(text, lang)
      if (!result.route || result.intent === 'unclear' || result.confidence < 0.6) {
        setClarify(true)
      } else {
        navigate(result.route)
      }
    } catch {
      setError(t(lang, 'home.unsure.error'))
      setClarify(true)
    } finally {
      setLoading(false)
    }
  }

  function startVoice() {
    const Speech =
      (window as unknown as { SpeechRecognition?: new () => BrowserSpeech; webkitSpeechRecognition?: new () => BrowserSpeech })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => BrowserSpeech }).webkitSpeechRecognition
    if (!Speech) {
      setError(t(lang, 'home.unsure.voice'))
      return
    }
    const rec = new Speech()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.onresult = (ev) => {
      const said = ev.results[0]?.[0]?.transcript || ''
      setText((prev) => (prev ? `${prev} ${said}` : said))
    }
    rec.start()
  }

  return (
    <div>
      <section className="bg-primary-50 py-12 md:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="text-small font-semibold uppercase tracking-wide text-primary-700">{t(lang, 'home.tagline')}</p>
          <h1 className="font-hero mt-3 text-4xl font-bold leading-tight text-primary-900 md:text-5xl">{t(lang, 'home.title')}</h1>
          <p className="mx-auto mt-3 max-w-reading text-[15px] leading-relaxed text-muted-foreground">{t(lang, 'home.lead')}</p>
          <form onSubmit={onDescribe} className="mx-auto mt-6 flex max-w-xl flex-col gap-2 sm:flex-row">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              required
              placeholder={t(lang, 'home.unsure.placeholder')}
              aria-label={t(lang, 'home.unsure.title')}
              className="h-12 flex-1 bg-white"
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="icon" onClick={startVoice} aria-label={t(lang, 'common.voice')}>
                <Mic className="h-4 w-4" />
              </Button>
              <Button type="submit" disabled={loading || !text.trim()} className="min-w-24">
                {loading ? t(lang, 'home.unsure.loading') : t(lang, 'home.unsure.submit')}
              </Button>
            </div>
          </form>
          {error && <p className="mt-2 text-small text-fail">{error}</p>}
          {clarify && (
            <div className="mx-auto mt-4 grid max-w-xl gap-2 sm:grid-cols-2">
              <p className="sm:col-span-2 text-small text-muted-foreground">{t(lang, 'home.unsure.clarify')}</p>
              {CLARIFY.map((item) => (
                <Button key={item.to} variant="outline" asChild>
                  <Link to={item.to}>{t(lang, item.key)}</Link>
                </Button>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GOALS.map((goal) => (
            <Link
              key={goal.to + goal.key}
              to={goal.to}
              className="flex min-h-touch items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-card transition-colors hover:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <goal.icon className="h-5 w-5 shrink-0 text-primary-700" aria-hidden />
              <span className="font-semibold leading-snug break-words">{t(lang, goal.key)}</span>
              <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </div>

        <Card className="border-accent-teal/30 bg-teal-100">
          <CardHeader>
            <CardTitle className="leading-snug break-words text-accent-teal">{t(lang, 'home.hook.title')}</CardTitle>
            <CardDescription className="leading-relaxed text-neutral-950/80">{t(lang, 'home.hook.desc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="bg-accent-teal hover:bg-accent-teal/90">
              <Link to="/claims/readiness">{t(lang, 'home.hook.cta')}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'home.stat.title')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'home.stat.desc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-end gap-6">
            <div>
              <p className="text-h1 text-primary-700">{t(lang, 'home.stat.figure')}</p>
              <p className="text-small leading-relaxed text-muted-foreground">{t(lang, 'home.stat.caption')}</p>
            </div>
            <HomeIcon className="mb-2 h-8 w-8 shrink-0 text-primary-700" aria-hidden />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
