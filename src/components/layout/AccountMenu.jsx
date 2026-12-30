import { CalendarCheck, LogOut, ReceiptText, Store, User } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth, useBookings, useLanguage } from '@/state/contexts'

export function AccountMenu() {
  const { t } = useLanguage()
  const { user, signOut } = useAuth()
  const { pending } = useBookings()
  const { pathname, search, state } = useLocation()

  if (!user) {
    const from = pathname === '/login' || pathname === '/signup' ? state?.from : pathname + search
    return (
      <Button asChild className="ms-1 size-10 xl:w-auto xl:px-4">
        <Link to="/login" state={{ from }} aria-label={t.auth.login.submit}>
          <User className="size-5 xl:hidden" />
          <span className="hidden xl:inline">{t.auth.login.submit}</span>
        </Link>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="relative ms-1 size-10 rounded-full text-base font-extrabold" aria-label={pending ? `${t.auth.account(user.name)}${t.comma} ${t.bookings.summary(pending)}` : t.auth.account(user.name)}>
          {Array.from(user.name)[0].toUpperCase()}
          {pending > 0 && <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-xs font-bold text-wine">{pending}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="px-3 py-2">
          <span className="block truncate text-sm font-bold text-foreground">{user.name}</span>
          <bdi className="block truncate text-xs font-normal text-muted-foreground">{user.email}</bdi>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-11 cursor-pointer px-3 font-semibold">
          <Link to="/kitchen"><Store /> {user.role === 'seller' ? t.kitchen.mine : t.kitchen.startTitle}</Link>
        </DropdownMenuItem>
        {user.role === 'seller' && (
          <DropdownMenuItem asChild className="min-h-11 cursor-pointer px-3 font-semibold">
            <Link to="/kitchen/bookings"><CalendarCheck /> {t.bookings.received} {pending > 0 && `(${pending})`}</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className="min-h-11 cursor-pointer px-3 font-semibold">
          <Link to="/orders"><ReceiptText /> {t.bookings.sent}</Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11 cursor-pointer px-3 font-semibold" onSelect={signOut}>
          <LogOut /> {t.auth.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
