import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AdminLayout from './components/admin/AdminLayout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Products from './pages/admin/Products.jsx'
import Orders from './pages/admin/Orders.jsx'
import Customers from './pages/admin/Customers.jsx'
import Payments from './pages/admin/Payments.jsx'
import Coupons from './pages/admin/Coupons.jsx'
import Reviews from './pages/admin/Reviews.jsx'
import HeroSliderManagement from './pages/admin/HeroSliderManagement.jsx'
import HomepageBanners from './pages/admin/HomepageBanners.jsx'
import HomepageSections from './pages/admin/HomepageSections.jsx'
import Reports from './pages/admin/Reports.jsx'
import Settings from './pages/admin/Settings.jsx'

function ProtectedAdminRoutes() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-forest">
        <Loader2 className="size-8 animate-spin text-gold" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/products" element={<Products />} />
        <Route path="/admin/orders" element={<Orders />} />
        <Route path="/admin/customers" element={<Customers />} />
        <Route path="/admin/payments" element={<Payments />} />
        <Route path="/admin/coupons" element={<Coupons />} />
        <Route path="/admin/reviews" element={<Reviews />} />
        <Route path="/admin/website-content" element={<Navigate to="/admin/website-content/hero-slider" replace />} />
        <Route path="/admin/website-content/hero-slider" element={<HeroSliderManagement />} />
        <Route path="/admin/website-content/banners" element={<HomepageBanners />} />
        <Route path="/admin/website-content/sections" element={<HomepageSections />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/settings" element={<Settings />} />
      </Route>
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ProtectedAdminRoutes />
      </AuthProvider>
    </MotionConfig>
  )
}
