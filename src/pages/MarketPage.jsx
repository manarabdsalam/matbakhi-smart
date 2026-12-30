import { useState } from 'react'
import { MapPin, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { ChoiceGroup, EmptyState, PageHeader } from '@/components/shared/basics'
import { ProductCover } from '@/components/shared/ProductCover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { normalize } from '@/lib/kitchen'
import { useAuth, useCart, useLanguage, useProducts } from '@/state/contexts'

export function MarketPage() {
  const { t, text, num } = useLanguage()
  const { user } = useAuth()
  const { products } = useProducts()
  const cart = useCart()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  const q = normalize(query)
  const shown = products.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      [p.name, p.cook, p.area].some((x) => normalize(`${x.ar} ${x.en}`).includes(q)),
  )

  return (
    <>
      <PageHeader title={t.market.title} text={`${t.market.text} ${t.market.demo}`} arts={['feteer', 'mahshi', 'basbousa']} />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ChoiceGroup hideLabel label={t.market.filterLabel} name="market-category" value={category} onChange={setCategory} options={Object.entries(t.market.categories).map(([value, label]) => ({ value, label }))} />
          <Input type="search" className="h-11 md:max-w-xs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.market.search} aria-label={t.market.search} />
        </div>
        <div className="mt-6">
          {shown.length === 0 ? (
            <EmptyState title={t.market.none} />
          ) : (
            <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {shown.map((product) => {
                const name = text(product.name)
                const qty = cart.lines.find((l) => l.product.id === product.id)?.qty ?? 0
                return (
                  <li key={product.id} className="group flex flex-col">
                    <ProductCover product={product} className="aspect-square h-auto rounded-t-[14rem] rounded-b-[3rem]" />
                    <div className="flex flex-1 flex-col pt-5">
                      <div>
                        <h2 className="text-lg leading-snug font-bold wrap-anywhere">{name}</h2>
                        <p className="text-sm text-muted-foreground">{text(product.portion)}</p>
                      </div>
                    <p className="mt-4 font-semibold">{text(product.cook)}</p>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden="true" /> {text(product.area)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{t.market.lead(product.leadDays)}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <span className="font-heading text-xl font-black text-primary tabular-nums">{t.market.price(num(product.price))}</span>
                      {user && product.sellerId === user.id ? (
                        <Button asChild variant="outline" className="h-11 px-4"><Link to="/kitchen">{t.market.yours}</Link></Button>
                      ) : qty === 0 ? (
                        <Button className="h-11 px-4" onClick={() => cart.change(product.id, 1)} aria-label={`${t.market.add}: ${name}`}>{t.market.add}</Button>
                      ) : (
                        <div className="flex items-center gap-1">
                          <Button variant="outline" className="size-11" onClick={() => cart.change(product.id, -1)} aria-label={t.cart.less(name)}><Minus /></Button>
                          <output className="w-8 text-center font-bold tabular-nums">{qty}</output>
                          <Button variant="outline" className="size-11" disabled={qty >= 20} onClick={() => cart.change(product.id, 1)} aria-label={t.cart.more(name)}><Plus /></Button>
                        </div>
                      )}
                    </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <section className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-sun p-7 text-wine sm:p-12">
          <div>
            <h2 className="text-2xl leading-tight font-black sm:text-4xl sm:leading-tight">{t.market.sellTitle}</h2>
            <p className="mt-3 max-w-prose sm:text-lg">{t.market.sellText}</p>
          </div>
          <Button asChild className="h-13 rounded-full px-7 text-base">
            <Link to={user ? '/kitchen' : '/signup'} state={{ from: '/kitchen', role: 'seller' }}>
              {user?.role === 'seller' ? t.kitchen.mine : t.kitchen.startTitle}
            </Link>
          </Button>
        </section>
      </div>
    </>
  )
}
