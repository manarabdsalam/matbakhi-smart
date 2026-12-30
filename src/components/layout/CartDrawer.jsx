import { useState } from 'react'
import { CircleAlert, CircleCheck, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, Field } from '@/components/shared/basics'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { earliestDate, toLatinDigits } from '@/lib/kitchen'
import { useAuth, useBookings, useCart, useLanguage } from '@/state/contexts'

export function CartDrawer() {
  const { t, dir, text, num, day } = useLanguage()
  const { lines, open, setOpen, change, clear, total } = useCart()
  const { user } = useAuth()
  const { sent, book } = useBookings()
  const emptyForm = { name: user?.name ?? '', phone: '', date: '' }
  const [form, setForm] = useState(emptyForm)
  const [submitted, setSubmitted] = useState(false)
  const [booking, setBooking] = useState(null)
  const [failed, setFailed] = useState(false)

  const minDate = earliestDate(Math.max(1, ...lines.map((l) => l.product.leadDays)))
  const phone = toLatinDigits(form.phone).replace(/[\s-]/g, '')
  const errors = {
    name: form.name.trim() ? null : t.cart.nameError,
    phone: /^01[0125]\d{8}$/.test(phone) ? null : t.cart.phoneError,
    date: form.date >= minDate ? null : t.cart.dateError(day(minDate)),
  }

  const field = (key) => ({
    id: `order-${key}`,
    label: t.cart[key],
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    error: submitted ? errors[key] : null,
  })

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    const firstInvalid = Object.keys(errors).find((key) => errors[key])
    if (firstInvalid) {
      document.getElementById(`order-${firstInvalid}`)?.focus()
      return
    }
    const details = { name: form.name.trim(), phone, date: form.date }
    const saved = book(lines, details)
    setFailed(!saved)
    if (!saved) return
    setBooking(details)
    clear()
    setForm(emptyForm)
    setSubmitted(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setBooking(null)
      }}
    >
      <SheetContent side={dir === 'rtl' ? 'left' : 'right'} closeLabel={t.close} className="w-full! gap-0 overflow-y-auto sm:max-w-md!">
        <SheetHeader className="border-b pe-14">
          <SheetTitle className="text-lg font-extrabold">{t.cart.title}</SheetTitle>
          <SheetDescription>{t.cart.description}</SheetDescription>
        </SheetHeader>

        {booking && lines.length === 0 ? (
          <div className="m-4 rounded-xl bg-secondary p-6 text-center text-secondary-foreground" role="status">
            <CircleCheck className="mx-auto size-10" aria-hidden="true" />
            <p className="mt-3 text-lg font-extrabold">{t.cart.doneTitle}</p>
            <p className="mt-1">{t.cart.done(booking.name, day(booking.date))}</p>
            <p className="mt-1 text-xs">{t.cart.demo}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button asChild className="h-11 px-5"><Link to="/orders" onClick={() => { setBooking(null); setOpen(false) }}>{t.bookings.follow}</Link></Button>
              <Button variant="outline" className="h-11 px-5" onClick={() => { setBooking(null); setOpen(false) }}>{t.close}</Button>
            </div>
          </div>
        ) : lines.length === 0 ? (
          <div className="p-4"><EmptyState title={t.cart.empty} text={t.cart.emptyText} />
            {sent.length > 0 && <Button asChild variant="outline" className="mt-4 h-11 w-full"><Link to="/orders" onClick={() => setOpen(false)}>{t.bookings.sent} ({sent.length})</Link></Button>}
          </div>
        ) : (
          <>
            <ul className="divide-y px-4">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{text(product.name)}</p>
                    <p className="text-muted-foreground">{t.market.price(num(product.price * qty))}</p>
                  </div>
                  <Button variant="outline" className="size-10" onClick={() => change(product.id, -1)} aria-label={t.cart.less(text(product.name))}><Minus /></Button>
                  <span className="w-6 text-center font-bold tabular-nums">{qty}</span>
                  <Button variant="outline" className="size-10" disabled={qty >= 20} onClick={() => change(product.id, 1)} aria-label={t.cart.more(text(product.name))}><Plus /></Button>
                </li>
              ))}
            </ul>
            <form onSubmit={submit} noValidate className="mt-auto grid gap-4 border-t bg-muted p-4">
              <Field {...field('name')} autoComplete="name" maxLength={60} />
              <Field {...field('phone')} type="tel" autoComplete="tel" maxLength={16} />
              <Field {...field('date')} type="date" min={minDate} />
              <div className="flex items-center justify-between text-lg font-extrabold">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">{t.market.price(num(total))}</span>
              </div>
              {failed && <p role="alert" className="flex items-center gap-2 text-sm font-semibold text-destructive"><CircleAlert className="size-4 shrink-0" aria-hidden="true" /> {t.bookings.storageFull}</p>}
              <Button type="submit" className="h-12 text-base">{t.cart.submit}</Button>
              <p className="text-center text-xs text-muted-foreground">{t.cart.demo}</p>
            </form>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
