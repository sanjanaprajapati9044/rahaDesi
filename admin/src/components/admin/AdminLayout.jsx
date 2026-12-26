import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from './Sidebar.jsx'
import Header from './Header.jsx'
import Toast from '../Toast.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const ROUTE_META = {
  '/admin/dashboard': { title: 'Dashboard', breadcrumb: 'Dashboard' },
  '/admin/products': { title: 'Products', breadcrumb: 'Products' },
  '/admin/orders': { title: 'Orders', breadcrumb: 'Orders' },
  '/admin/customers': { title: 'Customers', breadcrumb: 'Customers' },
  '/admin/payments': { title: 'Payments', breadcrumb: 'Payments' },
  '/admin/reviews': { title: 'Reviews & Ratings Management', breadcrumb: 'Reviews & Ratings' },
  '/admin/website-content': { title: 'Website Content', breadcrumb: 'Website Content' },
  '/admin/website-content/hero-slider': {
    title: 'Hero Slider Management',
    breadcrumb: 'Website Content / Hero Slider',
  },
  '/admin/website-content/banners': {
    title: 'Homepage Banners',
    breadcrumb: 'Website Content / Banners',
  },
  '/admin/website-content/sections': {
    title: 'Homepage Sections',
    breadcrumb: 'Website Content / Sections',
  },
  '/admin/reports': { title: 'Reports & Analytics', breadcrumb: 'Reports & Analytics' },
  '/admin/settings': { title: 'Settings', breadcrumb: 'Settings' },
}

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const { pathname } = useLocation()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [headerSearch, setHeaderSearch] = useState('')
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const meta = ROUTE_META[pathname] || { title: 'Dashboard', breadcrumb: 'Dashboard' }

  const handleToggleSidebar = useCallback(() => {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
  }, [])

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Persistent Left Sidebar (mounted once, never reloads on route changes) */}
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={logout}
      />

      {/* Right Content Shell */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-[260px]'
        }`}
      >
        <Header
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          searchValue={headerSearch}
          onSearchChange={setHeaderSearch}
          onToggleSidebar={handleToggleSidebar}
          onLogout={logout}
          adminEmail={admin?.email}
        />

        {/* Only the active page content inside Outlet transitions when navigating */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto max-w-[1440px]"
          >
            <Outlet context={{ headerSearch, setHeaderSearch, notify }} />
          </motion.div>
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
