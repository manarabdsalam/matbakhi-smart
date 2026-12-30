import { useState } from 'react'
import { ArrowDown, Check, ListPlus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { ChoiceGroup, EmptyState } from '@/components/shared/basics'
import { DishCover } from '@/components/shared/DishPhoto'
import { IngredientPicker } from '@/components/shared/IngredientPicker'
import { PhotoWall } from '@/components/shared/PhotoWall'
import { ProductCover } from '@/components/shared/ProductCover'
import { RecipeIndex } from '@/components/shared/RecipeIndex'
import { Button } from '@/components/ui/button'
import { ingredients, matchRecipe, recipes } from '@/lib/kitchen'
import { useLanguage, usePantry, useProducts, useShopping } from '@/state/contexts'

const FIRST_RESULTS = 6

function MatchCard({ match: { recipe, owned, missing, percent } }) {
  const { t, text, num } = useLanguage()
  const shopping = useShopping()
  const listed = (id) => shopping.qtyFrom(id, recipe.id) !== undefined
  const notListed = missing.filter((x) => !listed(x.id))

  return (
    <li className="group flex flex-col overflow-hidden rounded-3xl border">
      <DishCover name={recipe.art} className="h-44 sm:h-52" />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-xl leading-snug font-bold">{text(recipe.name)}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.minutes(recipe.minutes)}{t.comma} {t.kcal(recipe.calories)}{t.comma} {t.budgets[recipe.budget]}
          </p>
        </div>
        <p className="text-center">
          <span className="block font-heading text-3xl leading-none font-black text-primary tabular-nums">{percent}%</span>
          <span className="text-xs text-muted-foreground">{t.planner.match}</span>
        </p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
      </div>

      <p className="mt-4 text-sm"><span className="font-bold">{t.planner.have}:</span> {owned.map((x) => text(ingredients[x.id])).join(`${t.comma} `)}</p>

      {missing.length === 0 ? (
        <p className="mt-3 font-semibold text-primary">{t.planner.complete}</p>
      ) : (
        <>
          <p className="mt-3 text-sm font-bold">{t.planner.missing}:</p>
          <ul className="mt-1 divide-y">
            {missing.map((item) => {
              const { id, qty } = item
              const name = text(ingredients[id])
              return (
                <li key={id} className="flex items-center gap-2 py-1.5 text-sm">
                  <span className="min-w-0 flex-1">{name} <span className="text-muted-foreground">({num(qty)} {t.units[ingredients[id].unit]})</span></span>
                  {listed(id) ? (
                    <span className="flex h-9 items-center gap-1 px-3 font-semibold text-primary"><Check className="size-4" aria-hidden="true" /> {t.planner.inList}</span>
                  ) : (
                    <Button variant="warm" className="h-9 px-3" onClick={() => shopping.addMany(recipe.id, [item])} aria-label={`${t.planner.addToList}: ${name}`}>
                      <Plus /> {t.planner.addToList}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button asChild className="h-11 flex-1"><Link to={`?recipe=${recipe.id}`} preventScrollReset>{t.planner.open}</Link></Button>
        {notListed.length > 1 && (
          <Button variant="outline" className="h-11 flex-1" onClick={() => shopping.addMany(recipe.id, notListed)}><ListPlus /> {t.planner.addAll}</Button>
        )}
      </div>
      </div>
    </li>
  )
}

export function PlannerPage() {
  const { t, text, num } = useLanguage()
  const { products } = useProducts()
  const pantry = usePantry()
  const [budget, setBudget] = useState(3)
  const [showAll, setShowAll] = useState(false)

  // الميزانية حد أقصى: "متوسط" بيعرض الاقتصادي والمتوسط
  const matches = recipes
    .filter((r) => r.budget <= budget)
    .map((r) => matchRecipe(r, pantry.items))
    .filter((m) => m.owned.length > 0)
    .sort((a, b) => b.percent - a.percent || a.missing.length - b.missing.length)

  const started = pantry.items.length > 0

  return (
    <>
      <section className="relative overflow-hidden bg-primary">
        <div className="mx-auto grid max-w-7xl grid-cols-1 px-4 sm:px-6 lg:min-h-[min(40rem,calc(100dvh-5rem))] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <div className="self-center pt-9 pb-8 lg:py-12">
            <h1 className="text-4xl leading-[1.25] font-black text-balance text-primary-foreground sm:text-5xl sm:leading-[1.25] xl:text-[3.5rem] xl:leading-[1.25]">{t.hero.title}</h1>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-primary-foreground sm:text-lg">{t.hero.line1}</p>
            <div className="mt-7 space-y-5 rounded-3xl bg-background p-5 sm:p-7">
              <IngredientPicker />
              <div className="flex flex-wrap items-end justify-between gap-4">
                <ChoiceGroup
                  label={t.planner.budget}
                  name="budget"
                  value={budget}
                  onChange={setBudget}
                  options={[1, 2, 3].map((value) => ({ value, label: t.budgets[value] }))}
                />
                {matches.length > 0 && <Button asChild variant="warm" className="h-11 rounded-full px-5"><a href="#results">{t.home.showResults(matches.length)} <ArrowDown /></a></Button>}
              </div>
            </div>
          </div>
          <div className="-mx-4 pb-8 sm:-mx-6 lg:relative lg:mx-0 lg:pb-0">
            <div className="lg:absolute lg:inset-0"><PhotoWall /></div>
          </div>
        </div>
      </section>

      <section id="results" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:pt-16">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl leading-tight font-black text-balance sm:text-4xl sm:leading-tight">{started ? t.planner.results : t.home.browse}</h2>
          <p className="text-muted-foreground" role="status">{started && t.planner.count(matches.length)}</p>
        </div>
        {!started ? (
          <RecipeIndex />
        ) : matches.length === 0 ? (
          <EmptyState title={t.planner.noneTitle} text={t.planner.noneText} />
        ) : (
          <>
            <ul className="grid gap-6 md:grid-cols-2">
              {(showAll ? matches : matches.slice(0, FIRST_RESULTS)).map((m) => <MatchCard key={m.recipe.id} match={m} />)}
            </ul>
            {!showAll && matches.length > FIRST_RESULTS && (
              <Button variant="outline" className="mt-6 h-12 rounded-full px-6 text-base" onClick={() => setShowAll(true)}>{t.home.moreResults(matches.length - FIRST_RESULTS)}</Button>
            )}
            <p className="mt-4 text-sm text-muted-foreground">{t.planner.staples} {t.unitsHint}.</p>
          </>
        )}
      </section>

      <section className="mt-16 bg-sun lg:mt-20" aria-labelledby="home-market">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="home-market" className="text-3xl leading-tight font-black text-balance text-wine sm:text-[2.75rem] sm:leading-tight">{t.home.marketTitle}</h2>
              <p className="mt-3 max-w-prose leading-relaxed sm:text-lg">{t.home.marketText}</p>
            </div>
            <Button asChild className="h-13 rounded-full px-7 text-base"><Link to="/market">{t.home.marketLink}</Link></Button>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-10">
            {products.slice(0, 4).map((product) => (
              <li key={product.id}>
                <Link to="/market" className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-wine">
                  <ProductCover product={product} className="aspect-square h-auto rounded-t-[14rem] rounded-b-[3rem]" />
                  <h3 className="mt-4 font-heading text-lg leading-snug font-bold wrap-anywhere">{text(product.name)}</h3>
                  <p className="mt-1 font-semibold">{t.market.price(num(product.price))}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
