import { useState } from 'react'
import { ChoiceGroup, Field } from '@/components/shared/basics'
import { doughs, parseInRange } from '@/lib/kitchen'
import { useLanguage } from '@/state/contexts'

export function BakingCalculator() {
  const { t, num } = useLanguage()
  const [flour, setFlour] = useState('500')
  const [type, setType] = useState('bread')

  const grams = parseInRange(flour, 50, 20000)
  const rows = Object.entries(doughs[type]).map(([key, percent]) => {
    const amount = ((grams ?? 0) * percent) / 100
    return { key, percent, amount: amount < 20 ? Math.round(amount * 10) / 10 : Math.round(amount) }
  })
  const total = Math.round((grams ?? 0) + rows.reduce((sum, r) => sum + r.amount, 0))

  return (
    <section className="mt-20 rounded-3xl bg-secondary p-5 sm:p-12" aria-labelledby="baking-title">
      <h2 id="baking-title" className="text-2xl leading-tight font-black sm:text-4xl sm:leading-tight">{t.baking.title}</h2>
      <p className="mt-3 max-w-prose sm:text-lg">{t.baking.text}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div className="space-y-5">
          <Field id="flour" label={t.baking.flour} inputMode="numeric" maxLength={8} value={flour} onChange={(e) => setFlour(e.target.value)} error={grams ? null : t.baking.error} />
          <ChoiceGroup label={t.baking.type} name="dough" value={type} onChange={setType} options={Object.keys(doughs).map((value) => ({ value, label: t.baking.types[value] }))} />
          <div className="rounded-xl bg-warm p-4 text-warm-foreground">
            <h3 className="font-bold">{t.baking.tipTitle}</h3>
            <p className="mt-1 text-sm leading-relaxed">{t.baking.tips[type]}</p>
          </div>
        </div>
        <dl className="divide-y self-start rounded-xl bg-background px-5" aria-live="polite">
          {rows.map(({ key, percent, amount }) => (
            <div key={key} className="flex items-center gap-3 py-3">
              <dt className="flex-1 font-semibold">{t.baking.rows[key]} <span className="font-normal text-muted-foreground">({num(percent)}%)</span></dt>
              <dd className="text-lg font-extrabold tabular-nums">{grams ? `${num(amount)} ${t.units.g}` : '–'}</dd>
            </div>
          ))}
          <div className="flex items-center gap-3 py-4 text-primary">
            <dt className="flex-1 font-bold">{t.baking.total}</dt>
            <dd className="font-heading text-2xl font-black tabular-nums">{grams ? `${num(total)} ${t.units.g}` : '–'}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
