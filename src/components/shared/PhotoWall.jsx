import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from 'cn'
import { useLanguage } from '@/state/contexts'
import { DishArch } from './DishPhoto'

const columns = [
  ['pizza', 'koshari', 'molokhia', 'cake'],
  ['chickenRice', 'feteer', 'shakshuka', 'basbousa'],
  ['pasta', 'mahshi', 'bread', 'miniPizza'],
]

// كل صف متكرر مرتين عشان الحركة تلف من غير ما تبان نقطة البداية
const twice = (names) => [0, 1].flatMap((copy) => names.map((name) => ({ name, key: `${name}-${copy}` })))

export function PhotoWall() {
  const { t } = useLanguage()
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const state = { animationPlayState: paused ? 'paused' : 'running' }

  return (
    <div className="relative h-full">
      <div className="hidden h-full grid-cols-3 gap-4 overflow-hidden lg:grid" aria-hidden="true">
        {columns.map((names, i) => (
          <div key={names[0]} className={cn('wall-y', i === 1 && 'wall-reverse')} style={state}>
            {twice(names).map(({ name, key }) => <DishArch key={key} name={name} className="mb-4 aspect-[4/5] h-auto" />)}
          </div>
        ))}
      </div>
      <div className="overflow-hidden lg:hidden" dir="ltr" aria-hidden="true">
        <div className="wall-x flex w-max" style={state}>
          {twice([...columns[0], ...columns[1]]).map(({ name, key }) => <DishArch key={key} name={name} className="me-3 h-36 w-28 shrink-0 sm:h-44 sm:w-36" />)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? t.home.play : t.home.pause}
        className="absolute end-4 bottom-4 grid size-11 place-items-center rounded-full bg-wine text-white outline-none hover:bg-black focus-visible:ring-3 focus-visible:ring-white"
      >
        {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
      </button>
    </div>
  )
}
