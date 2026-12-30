import { Link } from 'react-router'
import { useLanguage } from '@/state/contexts'

const links = [['planner', '/'], ['recipes', '/recipes'], ['health', '/health'], ['market', '/market']]

export function Footer() {
  const { t } = useLanguage()
  const linkClass = 'inline-flex min-h-10 items-center rounded-sm font-semibold underline-offset-8 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-white'
  return (
    <footer className="mt-20 overflow-hidden bg-wine text-white lg:mt-28">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 lg:pb-12">
        <p className="font-heading text-[clamp(2.25rem,7vw,5.5rem)] leading-tight font-black">{t.brand}</p>
        <div className="mt-8 flex flex-col gap-6 border-t border-white/25 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <p>{t.footer}</p>
          <ul className="flex flex-wrap gap-x-7">
            {links.map(([key, to]) => <li key={key}><Link to={to} className={linkClass}>{t.nav[key]}</Link></li>)}
            <li><Link to="/credits" className={linkClass}>{t.credits.title}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
