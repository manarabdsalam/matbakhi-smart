import { useState } from 'react'
import { cn } from 'cn'
import photos from '@/data/photos.json'
import { DishArt, DishDrawing } from './DishArt'

// صورة حقيقية من public/photos (مصدرها Wikimedia Commons)، ولو ما حمّلتش بترجع الرسمة مكانها
export function DishCover({ name, className }) {
  const [failed, setFailed] = useState(false)
  const photo = photos[name]
  if (!photo || failed) return <DishDrawing name={name} className={className} />
  return (
    <div className={cn('h-44 overflow-hidden bg-muted', className)}>
      <img
        src={photo.src}
        alt=""
        onError={() => setFailed(true)}
        style={{ objectPosition: photo.position }}
        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
  )
}

// القوس: شكل الصور المميز للموقع
export function DishArch({ name, className }) {
  return <DishCover name={name} className={cn('rounded-t-[14rem] rounded-b-[3rem]', className)} />
}

// نفس الصورة في شكل طبق دائري، للهيدر
export function DishPlate({ name, className }) {
  const [failed, setFailed] = useState(false)
  const photo = photos[name]
  if (!photo || failed) return <DishArt name={name} className={className} />
  return (
    <img
      src={photo.src}
      alt=""
      onError={() => setFailed(true)}
      style={{ objectPosition: photo.position }}
      className={cn('shrink-0 rounded-full border-4 border-white bg-muted object-cover sm:border-[6px]', className)}
    />
  )
}
