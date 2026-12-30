import { useState } from 'react'
import { ChoiceGroup, Field, PageHeader } from '@/components/shared/basics'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import mealPlans from '@/data/mealPlans.json'
import { dailyCalories, parseInRange } from '@/lib/kitchen'
import { useLanguage } from '@/state/contexts'

const limits = { weight: [30, 300], height: [120, 230], age: [18, 100] }

function Bar({ label, value, max, className }) {
  const { t, num } = useLanguage()
  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-extrabold whitespace-nowrap tabular-nums">{t.kcal(num(value))}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-background" aria-hidden="true">
        <div className={`h-full rounded-full transition-[width] ${className}`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  )
}

function CalorieCalculator({ planTotal }) {
  const { t, num } = useLanguage()
  const [form, setForm] = useState({ weight: '', height: '', age: '' })
  const [sex, setSex] = useState('female')
  const [activity, setActivity] = useState('1.375')

  const values = Object.fromEntries(Object.entries(limits).map(([key, [min, max]]) => [key, parseInRange(form[key], min, max)]))
  const ready = Object.values(values).every(Boolean)
  const need = ready ? dailyCalories({ ...values, sex, activity: Number(activity) }) : null
  const diff = ready ? planTotal - need : 0
  const verdict = Math.abs(diff) <= 75 ? t.health.equal : diff < 0 ? t.health.under(num(-diff)) : t.health.over(num(diff))

  return (
    <section className="rounded-3xl bg-secondary p-5 sm:p-8" aria-labelledby="calc-title">
      <h2 id="calc-title" className="text-2xl font-black">{t.health.calcTitle}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {Object.entries(limits).map(([key, [min, max]]) => {
          const range = t.health.range(min, max)
          return (
            <Field
              key={key}
              id={key}
              label={t.health[key]}
              inputMode="decimal"
              maxLength={6}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              hint={range}
              error={form[key] && !values[key] ? range : null}
            />
          )
        })}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ChoiceGroup label={t.health.sex} name="sex" value={sex} onChange={setSex} options={Object.entries(t.health.sexes).map(([value, label]) => ({ value, label }))} />
        <div>
          <Label htmlFor="activity" className="mb-2 font-semibold">{t.health.activity}</Label>
          <NativeSelect id="activity" className="w-full rounded-lg bg-background [&>select]:h-11" value={activity} onChange={(e) => setActivity(e.target.value)}>
            {Object.entries(t.health.activities).sort().map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
          </NativeSelect>
        </div>
      </div>

      <div className="mt-6 border-t border-input pt-5" aria-live="polite">
        {ready ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm">{t.health.need}</p>
              <p className="font-heading text-4xl font-black text-primary tabular-nums">{t.kcal(num(need))}</p>
            </div>
            <Bar label={t.health.need} value={need} max={Math.max(need, planTotal)} className="bg-primary" />
            <Bar label={t.health.plan} value={planTotal} max={Math.max(need, planTotal)} className="bg-[#f0b323]" />
            <p className="font-bold">{verdict} {diff < -700 && t.health.bigGap}</p>
          </div>
        ) : (
          <p>{t.health.fill}</p>
        )}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t.health.note}</p>
    </section>
  )
}

export function HealthPage() {
  const { t, text, num, locale } = useLanguage()
  const [goal, setGoal] = useState('lose')
  const meals = mealPlans[goal]
  const total = meals.reduce((sum, m) => sum + m.calories, 0)
  const formatTime = (time) => new Date(`2000-01-01T${time}`).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true })

  return (
    <>
      <PageHeader title={t.health.title} text={t.health.text} arts={['bread', 'shakshuka', 'molokhia']} />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        <ChoiceGroup label={t.health.goalLabel} name="goal" value={goal} onChange={setGoal} options={Object.entries(t.health.goals).map(([value, label]) => ({ value, label }))} />
        <div className="mt-8 grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="plan-title">
            <h2 id="plan-title" className="text-2xl font-black">{t.health.dayPlan}</h2>
            <ol className="mt-3 divide-y border-y">
              {meals.map((meal) => (
                <li key={meal.slot} className="flex gap-4 py-6">
                  <time dateTime={meal.time} className="w-18 shrink-0 text-sm font-bold text-primary tabular-nums">{formatTime(meal.time)}</time>
                  <div className="flex-1">
                    <h3 className="font-heading text-lg font-bold">{t.health.slots[meal.slot]}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{text(meal.name)}</p>
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{t.kcal(meal.calories)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-center justify-between rounded-2xl bg-sun p-5 font-heading text-lg font-black text-wine" aria-live="polite">
              <span>{t.health.total}</span>
              <span className="tabular-nums">{t.kcal(num(total))}</span>
            </p>
          </section>
          <CalorieCalculator planTotal={total} />
        </div>
      </div>
    </>
  )
}
