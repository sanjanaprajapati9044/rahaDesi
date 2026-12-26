import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { useShop } from '../context/ShopContext.jsx'
import { useScrolled } from '../hooks/useScrolled.js'
import { getLocalizedProduct } from '../data/translations.js'

function IconButton({ label, onClick, children, badge, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`relative flex size-10 items-center justify-center rounded-full border transition-colors ${
        active
          ? 'border-forest bg-forest text-gold-light'
          : 'border-gold/25 bg-cream/70 text-forest hover:bg-cream hover:text-brand'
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
  const { cartCount, setSearchOpen, getProduct, profileSection, setProfileSection, t, language } = useShop()

  const navLinks = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.product, to: '/products' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.contact, to: '/contact' },
  ]

  const profileTitles = {
    edit: t.nav.editProfile,
    address: t.nav.deliveryAddress,
    language: t.nav.chooseLanguage,
    notifications: t.nav.notificationSettings,
    payment: t.nav.defaultPayment,
    help: t.nav.helpCenter,
  }

  const isHome = pathname === '/'

  useEffect(() => {
    setMenuOpen(false)
    if (pathname !== '/profile') {
      setProfileSection(null)
    }
  }, [pathname, setProfileSection])

  const getMobileTitle = () => {
    if (pathname === '/products') return t.nav.product
    if (pathname.startsWith('/products/')) {
      const slug = decodeURIComponent(pathname.replace('/products/', ''))
      const prod = getProduct(slug)
      return prod ? getLocalizedProduct(prod, language).displayName : t.nav.productDetails
    }
    if (pathname === '/cart') return t.cart.title
    if (pathname === '/orders') return t.nav.orders
    if (pathname === '/about') return t.nav.about
    if (pathname === '/contact') return t.nav.contact
    if (pathname === '/login') return t.nav.login
    if (pathname === '/signup') return t.nav.signup
    if (pathname === '/profile') {
      return profileTitles[profileSection] || t.nav.myProfile
    }
    return 'RAHA DESI'
  }

  const handleMobileBack = () => {
    if (pathname === '/profile' && profileSection) {
      setProfileSection(null)
      return
    }
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-gold/30 bg-ivory/95 shadow-[0_6px_24px_-12px_rgb(4_61_44/0.2)] backdrop-blur-md'
          : 'border-gold/20 bg-ivory'
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-6 ${
          scrolled ? 'h-14 lg:h-16' : 'h-14 sm:h-16 lg:h-20'
        }`}
        aria-label="Primary"
      >
        {!isHome && (
          <div className="flex min-w-0 flex-1 items-center gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={handleMobileBack}
              aria-label={t.product.back}
              className="-ml-1.5 flex size-9 shrink-0 items-center justify-center rounded-full text-forest transition-colors hover:bg-cream"
            >
              <ArrowLeft className="size-5" />
            </button>
            <span className="truncate font-serif text-lg font-semibold text-forest">{getMobileTitle()}</span>
          </div>
        )}

        <div className={isHome ? 'flex items-center' : 'hidden lg:flex lg:items-center'}>
          <Logo />
        </div>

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

        <div className={isHome ? 'flex items-center gap-1.5' : 'hidden lg:flex lg:items-center lg:gap-1.5'}>
          <IconButton label="Search products" onClick={() => setSearchOpen(true)}>
            <Search className="size-5" />
          </IconButton>
          <span className="hidden lg:flex lg:items-center lg:gap-1">
            <IconButton
              label={t.nav.myProfile}
              active={pathname === '/profile'}
              onClick={() => {
                setMenuOpen(false)
                navigate('/profile')
              }}
            >
              <User className="size-5" />
            </IconButton>
            <IconButton
              label={`${t.nav.cart}, ${cartCount}`}
              badge={cartCount}
              active={pathname === '/cart'}
              onClick={() => {
                setMenuOpen(false)
                navigate('/cart')
              }}
            >
              <ShoppingBag className="size-5" />
            </IconButton>
          </span>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-full border border-gold/25 bg-cream/70 text-forest transition-colors hover:bg-cream lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isHome && menuOpen && (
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
                            {t.nav.activeBadge}
                          </span>
                        ) : (
                          <span className="diamond text-gold" aria-hidden="true" />
                        )}
                      </>
                    )}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
