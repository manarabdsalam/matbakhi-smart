import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { CartDrawer } from '@/components/layout/CartDrawer'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { ShoppingDrawer } from '@/components/layout/ShoppingDrawer'
import { RecipeDialog } from '@/components/shared/RecipeDialog'
import { AuthPage } from '@/pages/AuthPage'
import { CreditsPage } from '@/pages/CreditsPage'
import { HealthPage } from '@/pages/HealthPage'
import { KitchenBookingsPage } from '@/pages/KitchenBookingsPage'
import { KitchenPage } from '@/pages/KitchenPage'
import { MarketPage } from '@/pages/MarketPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { PlannerPage } from '@/pages/PlannerPage'
import { RecipesPage } from '@/pages/RecipesPage'
import { AppProviders } from '@/state/AppProviders'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<PlannerPage />} />
            <Route path="/recipes" element={<RecipesPage />} />
            <Route path="/health" element={<HealthPage />} />
            <Route path="/market" element={<MarketPage />} />
            <Route path="/kitchen" element={<KitchenPage />} />
            <Route path="/kitchen/bookings" element={<KitchenBookingsPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/credits" element={<CreditsPage />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <RecipeDialog />
        <ShoppingDrawer />
        <CartDrawer />
      </BrowserRouter>
    </AppProviders>
  )
}
