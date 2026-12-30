import { Ban, Check, Clock, X } from 'lucide-react'
import { cn } from 'cn'
import { useLanguage } from '@/state/contexts'

const looks = {
  pending: { icon: Clock, className: 'bg-warm text-warm-foreground' },
  accepted: { icon: Check, className: 'bg-[#dff3e3] text-[#14532d]' },
  rejected: { icon: X, className: 'bg-secondary text-secondary-foreground' },
  cancelled: { icon: Ban, className: 'bg-muted text-muted-foreground' },
}

// title: اسم المشتري عند البائع، أو اسم المطبخ عند المشتري
export function BookingCard({ booking, title, details, note, children }) {
  const { t, text, num, day } = useLanguage()
  const { icon: Icon, className } = looks[booking.status]

  return (
    <li className="grid gap-5 rounded-3xl border p-5 sm:p-7 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10">
      <div>
        <p className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold', className)}>
          <Icon className="size-4" aria-hidden="true" /> {t.bookings.status[booking.status]}
        </p>
        <h2 className="mt-3 text-xl leading-snug font-bold wrap-anywhere">{title}</h2>
        {details}
        <p className="mt-3 text-sm text-muted-foreground">{t.cart.date}</p>
        <p className="font-bold">{day(booking.date)}</p>
      </div>
      <div className="flex flex-col">
        <ul className="divide-y">
          {booking.items.map((item) => (
            <li key={item.id} className="flex items-baseline gap-3 py-2.5 first:pt-0">
              <span className="w-9 shrink-0 font-heading font-bold text-primary tabular-nums">{num(item.qty)}×</span>
              <span className="min-w-0 flex-1 font-semibold wrap-anywhere">
                {text(item.name)} <span className="font-normal text-muted-foreground">({text(item.portion)})</span>
              </span>
              <span className="whitespace-nowrap tabular-nums">{t.market.price(num(item.price * item.qty))}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between gap-3 border-t pt-3 font-heading text-lg font-bold">
          <span>{t.cart.total}</span>
          <span className="tabular-nums">{t.market.price(num(booking.total))}</span>
        </p>
        {note && <p className="mt-3 text-sm leading-relaxed wrap-anywhere">{note}</p>}
        {children && <div className="mt-auto flex flex-wrap gap-2 pt-5">{children}</div>}
      </div>
    </li>
  )
}
