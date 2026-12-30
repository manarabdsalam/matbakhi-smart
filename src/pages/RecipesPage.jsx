import { useState } from 'react'
import { cn } from 'cn'
import { Link } from 'react-router'
import { BakingCalculator } from '@/components/shared/BakingCalculator'
import { ChoiceGroup, EmptyState, PageHeader } from '@/components/shared/basics'
import { DishCover } from '@/components/shared/DishPhoto'
import { SaveButton } from '@/components/shared/SaveButton'
import { Input } from '@/components/ui/input'
import { recipeMatches, recipes } from '@/lib/kitchen'
import { useFavorites, useLanguage } from '@/state/contexts'

// كل الوصفات: أول طبق كبير، وآخر كام طبق عراض. ومع الفلتر: أول كام طبق عراض. الهدف إن آخر صف يقفل من غير فراغ
function tileSize(index, count) {
  if (count === recipes.length) {
    if (index === 0) return 'sm:col-span-2 lg:row-span-2'
    const wide = (4 - ((count + 3) % 4)) % 4
    return cn(index === count - 1 && count % 2 === 0 && 'sm:col-span-2', index >= count - wide ? 'lg:col-span-2' : 'lg:col-span-1')
  }
  return cn(index === 0 && count % 2 === 1 && 'sm:col-span-2', index < (4 - (count % 4)) % 4 ? 'lg:col-span-2' : 'lg:col-span-1')
}

const inCategory = (recipe, category) =>
  category === 'all' || (category === 'quick' ? recipe.minutes <= 30 : recipe.category === category)

export function RecipesPage() {
  const { t, text } = useLanguage()
  const favorites = useFavorites()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const saved = recipes.filter((r) => favorites.ids.includes(r.id))
  const shown = (category === 'saved' ? saved : recipes.filter((r) => inCategory(r, category)))
    .filter((r) => recipeMatches(r, query))
  const options = [
    ...Object.entries(t.recipes.categories).map(([value, label]) => ({ value, label })),
    { value: 'saved', label: `${t.recipes.saved} (${saved.length})` },
  ]

  return (
    <>
      <PageHeader title={t.recipes.title} text={t.recipes.text} arts={['pasta', 'koshari', 'pizza']} />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <ChoiceGroup hideLabel label={t.recipes.filterLabel} name="recipe-category" value={category} onChange={setCategory} options={options} />
          <Input type="search" className="h-11 lg:max-w-xs" value={query} maxLength={60} onChange={(e) => setQuery(e.target.value)} placeholder={t.recipes.search} aria-label={t.recipes.search} />
        </div>
        <p className="mt-6 text-sm text-muted-foreground" role="status">{t.planner.count(shown.length)}</p>
        {shown.length === 0 && (
          <div className="mt-4">
            {category === 'saved' && saved.length === 0
              ? <EmptyState title={t.recipes.noSaved} text={t.recipes.noSavedText} />
              : <EmptyState title={t.recipes.none} text={t.recipes.noneText} />}
          </div>
        )}
        <ul className="mt-4 grid auto-rows-[14rem] gap-4 sm:grid-cols-2 lg:auto-rows-[15rem] lg:grid-cols-4">
          {shown.map((recipe, i) => (
            <li key={recipe.id} className={cn('relative', tileSize(i, shown.length))}>
              <Link
                to={`?recipe=${recipe.id}`}
                preventScrollReset
                className="group relative block size-full overflow-hidden rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <DishCover name={recipe.art} className="h-full" />
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/70 to-transparent p-5 pt-20 text-white">
                  <h2 className="text-xl leading-snug font-bold">{text(recipe.name)}</h2>
                  <p className="mt-1 text-sm font-semibold">{t.minutes(recipe.minutes)}{t.comma} {t.kcal(recipe.calories)} {t.recipes.perServing}</p>
                </div>
              </Link>
              <SaveButton recipe={recipe} className="absolute end-3 top-3" />
            </li>
          ))}
        </ul>
        <BakingCalculator />
      </div>
    </>
  )
}
