import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { navLinks } from '../data/site.js'
import { useShop } from '../context/ShopContext.jsx'
import { useScrolled } from '../hooks/useScrolled.js'

function IconButton({ label, onClick, children, badge, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`relative flex size-10 items-center justify-center rounded-full transition-colors ${
        active ? 'bg-forest text-gold-light' : 'text-forest hover:bg-cream hover:text-brand'
      }`}
    >
      {children}
      {badge > 0 && (
        <motion.span
          key={badge}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-semibold leading-5 text-forest"
        >
          {badge}
        </motion.span>
      )}
    </button>
  )
}

export default function Navbar() {
  const scrolled = useScrolled()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const { cartCount, setSearchOpen } = useShop()

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled ? 'border-gold/30 bg-ivory/95 shadow-[0_8px_30px_-12px_rgb(4_61_44/0.25)] backdrop-blur' : 'border-transparent bg-ivory'
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
        aria-label="Primary"
      >
        <Logo />

        <ul className="hidden items-center gap-3 lg:flex">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center rounded-full px-4 py-2 text-[15px] transition-all ${
                    isActive
                      ? 'bg-forest font-semibold text-gold-light shadow-xs'
                      : 'gold-underline font-medium text-forest hover:bg-cream hover:text-brand'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <IconButton label="Search products" onClick={() => setSearchOpen(true)}>
            <Search className="size-5" />
          </IconButton>
          <IconButton
            label="My Profile"
            active={pathname === '/profile'}
            onClick={() => {
              setMenuOpen(false)
              navigate('/profile')
            }}
          >
            <User className="size-5" />
          </IconButton>
          <IconButton
            label={`Cart, ${cartCount} items`}
            badge={cartCount}
            active={pathname === '/cart'}
            onClick={() => {
              setMenuOpen(false)
              navigate('/cart')
            }}
          >
            <ShoppingBag className="size-5" />
          </IconButton>
          <button
            type="button"
            className="ml-1 flex size-10 items-center justify-center rounded-full text-forest hover:bg-cream lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden border-t border-gold/30 bg-ivory lg:hidden"
          >
            <ul className="flex flex-col px-4 py-4 sm:px-6">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-b border-cream px-3 py-3 font-serif text-lg transition-colors ${
                        isActive
                          ? 'rounded-xl bg-forest font-semibold text-gold-light'
                          : 'text-forest hover:bg-cream/70'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{link.label}</span>
                        {isActive ? (
                          <span className="rounded-full bg-gold px-2.5 py-0.5 font-sans text-[11px] font-bold text-forest">
                            Active
                          </span>
                        ) : (
                          <span className="diamond text-gold" aria-hidden="true" />
                        )}
                      </>
                    )}
                  </NavLink>
                </motion.li>
              ))}
              <li>
                <NavLink
                  to="/cart"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-cream py-3 font-serif text-lg ${
                      isActive ? 'font-semibold text-brand' : 'text-forest'
                    }`
                  }
                >
                  Cart ({cartCount})
                  <ShoppingBag className="size-4 text-gold" aria-hidden="true" />
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 py-3 font-medium ${
                      isActive ? 'font-semibold text-brand' : 'text-brand'
                    }`
                  }
                >
                  <User className="size-5" /> My Profile
                </NavLink>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
