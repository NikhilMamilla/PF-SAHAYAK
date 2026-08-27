import { useEffect, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { JourneyStrip } from '@/components/claim/JourneyStrip'

export function DecoderPage() {
  const { member, sessionId, lang, setDecode, setFixIssue, claimDraft, setClaimDraft, setDecodeQuery } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const prefillId = (location.state as { remark_id?: string } | null)?.remark_id
  const [text, setText] = useState('')
  const [remarks, setRemarks] = useState<{ remark_id: string; raw_text: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [unrecognized, setUnrecognized] = useState<string[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.remarks().then(setRemarks).catch(() => setRemarks([]))
  }, [])

  useEffect(() => {
    if (prefillId) {
      void explain({ remark_id: prefillId })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillId])

  async function explain(payload: { remark_text?: string; remark_id?: string }) {
    setLoading(true)
    setError('')
    setUnrecognized(null)
    try {
      const res = await api.decodeRemark({ ...payload, member_id: member?.member_id, session_id: sessionId, lang })
      if (!res.matched_remark_id) {
        setUnrecognized(res.candidates || [])
        return
      }
      setDecode(res)
      setDecodeQuery(payload)
      if (member && !claimDraft) {
        setClaimDraft({
          member_id: member.member_id,
          category: 'special_circumstances',
          stated_reason_category: 'unemployment',
          requested_amount: 180000,
          includes_eps_component: false,
        })
      }
      setFixIssue({
        rule_id: res.rule_ids?.[0] || 'R-06',
        title: res.matched_remark_id,
        explanation: res.explanation || '',
        steps: res.fix_steps || [],
        returnTo: '/claims/decoder/result',
      })
      navigate('/claims/decoder/result')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'dec.entry.error'))
    } finally {
      setLoading(false)
    }
  }

  function remarkLabel(id: string, raw: string) {
    const translated = t(lang, `rmk.${id}`)
    return translated === `rmk.${id}` ? raw : translated
  }

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <JourneyStrip current="/claims/decoder" />
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'dec.entry.title')}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t(lang, 'dec.entry.lead')}</p>
      </div>
      {!member && (
        <p className="text-small leading-relaxed text-muted-foreground">
          {t(lang, 'dec.entry.optionalLead')}{' '}
          <Link className="text-primary font-semibold" to="/demo-login">
            {t(lang, 'dec.entry.optionalLink')}
          </Link>{' '}
          {t(lang, 'dec.entry.optionalTail')}
        </p>
      )}
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          void explain({ remark_text: text })
        }}
      >
        <label className="font-semibold" htmlFor="remark">
          {t(lang, 'dec.entry.paste')}
        </label>
        <Textarea id="remark" value={text} onChange={(e) => setText(e.target.value)} placeholder={t(lang, 'dec.entry.placeholder')} />
        <Button type="submit" disabled={loading || !text.trim()}>
          {loading ? t(lang, 'dec.entry.matching') : t(lang, 'dec.entry.explain')}
        </Button>
      </form>
      {error && <p className="text-fail">{error}</p>}
      {unrecognized && (
        <Card>
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'dec.entry.unknown')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'dec.entry.unknownDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {remarks
              .filter((r) => unrecognized.includes(r.remark_id))
              .map((r) => (
                <Button key={r.remark_id} variant="outline" onClick={() => explain({ remark_id: r.remark_id })}>
                  {remarkLabel(r.remark_id, r.raw_text)}
                </Button>
              ))}
          </CardContent>
        </Card>
      )}
      <div>
        <h2 className="mb-3 text-base leading-snug break-words">{t(lang, 'dec.entry.pick')}</h2>
        <div className="grid gap-2">
          {remarks.map((r) => (
            <Button key={r.remark_id} variant="outline" className="h-auto justify-start whitespace-normal py-3" onClick={() => explain({ remark_id: r.remark_id })}>
              {remarkLabel(r.remark_id, r.raw_text)}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
