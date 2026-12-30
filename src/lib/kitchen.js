import ingredients from '@/data/ingredients.json'
import recipes from '@/data/recipes.json'

export { ingredients, recipes }

// توحيد أشكال الحروف العربية عشان "أرز" و"ارز" يبقوا نفس الكلمة
export const normalize = (s) =>
  s.trim().toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')

const names = Object.entries(ingredients).map(([id, x]) => ({
  id,
  terms: [x.ar, x.en, ...x.aliases].map(normalize),
}))

export function findIngredient(input) {
  const q = normalize(input)
  return names.find((x) => x.terms.includes(q))?.id
}

export function suggestIngredients(input, exclude) {
  const q = normalize(input)
  if (!q) return []
  return names
    .filter((x) => !exclude.includes(x.id) && !ingredients[x.id].staple && x.terms.some((term) => term.includes(q)))
    .slice(0, 5)
    .map((x) => x.id)
}

// البحث باسم الوصفة أو بأي مكوّن فيها
export function recipeMatches(recipe, query) {
  const q = normalize(query)
  if (!q) return true
  const terms = [recipe.name.ar, recipe.name.en]
  for (const [id] of recipe.ingredients) {
    if (!ingredients[id].staple) terms.push(ingredients[id].ar, ingredients[id].en, ...ingredients[id].aliases)
  }
  return terms.some((term) => normalize(term).includes(q))
}

export function matchRecipe(recipe, pantry) {
  const needed = recipe.ingredients.filter(([id]) => !ingredients[id].staple).map(([id, qty]) => ({ id, qty }))
  const owned = needed.filter((x) => pantry.includes(x.id))
  const missing = needed.filter((x) => !pantry.includes(x.id))
  return { recipe, owned, missing, percent: Math.round((owned.length / needed.length) * 100) }
}

// جم ومل لأقرب رقم صحيح، والباقي لأقرب ربع
export function roundQty(qty, unit) {
  if (unit === 'g' || unit === 'ml') return Math.max(1, Math.round(qty))
  return Math.max(0.25, Math.round(qty * 4) / 4)
}

// نسب الخباز: كل مكوّن كنسبة مئوية من وزن الدقيق
export const doughs = {
  bread: { water: 65, fat: 4, sugar: 2, yeast: 1, salt: 2 },
  pizza: { water: 62, fat: 5, sugar: 1, yeast: 0.7, salt: 2 },
  pastry: { water: 58, fat: 14, sugar: 5, yeast: 1.5, salt: 1.5 },
}

// Mifflin-St Jeor
export function dailyCalories({ weight, height, age, sex, activity }) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161)
  return Math.round((bmr * activity) / 10) * 10
}

// بيقبل الأرقام العربية (٥٠٠) والإنجليزية
export const toLatinDigits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.')

export function parseInRange(value, min, max) {
  const text = toLatinDigits(value).replace(/[,٬\s]/g, '')
  const n = Number(text)
  return text && n >= min && n <= max ? n : null
}

export function earliestDate(leadDays) {
  const d = new Date()
  d.setDate(d.getDate() + leadDays)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
