import { createContext, useContext } from 'react'

export const LanguageContext = createContext(null)
export const AuthContext = createContext(null)
export const ProductsContext = createContext(null)
export const PantryContext = createContext(null)
export const ShoppingContext = createContext(null)
export const CartContext = createContext(null)
export const FavoritesContext = createContext(null)
export const BookingsContext = createContext(null)

export const useLanguage = () => useContext(LanguageContext)
export const useAuth = () => useContext(AuthContext)
export const useProducts = () => useContext(ProductsContext)
export const usePantry = () => useContext(PantryContext)
export const useShopping = () => useContext(ShoppingContext)
export const useCart = () => useContext(CartContext)
export const useFavorites = () => useContext(FavoritesContext)
export const useBookings = () => useContext(BookingsContext)
