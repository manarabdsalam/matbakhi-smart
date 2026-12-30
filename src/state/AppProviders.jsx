import { Fragment, useEffect, useState } from 'react'
import { Direction } from 'radix-ui'
import sampleProducts from '@/data/market.json'
import { strings } from '@/i18n/strings'
import * as auth from '@/lib/auth'
import { AuthContext, CartContext, FavoritesContext, LanguageContext, PantryContext, ProductsContext, ShoppingContext, useAuth, useProducts } from './contexts'
import { BookingsProvider } from './BookingsProvider'
import { usePersistentState } from './usePersistentState'

function LanguageProvider({ children }) {
  const [saved, setLang] = usePersistentState('matbakhi.lang', 'ar')
  const lang = strings[saved] ? saved : 'ar'
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const t = strings[lang]
  const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    document.title = t.brand
  }, [lang, dir, t])

  const value = {
    lang, dir, t, locale,
    text: (localized) => localized[lang],
    num: (n) => n.toLocaleString(locale, { maximumFractionDigits: 2 }),
    day: (iso) => new Date(`${iso}T12:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }),
    toggleLang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
  }
  return (
    <LanguageContext value={value}>
      <Direction.Provider dir={dir}>{children}</Direction.Provider>
    </LanguageContext>
  )
}

const PRODUCTS = 'matbakhi.products'

function ProductsProvider({ children }) {
  // منتجات البائعين الأول، وبعدها المنتجات التجريبية
  const [added, setAdded] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PRODUCTS)) ?? []
    } catch {
      return []
    }
  })
  // بيرجع false لو مساحة التخزين خلصت، عشان البائع يعرف إن المنتج ما اتحفظش
  const commit = (next) => {
    try {
      localStorage.setItem(PRODUCTS, JSON.stringify(next))
    } catch {
      return false
    }
    setAdded(next)
    return true
  }
  const value = {
    products: [...added, ...sampleProducts],
    save: (product) =>
      commit(added.some((p) => p.id === product.id) ? added.map((p) => (p.id === product.id ? product : p)) : [product, ...added]),
    remove: (id) => commit(added.filter((p) => p.id !== id)),
  }
  return <ProductsContext value={value}>{children}</ProductsContext>
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.currentUser)
  const value = {
    user,
    signUp: async (form) => setUser(await auth.signUp(form)),
    signIn: async (form) => setUser(await auth.signIn(form)),
    openKitchen: (details) => setUser(auth.openKitchen(user.id, details)),
    signOut: () => {
      auth.signOut()
      setUser(null)
    },
  }
  // تغيير الـ key بيعيد تحميل القوايم من بيانات المستخدم الحالي
  return (
    <AuthContext value={value}>
      <Fragment key={user?.id ?? 'guest'}>{children}</Fragment>
    </AuthContext>
  )
}

function useUserState(name, initial) {
  const { user } = useAuth()
  return usePersistentState(auth.dataKey(name, user?.id), initial)
}

function PantryProvider({ children }) {
  // كل عنصر: id من ingredients.json، أو "custom:الاسم" لمكوّن مش عندنا
  const [items, setItems] = useUserState('pantry', [])
  const value = {
    items,
    add: (id) => setItems((prev) => (prev.includes(id) ? prev : [...prev, id])),
    remove: (id) => setItems((prev) => prev.filter((x) => x !== id)),
    clear: () => setItems([]),
  }
  return <PantryContext value={value}>{children}</PantryContext>
}

function FavoritesProvider({ children }) {
  const [ids, setIds] = useUserState('favorites', [])
  const value = {
    ids,
    toggle: (id) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])),
  }
  return <FavoritesContext value={value}>{children}</FavoritesContext>
}

function ShoppingProvider({ children }) {
  // sources: الكمية المطلوبة لكل وصفة، والكمية المعروضة هي مجموعها
  const [items, setItems] = useUserState('shopping', [])
  const [open, setOpen] = useState(false)

  const addMany = (recipeId, entries) =>
    setItems((prev) => {
      const next = [...prev]
      for (const { id, qty } of entries) {
        const i = next.findIndex((x) => x.id === id)
        if (i === -1) next.push({ id, sources: { [recipeId]: qty }, bought: false })
        else next[i] = { ...next[i], bought: false, sources: { ...next[i].sources, [recipeId]: qty } }
      }
      return next
    })

  const value = {
    items, open, setOpen, addMany,
    addManual: (name) =>
      setItems((prev) => {
        const id = `manual:${name}`
        return prev.some((x) => x.id === id) ? prev : [...prev, { id, name, sources: {}, bought: false }]
      }),
    qtyFrom: (id, recipeId) => items.find((x) => x.id === id)?.sources[recipeId],
    toggle: (id) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, bought: !x.bought } : x))),
    remove: (id) => setItems((prev) => prev.filter((x) => x.id !== id)),
    clearBought: () => setItems((prev) => prev.filter((x) => !x.bought)),
    pending: items.filter((x) => !x.bought).length,
  }
  return <ShoppingContext value={value}>{children}</ShoppingContext>
}

function CartProvider({ children }) {
  const { products } = useProducts()
  const [quantities, setQuantities] = useUserState('cart', {})
  const [open, setOpen] = useState(false)
  const lines = products.filter((p) => quantities[p.id] > 0).map((product) => ({ product, qty: quantities[product.id] }))
  const value = {
    lines, open, setOpen,
    change: (id, delta) =>
      setQuantities((prev) => ({ ...prev, [id]: Math.min(20, Math.max(0, (prev[id] ?? 0) + delta)) })),
    clear: () => setQuantities({}),
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    total: lines.reduce((sum, l) => sum + l.qty * l.product.price, 0),
  }
  return <CartContext value={value}>{children}</CartContext>
}

export function AppProviders({ children }) {
  return (
    <LanguageProvider>
      <ProductsProvider>
        <AuthProvider>
          <PantryProvider>
            <ShoppingProvider>
              <CartProvider>
                <FavoritesProvider>
                  <BookingsProvider>{children}</BookingsProvider>
                </FavoritesProvider>
              </CartProvider>
            </ShoppingProvider>
          </PantryProvider>
        </AuthProvider>
      </ProductsProvider>
    </LanguageProvider>
  )
}
