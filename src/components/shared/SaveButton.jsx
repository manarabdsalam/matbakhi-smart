import { Heart } from 'lucide-react'
import { cn } from 'cn'
import { useFavorites, useLanguage } from '@/state/contexts'

export function SaveButton({ recipe, className }) {
  const { t, text } = useLanguage()
  const favorites = useFavorites()
  const saved = favorites.ids.includes(recipe.id)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t.recipes.save(text(recipe.name))}
      onClick={() => favorites.toggle(recipe.id)}
      className={cn('grid size-11 place-items-center rounded-full bg-background text-primary outline-none transition-colors hover:bg-secondary focus-visible:ring-4 focus-visible:ring-ring', className)}
    >
      <Heart className={cn('size-5', saved && 'fill-current')} aria-hidden="true" />
    </button>
  )
}
