import { useEffect, useState } from 'react'

// useState بيتحفظ في localStorage، ولو التخزين مقفول بيشتغل عادي في الذاكرة
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // التخزين مش متاح
    }
  }, [key, value])
  return [value, setValue]
}
