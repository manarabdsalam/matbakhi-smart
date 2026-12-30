import { PageHeader } from '@/components/shared/basics'
import photos from '@/data/photos.json'
import { useLanguage } from '@/state/contexts'

export function CreditsPage() {
  const { t } = useLanguage()
  return (
    <>
      <PageHeader title={t.credits.title} text={t.credits.text} arts={['cake', 'feteer', 'miniPizza']} />
      <ul className="mx-auto max-w-3xl divide-y px-4 pt-6">
        {Object.entries(photos).map(([name, photo]) => (
          <li key={name} className="flex items-center gap-4 py-4">
            <img src={photo.src} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg object-cover" />
            <div dir="ltr" className="min-w-0 flex-1 text-left text-sm">
              <a href={photo.page} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4 wrap-anywhere">{photo.title}</a>
              <p className="mt-1 text-muted-foreground wrap-anywhere">
                {photo.artist},{' '}
                {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">{photo.license}</a> : photo.license}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
