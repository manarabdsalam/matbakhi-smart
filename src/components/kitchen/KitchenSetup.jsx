import { useState } from 'react'
import { Field } from '@/components/shared/basics'
import { Button } from '@/components/ui/button'
import { useAuth, useLanguage } from '@/state/contexts'

// لمشتري عنده حساب وعايز يبدأ يبيع
export function KitchenSetup() {
  const { t } = useLanguage()
  const { openKitchen } = useAuth()
  const [form, setForm] = useState({ kitchen: '', area: '' })
  const [submitted, setSubmitted] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    const invalid = ['kitchen', 'area'].find((key) => !form[key].trim())
    if (invalid) document.getElementById(`setup-${invalid}`)?.focus()
    else openKitchen(form)
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-lg gap-5 rounded-2xl border p-6 sm:p-8">
      <h2 className="text-xl font-extrabold">{t.kitchen.setupTitle}</h2>
      {['kitchen', 'area'].map((key) => (
        <Field
          key={key}
          id={`setup-${key}`}
          label={t.auth[key]}
          value={form[key]}
          maxLength={60}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          error={submitted && !form[key].trim() ? t.auth[`${key}Error`] : null}
        />
      ))}
      <Button type="submit" className="h-12 text-base">{t.kitchen.setupSubmit}</Button>
    </form>
  )
}
