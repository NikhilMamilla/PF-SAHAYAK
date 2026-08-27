import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/StatusBadge'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

export function NominationPage() {
  const { member, setMember, sessionId, claimDraft, lang } = useSession()
  const [name, setName] = useState('')
  const [rel, setRel] = useState('')
  const [share, setShare] = useState('100')
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (member) {
      const res = await api.simulateFix({
        member_id: member.member_id,
        session_id: sessionId,
        member,
        claim: claimDraft,
        rule_id: 'R-12',
      })
      setMember(res.member)
    }
    setDone(true)
  }

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'nom.title')}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t(lang, 'nom.lead')}</p>
      </div>
      {member && (
        <StatusBadge
          status={member.nomination_filed ? 'pass' : 'info'}
          label={member.nomination_filed ? t(lang, 'nom.filed') : t(lang, 'nom.notFiled')}
        />
      )}
      {done ? (
        <Card className="border-pass">
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'nom.done')}</CardTitle>
            <CardDescription>
              {name || t(lang, 'nom.name')} · {rel || t(lang, 'nom.relSpouse')} · {share}%
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label className="block space-y-1 font-semibold">
            {t(lang, 'nom.name')}
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="block space-y-1 font-semibold">
            {t(lang, 'nom.rel')}
            <Input value={rel} onChange={(e) => setRel(e.target.value)} placeholder={t(lang, 'nom.relSpouse')} required />
          </label>
          <label className="block space-y-1 font-semibold">
            {t(lang, 'nom.share')}
            <Input type="number" min={1} max={100} value={share} onChange={(e) => setShare(e.target.value)} required />
          </label>
          <Button type="submit">{t(lang, 'nom.submit')}</Button>
        </form>
      )}
    </div>
  )
}
