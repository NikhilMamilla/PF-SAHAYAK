import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSession } from '@/context/SessionContext'
import { t, tf } from '@/lib/i18n'

const ROWS = [
  { monthKey: 'pass.m.apr', ee: 1800, er: 1800, interest: 248 },
  { monthKey: 'pass.m.may', ee: 1800, er: 1800, interest: 251 },
  { monthKey: 'pass.m.jun', ee: 1800, er: 1800, interest: 255 },
  { monthKey: 'pass.m.jul', ee: 1800, er: 1800, interest: 258 },
  { monthKey: 'pass.m.aug', ee: 1800, er: 1800, interest: 262 },
  { monthKey: 'pass.m.sep', ee: 1800, er: 1800, interest: 265 },
]

export function PassbookPage() {
  const { member, lang } = useSession()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'pass.title')}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          {tf(lang, 'pass.lead', { name: member?.display_name || t(lang, 'pass.demoMember') })}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="leading-snug break-words">{t(lang, 'pass.interest')}</CardTitle>
          <CardDescription className="leading-relaxed">{t(lang, 'pass.interestDesc')}</CardDescription>
        </CardHeader>
      </Card>
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[32rem] text-left text-[15px]">
          <thead className="bg-muted text-small font-semibold">
            <tr>
              <th className="px-3 py-2">{t(lang, 'pass.month')}</th>
              <th className="px-3 py-2">{t(lang, 'pass.ee')}</th>
              <th className="px-3 py-2">{t(lang, 'pass.er')}</th>
              <th className="px-3 py-2">{t(lang, 'pass.int')}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.monthKey} className="border-t border-border">
                <td className="px-3 py-2">{t(lang, row.monthKey)}</td>
                <td className="px-3 py-2">₹{row.ee}</td>
                <td className="px-3 py-2">₹{row.er}</td>
                <td className="px-3 py-2">₹{row.interest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
