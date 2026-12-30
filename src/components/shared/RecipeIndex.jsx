import { useState } from 'react'
import { cn } from 'cn'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { recipes as allRecipes } from '@/lib/kitchen'
import { useLanguage } from '@/state/contexts'
import { DishArch, DishCover } from './DishPhoto'

// اتنين من كل نوع: شرقي وغربي وحلوياتهم
const featured = ['koshari', 'beef-fattah', 'beef-burger', 'lasagna', 'cream-kunafa', 'umm-ali', 'cheesecake', 'brownies']
const recipes = featured.map((id) => allRecipes.find((r) => r.id === id))

// قايمة بأسماء الأطباق، والصورة الكبيرة بتتغير مع الطبق اللي عليه الماوس أو الكيبورد
export function RecipeIndex() {
  const { t, text } = useLanguage()
  const [active, setActive] = useState(recipes[0].id)

  return (
    <>
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-center">
      <ul>
        {recipes.map((recipe) => {
          const on = recipe.id === active
          return (
            <li key={recipe.id} className="border-b last:border-b-0">
              <Link
                to={`?recipe=${recipe.id}`}
                preventScrollReset
                onMouseEnter={() => setActive(recipe.id)}
                onFocus={() => setActive(recipe.id)}
                className="flex items-center gap-4 rounded-md py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring lg:py-4"
              >
                <DishCover name={recipe.art} className="h-16 w-13 shrink-0 rounded-t-[14rem] rounded-b-[3rem] lg:hidden" />
                <span className={cn('min-w-0 flex-1 font-heading text-lg leading-snug font-bold transition-[color,translate] duration-300 sm:text-2xl xl:text-3xl xl:leading-snug', on && 'lg:text-primary lg:ltr:translate-x-3 lg:rtl:-translate-x-3')}>
                  {text(recipe.name)}
                </span>
                <span className="shrink-0 text-sm font-semibold text-muted-foreground">{t.minutes(recipe.minutes)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="relative hidden aspect-[3/4] w-full lg:block" aria-hidden="true">
        {recipes.map((recipe) => (
          <DishArch key={recipe.id} name={recipe.art} className={cn('absolute inset-0 h-full transition-opacity duration-500', recipe.id === active ? 'opacity-100' : 'opacity-0')} />
        ))}
      </div>
    </div>
    <Button asChild variant="outline" className="mt-6 h-12 rounded-full px-6 text-base"><Link to="/recipes">{t.home.allRecipes(allRecipes.length)}</Link></Button>
    </>
  )
}
