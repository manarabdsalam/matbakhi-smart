import { CalendarDays, ChefHat, CookingPot, HeartPulse, Languages, ListChecks, ShoppingBasket, Store } from 'lucide-react'
import { cn } from 'cn'
import { Link, NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { AccountMenu } from './AccountMenu'
import { useCart, useLanguage, useShopping } from '@/state/contexts'

const tabs = [
  { key: 'planner', to: '/', icon: CalendarDays },
  { key: 'recipes', to: '/recipes', icon: ChefHat },
  { key: 'health', to: '/health', icon: HeartPulse },
  { key: 'market', to: '/market', icon: Store },
]

function CountButton({ icon: Icon, label, count, onClick }) {
  return (
    <Button variant="ghost" className="relative size-10 sm:size-11" onClick={onClick} aria-label={count ? `${label} (${count})` : label} title={label}>
      <Icon className="size-5" />
      {count > 0 && (
        <span className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
          {count}
        </span>
      )}
    </Button>
  )
}

export function Navbar() {
  const { t, toggleLang, lang } = useLanguage()
  const shopping = useShopping()
  const cart = useCart()

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:h-20">
          <Link to="/" className="flex items-center gap-2 whitespace-nowrap font-heading text-base font-black text-primary sm:text-xl">
            <CookingPot className="size-7" aria-hidden="true" />
            {t.brand}
          </Link>
          <nav aria-label={t.navLabel} className="mx-auto hidden gap-1 lg:flex">
            {tabs.map(({ key, to }) => (
              <NavLink
                key={key}
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'flex h-11 items-center rounded-full px-3 text-sm font-semibold transition-colors hover:bg-secondary xl:px-5 xl:text-base',
                    isActive && 'bg-primary text-primary-foreground hover:bg-primary',
                  )
                }
              >
                {t.nav[key]}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center lg:ms-0">
            <Button variant="ghost" className="h-11 px-2" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'} aria-label={t.langSwitch}>
              <Languages className="size-5" />
              <span className="hidden sm:inline lg:hidden xl:inline">{t.langSwitch}</span>
            </Button>
            <CountButton icon={ShoppingBasket} label={t.cart.title} count={cart.count} onClick={() => cart.setOpen(true)} />
            <CountButton icon={ListChecks} label={t.shopping.title} count={shopping.pending} onClick={() => shopping.setOpen(true)} />
            <AccountMenu />
          </div>
        </div>
      </header>

      <nav aria-label={t.navLabel} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map(({ key, to, icon: Icon }) => (
          <NavLink
            key={key}
            to={to}
            end
            className={({ isActive }) =>
              cn('flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground', isActive && 'text-primary')
            }
          >
            <Icon className="size-5" aria-hidden="true" />
            {t.navShort[key]}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
