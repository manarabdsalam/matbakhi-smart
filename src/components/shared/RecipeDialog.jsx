import { useState } from 'react'
import { Check, ListPlus, Minus, Plus } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ingredients, recipes, roundQty } from '@/lib/kitchen'
import { useLanguage, usePantry, useShopping } from '@/state/contexts'
import { DishCover } from './DishPhoto'
import { SaveButton } from './SaveButton'

function RecipeDetails({ recipe }) {
  const { t, text, num } = useLanguage()
  const pantry = usePantry()
  const shopping = useShopping()
  const [servings, setServings] = useState(recipe.servings)

  const scaled = recipe.ingredients.map(([id, qty]) => ({
    id,
    qty: roundQty((qty * servings) / recipe.servings, ingredients[id].unit),
  }))
  const missing = scaled.filter(({ id }) => !ingredients[id].staple && !pantry.items.includes(id))
  const allListed = missing.every(({ id, qty }) => shopping.qtyFrom(id, recipe.id) === qty)

  return (
    <>
      <DialogHeader className="flex-row items-start gap-4 pe-10">
        <DishCover name={recipe.art} className="size-24 shrink-0 rounded-xl sm:size-32 [&>svg]:size-28 sm:[&>svg]:size-36" />
        <div>
          <DialogTitle className="text-xl leading-snug font-extrabold">{text(recipe.name)}</DialogTitle>
          <DialogDescription className="mt-1">{text(recipe.description)}</DialogDescription>
          <div className="mt-2 flex flex-wrap items-center gap-x-3">
          <p className="font-semibold">
            {t.minutes(recipe.minutes)}{t.comma} {t.kcal(recipe.calories)} {t.recipes.perServing}
          </p>
          <SaveButton recipe={recipe} className="bg-secondary" />
          </div>
        </div>
      </DialogHeader>

      <div className="flex items-center justify-between gap-4 rounded-xl bg-secondary p-3 ps-4 text-secondary-foreground">
        <span className="font-bold">{t.recipes.servings}</span>
        <div className="flex items-center gap-1">
          <Button variant="outline" className="size-11" disabled={servings <= 1} onClick={() => setServings(servings - 1)} aria-label={t.recipes.less}>
            <Minus />
          </Button>
          <output className="w-12 text-center text-xl font-extrabold tabular-nums">{servings}</output>
          <Button variant="outline" className="size-11" disabled={servings >= 50} onClick={() => setServings(servings + 1)} aria-label={t.recipes.more}>
            <Plus />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-[2fr_3fr]">
        <section>
          <h3 className="mb-2 text-base font-bold">{t.recipes.ingredients}</h3>
          <ul className="divide-y">
            {scaled.map(({ id, qty }) => (
              <li key={id} className="flex justify-between gap-3 py-2">
                <span>{text(ingredients[id])}</span>
                <span className="font-bold whitespace-nowrap tabular-nums">{num(qty)} {t.units[ingredients[id].unit]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">{t.unitsHint}</p>
          {missing.length > 0 && (
            <Button variant="warm" className="mt-3 h-11 w-full" disabled={allListed} onClick={() => shopping.addMany(recipe.id, missing)}>
              {allListed ? <Check /> : <ListPlus />}
              {allListed ? t.planner.inList : t.planner.addAll}
            </Button>
          )}
        </section>
        <section>
          <h3 className="mb-2 text-base font-bold">{t.recipes.steps}</h3>
          <ol className="list-decimal space-y-3 ps-5 leading-relaxed marker:font-bold marker:text-primary">
            {text(recipe.steps).map((step) => <li key={step} className="ps-1">{step}</li>)}
          </ol>
        </section>
      </div>
    </>
  )
}

// الوصفة المفتوحة محفوظة في الرابط (?recipe=id) عشان زرار الرجوع والمشاركة يشتغلوا
export function RecipeDialog() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const recipe = recipes.find((r) => r.id === params.get('recipe'))

  const close = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('recipe')
      return next
    }, { replace: true, preventScrollReset: true })

  return (
    <Dialog open={Boolean(recipe)} onOpenChange={(open) => !open && close()}>
      {recipe && (
        <DialogContent closeLabel={t.close} className="max-h-[88dvh] gap-5 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
          <RecipeDetails key={recipe.id} recipe={recipe} />
        </DialogContent>
      )}
    </Dialog>
  )
}
