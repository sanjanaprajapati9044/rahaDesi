import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  CreditCard,
  FileEdit,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Users,
  X,
} from 'lucide-react'

export const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Reviews & Ratings', to: '/admin/reviews', icon: Star },
  { label: 'Website Content', to: '/admin/website-content/hero-slider', icon: FileEdit },
  { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

function BrandHeader({ collapsed, onCloseMobile, isMobile }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/50 bg-brand text-gold-light shadow-xs">
          <Leaf className="size-5 text-gold" aria-hidden="true" />
        </span>
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-semibold tracking-[0.14em] text-ivory">
              RAHA DESI
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
              ADMIN PANEL
            </p>
          </div>
        )}
      </div>

      {isMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex size-8 items-center justify-center rounded-lg text-cream/80 transition hover:bg-white/10 hover:text-ivory"
        >
          <X className="size-5" />
        </button>
      )}
    </div>
  )
}

function SidebarNavList({ collapsed, isMobile, onNavigate }) {
  return (
    <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="flex flex-col gap-1">
        {ADMIN_NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              onClick={onNavigate}
              title={collapsed && !isMobile ? label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  collapsed && !isMobile ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'bg-white/12 font-semibold text-gold-light ring-1 ring-gold/40'
                    : 'text-cream/75 hover:bg-white/8 hover:text-ivory'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gold"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`size-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-gold' : 'text-cream/65 group-hover:text-gold-light'
                    }`}
                    aria-hidden="true"
                  />
                  {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function SidebarFooter({ collapsed, isMobile, onLogout }) {
  return (
    <div className="border-t border-white/10 p-3">
      <button
        type="button"
        onClick={onLogout}
        title={collapsed && !isMobile ? 'Logout' : undefined}
        className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-cream/90 transition hover:border-red-300/40 hover:bg-red-500/20 hover:text-white ${
          collapsed && !isMobile ? 'justify-center px-2' : ''
        }`}
      >
        <LogOut className="size-[18px] shrink-0 text-gold-light" aria-hidden="true" />
        {(!collapsed || isMobile) && <span>Logout</span>}
      </button>
    </div>
  )
}

const Sidebar = memo(function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}) {
  return (
    <>
      <aside
        className={`hidden shrink-0 flex-col bg-forest text-ivory transition-[width] duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex ${
          collapsed ? 'lg:w-20' : 'lg:w-[260px]'
        }`}
      >
        <BrandHeader
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          isMobile={false}
        />
        <SidebarNavList collapsed={collapsed} isMobile={false} />
        <SidebarFooter collapsed={collapsed} isMobile={false} onLogout={onLogout} />
      </aside>
{/* 
      <AnimatePresence> */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-ink/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="relative flex h-full w-[260px] flex-col bg-forest text-ivory shadow-2xl"
            >
              <BrandHeader collapsed={false} onCloseMobile={onCloseMobile} isMobile />
              <SidebarNavList collapsed={false} isMobile onNavigate={onCloseMobile} />
              <SidebarFooter collapsed={false} isMobile onLogout={onLogout} />
            </motion.aside>
          </div>
        )}
      {/* </AnimatePresence> */}
    </>
  )
})

export default Sidebar
