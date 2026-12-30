import { cn } from 'cn'
import { NavLink } from 'react-router'
import { useBookings, useLanguage } from '@/state/contexts'

export function KitchenTabs() {
  const { t } = useLanguage()
  const { pending } = useBookings()
  const tabs = [
    { to: '/kitchen', label: t.kitchen.products },
    { to: '/kitchen/bookings', label: t.bookings.received, count: pending },
  ]
  return (
    <nav aria-label={t.kitchen.mine} className="mb-8 flex gap-6 border-b sm:gap-10">
      {tabs.map(({ to, label, count }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn('-mb-px flex min-h-12 items-center gap-2 border-b-4 border-transparent font-heading font-bold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring sm:text-lg', isActive && 'border-primary text-foreground')
          }
        >
          {label}
          {count > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 font-sans text-sm text-primary-foreground">{count}</span>}
        </NavLink>
      ))}
    </nav>
  )
}
