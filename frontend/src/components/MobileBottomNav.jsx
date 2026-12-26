import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, LayoutGrid, ShoppingBag, User } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'

export default function MobileBottomNav() {
  const { cartCount, t } = useShop()

  const items = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/products', label: t.nav.product, icon: LayoutGrid },
    { to: '/profile', label: t.nav.profile, icon: User },
    { to: '/cart', label: t.nav.cart, icon: ShoppingBag, badge: cartCount },
  ]

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/25 bg-ivory/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_28px_-14px_rgb(4_61_44/0.18)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {items.map(({ to, label, icon: Icon, badge, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className="group relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px]"
            >
              {({ isActive }) => (
                <motion.span
                  whileTap={{ scale: 0.92 }}
                  className="relative flex w-full flex-col items-center justify-center gap-1"
                >
                  {isActive && (
                    <motion.span
                      layoutId="bottomNavTopLine"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-gold"
                    />
                  )}

                  <span
                    className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
                      isActive
                        ? 'text-brand'
                        : 'text-forest/65 group-hover:-translate-y-0.5 group-hover:bg-cream group-hover:text-brand'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="bottomNavIconPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-brand/12 ring-1 ring-gold/40"
                      />
                    )}
                    <Icon
                      className={`relative z-10 size-5 transition-transform duration-200 ${
                        isActive ? 'scale-105 stroke-[2.2]' : 'group-hover:scale-105'
                      }`}
                      aria-hidden="true"
                    />
                    {badge > 0 && (
                      <span className="absolute right-2 top-0.5 z-10 flex min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold leading-4 text-forest shadow-xs">
                        {badge}
                      </span>
                    )}
                  </span>

                  <span
                    className={`transition-colors duration-200 ${
                      isActive ? 'font-bold text-brand' : 'font-medium text-forest/65 group-hover:text-brand'
                    }`}
                  >
                    {label}
                  </span>
                </motion.span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
