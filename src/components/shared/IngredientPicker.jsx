import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { findIngredient, ingredients, suggestIngredients } from '@/lib/kitchen'
import { useLanguage, usePantry } from '@/state/contexts'

const quickPicks = ['chicken', 'rice', 'tomato', 'egg', 'flour', 'pasta', 'onion', 'cheese']

export function IngredientPicker() {
  const { t, text } = useLanguage()
  const pantry = usePantry()
  const [query, setQuery] = useState('')

  const isCustom = (id) => id.startsWith('custom:')
  const nameOf = (id) => (isCustom(id) ? id.slice(7) : text(ingredients[id]))
  const matches = suggestIngredients(query, pantry.items)
  const quick = quickPicks.filter((id) => !pantry.items.includes(id))
  const shown = query.trim() ? matches : quick

  const add = (id) => {
    pantry.add(id)
    setQuery('')
  }
  const submit = (e) => {
    e.preventDefault()
    // يقبل أكتر من مكوّن مفصولين بفاصلة
    for (const part of query.split(/[,،]/)) {
      const name = part.trim()
      if (name) pantry.add(findIngredient(name) ?? `custom:${name}`)
    }
    setQuery('')
  }

  return (
    <div>
      <form onSubmit={submit}>
        <Label htmlFor="ingredient" className="mb-2 font-semibold">{t.planner.inputLabel}</Label>
        <div className="flex gap-2">
          <Input
            id="ingredient"
            className="h-12 bg-background md:text-base"
            placeholder={t.planner.placeholder}
            value={query}
            maxLength={60}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
          <Button type="submit" className="h-12 px-5" disabled={!query.trim()}>{t.planner.add}</Button>
        </div>
      </form>

      {shown.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">{t.planner.suggestions}:</span>
          {shown.map((id) => (
            <Button key={id} variant="warm" className="h-9 rounded-full px-3" onClick={() => add(id)}>
              <Plus /> {nameOf(id)}
            </Button>
          ))}
        </div>
      )}

      {pantry.items.length > 0 && (
        <div className="mt-4 border-t pt-4">
          <ul className="flex flex-wrap items-center gap-2">
            {pantry.items.map((id) => (
              <li
                key={id}
                className={cn(
                  'flex max-w-full items-center rounded-full border ps-3 text-sm font-semibold',
                  isCustom(id) ? 'border-dashed border-input' : 'border-transparent bg-secondary text-secondary-foreground',
                )}
              >
                <span className="truncate">{nameOf(id)}</span>
                <Button variant="ghost" className="size-9 rounded-full" onClick={() => pantry.remove(id)} aria-label={t.remove(nameOf(id))}>
                  <X />
                </Button>
              </li>
            ))}
            <li>
              <Button variant="link" className="h-9" onClick={pantry.clear}>{t.planner.clear}</Button>
            </li>
          </ul>
          {pantry.items.some(isCustom) && <p className="mt-2 text-xs text-muted-foreground">{t.planner.unknown}</p>}
        </div>
      )}
    </div>
  )
}
