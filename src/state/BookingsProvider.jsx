import { useEffect, useState } from 'react'
import { BookingsContext, useAuth } from './contexts'

const KEY = 'matbakhi.bookings'

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

// كل حجز: { id, sellerId, buyerId, cook, name, phone, date, items, total, status, reason, createdAt }
// status: "pending" أو "accepted" أو "rejected" أو "cancelled"، و sellerId = null للمطابخ التجريبية
export function BookingsProvider({ children }) {
  const { user } = useAuth()
  const [bookings, setBookings] = useState(read)

  // لو الموقع مفتوح في تاب تاني، الرد بيظهر هنا على طول
  useEffect(() => {
    const sync = (e) => (e.key === KEY || e.key === null) && setBookings(read())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // بنقرا آخر نسخة قبل الكتابة عشان ما نمسحش حجز اتضاف من تاب تاني
  const commit = (update) => {
    const next = update(read())
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      return false
    }
    setBookings(next)
    return true
  }

  const buyerId = user?.id ?? null
  const received = user ? bookings.filter((b) => b.sellerId === user.id) : []

  const value = {
    received,
    sent: bookings.filter((b) => b.buyerId === buyerId),
    pending: received.filter((b) => b.status === 'pending').length,
    // السلة ممكن يكون فيها أكل من كذا مطبخ، فكل مطبخ بيوصله حجز لوحده
    book: (lines, { name, phone, date }) => {
      const kitchens = new Map()
      for (const { product, qty } of lines) {
        const key = product.sellerId ?? product.cook.en
        if (!kitchens.has(key)) kitchens.set(key, { sellerId: product.sellerId ?? null, cook: product.cook, items: [] })
        kitchens.get(key).items.push({ id: product.id, name: product.name, portion: product.portion, price: product.price, qty })
      }
      const created = [...kitchens.values()].map((kitchen) => ({
        ...kitchen,
        id: crypto.randomUUID(),
        buyerId, name, phone, date,
        total: kitchen.items.reduce((sum, item) => sum + item.price * item.qty, 0),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }))
      return commit((prev) => [...created, ...prev])
    },
    // البائع بيرد على حجوزات مطبخه بس
    respond: (id, status, reason = '') =>
      commit((prev) => prev.map((b) => (b.id === id && user && b.sellerId === user.id && b.status !== 'cancelled' ? { ...b, status, reason } : b))),
    // المشتري يلغي حجزه طول ما المطبخ لسه ما ردش. بيرجع: "cancelled" أو "answered" أو "failed"
    cancel: (id) => {
      const mine = (b) => b.id === id && b.buyerId === buyerId && b.status === 'pending'
      const latest = read()
      if (!latest.some(mine)) {
        setBookings(latest)
        return 'answered'
      }
      return commit((prev) => prev.map((b) => (mine(b) ? { ...b, status: 'cancelled' } : b))) ? 'cancelled' : 'failed'
    },
  }
  return <BookingsContext value={value}>{children}</BookingsContext>
}
