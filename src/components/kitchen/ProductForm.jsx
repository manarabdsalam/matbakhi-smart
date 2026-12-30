import { useState } from 'react'
import { CircleAlert, ImagePlus, Trash2 } from 'lucide-react'
import { ChoiceGroup, Field } from '@/components/shared/basics'
import { ProductCover } from '@/components/shared/ProductCover'
import { Button } from '@/components/ui/button'
import { shrinkImage } from '@/lib/image'
import { parseInRange } from '@/lib/kitchen'
import { useAuth, useLanguage, useProducts } from '@/state/contexts'

const categoryArt = { home: 'mahshi', baking: 'bread', sweets: 'basbousa' }

// product فاضي = إضافة، وموجود = تعديل
export function ProductForm({ product, onDone }) {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { save } = useProducts()
  const [form, setForm] = useState({
    name: product?.name.ar ?? '',
    portion: product?.portion.ar ?? '',
    price: product ? String(product.price) : '',
    leadDays: product ? String(product.leadDays) : '1',
  })
  const [category, setCategory] = useState(product?.category ?? 'home')
  const [image, setImage] = useState(product?.image ?? null)
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState(null)

  const price = parseInRange(form.price, 1, 100000)
  const leadDays = parseInRange(form.leadDays, 1, 10)
  const errors = {
    name: form.name.trim() ? null : t.kitchen.nameError,
    portion: form.portion.trim() ? null : t.kitchen.portionError,
    price: price ? null : t.kitchen.priceError,
    leadDays: Number.isInteger(leadDays) ? null : t.kitchen.leadDaysError,
  }

  const field = (key) => ({
    id: `product-${key}`,
    label: t.kitchen[key],
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    error: submitted ? errors[key] : null,
  })

  const pickImage = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      setImage(await shrinkImage(file))
      setFailure(null)
    } catch {
      setFailure('badImage')
    }
  }

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    const invalid = Object.keys(errors).find((key) => errors[key])
    if (invalid) {
      document.getElementById(`product-${invalid}`)?.focus()
      return
    }
    // البائع بيكتب بلغة واحدة، فنفس النص بيظهر في اللغتين
    const both = (value) => ({ ar: value.trim(), en: value.trim() })
    const saved = save({
      id: product?.id ?? crypto.randomUUID(),
      sellerId: user.id,
      cook: both(user.kitchen),
      area: both(user.area),
      name: both(form.name),
      portion: both(form.portion),
      price: Math.round(price * 100) / 100,
      leadDays,
      category,
      image,
      art: categoryArt[category],
    })
    if (saved) onDone()
    else setFailure('storageFull')
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <div>
        <ProductCover product={{ image, art: categoryArt[category] }} className="rounded-xl" />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-warm px-4 font-semibold text-warm-foreground hover:bg-warm-strong has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <ImagePlus className="size-4" aria-hidden="true" />
            {image ? t.kitchen.changeImage : t.kitchen.addImage}
            <input type="file" accept="image/*" className="sr-only" onChange={pickImage} />
          </label>
          {image && (
            <Button type="button" variant="ghost" className="h-11 px-3" onClick={() => setImage(null)}><Trash2 /> {t.kitchen.removeImage}</Button>
          )}
        </div>
      </div>

      <Field {...field('name')} maxLength={60} />
      <ChoiceGroup
        label={t.kitchen.category}
        name="product-category"
        value={category}
        onChange={setCategory}
        options={Object.keys(categoryArt).map((value) => ({ value, label: t.market.categories[value] }))}
      />
      <Field {...field('portion')} hint={t.kitchen.portionHint} maxLength={40} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field {...field('price')} inputMode="decimal" maxLength={9} />
        <Field {...field('leadDays')} inputMode="numeric" maxLength={2} />
      </div>

      {failure && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-secondary p-3 font-semibold text-secondary-foreground">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" /> {t.kitchen.failures[failure]}
        </p>
      )}
      <Button type="submit" className="h-12 text-base">{product ? t.kitchen.saveChanges : t.kitchen.publish}</Button>
    </form>
  )
}
