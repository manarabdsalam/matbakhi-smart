import { CircleAlert } from 'lucide-react'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DishArch } from './DishPhoto'

// arts: تلات أطباق بيظهروا في أقواس طالعة من آخر الهيدر
export function PageHeader({ title, text, arts }) {
  return (
    <div className="overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-x-10 px-4 sm:px-6 lg:min-h-72 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="self-center py-10 lg:py-12">
          <h1 className="text-3xl leading-tight font-black text-balance sm:text-5xl sm:leading-tight">{title}</h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed sm:text-lg sm:leading-relaxed">{text}</p>
        </div>
        <div className="flex items-end gap-3 self-end sm:gap-4" aria-hidden="true">
          {arts.map((name, i) => (
            <div key={name} className="rise min-w-0 flex-1 lg:flex-none" style={{ animationDelay: `${i * 90}ms` }}>
              <DishArch name={name} className={cn('rounded-b-none lg:w-36', ['h-28 sm:h-40 lg:h-44', 'h-36 sm:h-52 lg:h-60', 'h-24 sm:h-32 lg:h-36'][i])} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ title, text }) {
  return (
    <div className="rounded-2xl bg-muted px-6 py-16 text-center">
      <p className="font-heading text-xl font-bold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-prose text-sm text-muted-foreground">{text}</p>}
    </div>
  )
}

// اختيار واحد من مجموعة، مبني على radio عادي عشان الكيبورد وقارئ الشاشة
export function ChoiceGroup({ label, name, options, value, onChange, hideLabel }) {
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-2 text-sm font-semibold'}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center rounded-full border border-input bg-background px-5 text-sm font-semibold transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Field({ id, label, hint, error, trailing, inputClassName, ...props }) {
  const note = error || hint
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          className={cn('h-11 bg-background', trailing && 'pe-12', inputClassName)}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          {...props}
        />
        {trailing && <div className="absolute end-1 top-1">{trailing}</div>}
      </div>
      {note && (
        <p id={`${id}-note`} className={cn('flex items-center gap-1 text-xs', error ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
          {error && <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />}
          {note}
        </p>
      )}
    </div>
  )
}
