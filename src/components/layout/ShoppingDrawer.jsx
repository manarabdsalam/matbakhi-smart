import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { cn } from 'cn'
import { EmptyState } from '@/components/shared/basics'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { findIngredient, ingredients } from '@/lib/kitchen'
import { useLanguage, useShopping } from '@/state/contexts'

export function ShoppingDrawer() {
  const { t, dir, text, num } = useLanguage()
  const { items, open, setOpen, addMany, addManual, toggle, remove, clearBought, pending } = useShopping()
  const [draft, setDraft] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) return
    const id = findIngredient(name)
    if (id) addMany('manual', [{ id, qty: 0 }])
    else addManual(name)
    setDraft('')
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side={dir === 'rtl' ? 'left' : 'right'} closeLabel={t.close} className="w-full! gap-0 sm:max-w-md!">
        <SheetHeader className="border-b pe-14">
          <SheetTitle className="text-lg font-extrabold">{t.shopping.title}</SheetTitle>
          <SheetDescription>{t.shopping.description}</SheetDescription>
        </SheetHeader>

        <form onSubmit={submit} className="flex gap-2 p-4">
          <Input className="h-11" value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} placeholder={t.shopping.addPlaceholder} aria-label={t.shopping.addPlaceholder} />
          <Button type="submit" className="h-11 px-4" disabled={!draft.trim()}>{t.shopping.add}</Button>
        </form>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {items.length === 0 ? (
            <EmptyState title={t.shopping.empty} text={t.shopping.emptyText} />
          ) : (
            <ul className="divide-y">
              {items.map((item) => {
                const known = ingredients[item.id]
                const name = known ? text(known) : item.name
                const qty = Object.values(item.sources).reduce((a, b) => a + b, 0)
                return (
                  <li key={item.id} className="flex items-center gap-3">
                    <label className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <Checkbox className="size-5" checked={item.bought} onCheckedChange={() => toggle(item.id)} aria-label={t.shopping.bought(name)} />
                      <span className={cn('truncate font-semibold', item.bought && 'text-muted-foreground line-through')}>{name}</span>
                      {qty > 0 && (
                        <span className="ms-auto whitespace-nowrap text-muted-foreground tabular-nums">{num(qty)} {t.units[known.unit]}</span>
                      )}
                    </label>
                    <Button variant="ghost" className="size-11 text-muted-foreground" onClick={() => remove(item.id)} aria-label={t.remove(name)}>
                      <Trash2 />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex min-h-16 items-center justify-between gap-3 border-t p-4">
            <span className="font-semibold">{t.shopping.progress(items.length - pending, items.length)}</span>
            {pending < items.length && <Button variant="outline" className="h-10" onClick={clearBought}>{t.shopping.clearBought}</Button>}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
