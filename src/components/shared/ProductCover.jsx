import { cn } from 'cn'
import { DishDrawing } from './DishArt'
import { DishCover } from './DishPhoto'

// بائع من غير صورة بتظهر له رسمة مش صورة حقيقية، عشان المشتري ما يفتكرش إنها صورة أكله
export function ProductCover({ product, className }) {
  if (product.image) return <img src={product.image} alt="" className={cn('h-44 w-full object-cover', className)} />
  const Cover = product.sellerId ? DishDrawing : DishCover
  return <Cover name={product.art} className={className} />
}
