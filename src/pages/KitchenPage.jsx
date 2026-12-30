import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { KitchenSetup } from '@/components/kitchen/KitchenSetup'
import { KitchenTabs } from '@/components/kitchen/KitchenTabs'
import { ProductForm } from '@/components/kitchen/ProductForm'
import { EmptyState, PageHeader } from '@/components/shared/basics'
import { ProductCover } from '@/components/shared/ProductCover'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth, useLanguage, useProducts } from '@/state/contexts'

export function KitchenPage() {
  const { t, text, num } = useLanguage()
  const { user } = useAuth()
  const { products, remove } = useProducts()
  // { type: 'form', product? } أو { type: 'delete', product }
  const [dialog, setDialog] = useState(null)

  if (!user) return <Navigate to="/login" state={{ from: '/kitchen' }} replace />

  const seller = user.role === 'seller'
  const mine = products.filter((p) => p.sellerId === user.id)
  const close = () => setDialog(null)

  return (
    <>
      <PageHeader
        title={seller ? user.kitchen : t.kitchen.startTitle}
        text={seller ? `${user.area}${t.comma} ${t.kitchen.count(mine.length)}` : t.kitchen.startText}
        arts={['cake', 'bechamel', 'miniPizza']}
      />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        {!seller ? (
          <KitchenSetup />
        ) : (
          <>
            <KitchenTabs />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black">{t.kitchen.products}</h2>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="h-11 px-4"><Link to="/market">{t.kitchen.viewMarket}</Link></Button>
                <Button className="h-11 px-4" onClick={() => setDialog({ type: 'form' })}><Plus /> {t.kitchen.add}</Button>
              </div>
            </div>
            {mine.length === 0 ? (
              <EmptyState title={t.kitchen.empty} text={t.kitchen.emptyText} />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {mine.map((product) => {
                  const name = text(product.name)
                  return (
                    <li key={product.id} className="group flex flex-col overflow-hidden rounded-3xl border">
                      <ProductCover product={product} />
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg leading-snug font-bold wrap-anywhere">{name}</h3>
                        <p className="text-sm text-muted-foreground wrap-anywhere">{text(product.portion)}</p>
                        <p className="mt-3 text-xl font-extrabold text-primary tabular-nums">{t.market.price(num(product.price))}</p>
                        <p className="text-sm text-muted-foreground">{t.market.lead(product.leadDays)}</p>
                        <div className="mt-auto flex gap-2 pt-5">
                          <Button variant="outline" className="h-11 flex-1" onClick={() => setDialog({ type: 'form', product })} aria-label={`${t.kitchen.edit}: ${name}`}>
                            <Pencil /> {t.kitchen.edit}
                          </Button>
                          <Button variant="outline" className="size-11" onClick={() => setDialog({ type: 'delete', product })} aria-label={t.remove(name)}>
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="mt-6 text-sm text-muted-foreground">{t.kitchen.demo}</p>
          </>
        )}
      </div>

      <Dialog open={Boolean(dialog)} onOpenChange={(open) => !open && close()}>
        {dialog?.type === 'form' && (
          <DialogContent closeLabel={t.close} className="max-h-[88dvh] gap-5 overflow-y-auto p-5 sm:max-w-lg sm:p-6">
            <DialogHeader className="pe-10">
              <DialogTitle className="text-xl font-extrabold">{dialog.product ? t.kitchen.editTitle : t.kitchen.add}</DialogTitle>
              <DialogDescription>{t.kitchen.formText}</DialogDescription>
            </DialogHeader>
            <ProductForm product={dialog.product} onDone={close} />
          </DialogContent>
        )}
        {dialog?.type === 'delete' && (
          <DialogContent closeLabel={t.close} className="gap-5 p-6">
            <DialogHeader className="pe-10">
              <DialogTitle className="text-lg leading-snug font-extrabold wrap-anywhere">{t.kitchen.deleteTitle(text(dialog.product.name))}</DialogTitle>
              <DialogDescription>{t.kitchen.deleteText}</DialogDescription>
            </DialogHeader>
            <div className="flex gap-2">
              <Button className="h-11 flex-1" onClick={() => { remove(dialog.product.id); close() }}>{t.kitchen.delete}</Button>
              <Button variant="outline" className="h-11 flex-1" onClick={close}>{t.kitchen.cancel}</Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
