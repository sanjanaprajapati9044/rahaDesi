import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react'
import { ADMIN_NOTIFICATIONS_DEMO } from '../../data/adminData.js'

export default function Header({
  title,
  breadcrumb,
  searchValue,
  onSearchChange,
  onToggleSidebar,
  onLogout,
  adminEmail,
}) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 border-b border-gold/25 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Sidebar toggle + Page Title + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-ivory text-forest transition hover:border-gold hover:bg-cream"
          >
            <Menu className="size-5" />
          </button>

          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-[11px] font-medium text-ink/55 sm:flex">
              <span>Admin</span>
              <ChevronRight className="size-3" />
              <span className="text-brand">{breadcrumb || title}</span>
            </nav>
            <h1 className="truncate font-serif text-lg font-semibold text-forest sm:text-xl">
              {title}
            </h1>
          </div>
        </div>

        {/* Right: Search + Notification Bell + Admin Profile Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search orders, products..."
              aria-label="Search admin panel"
              className="w-56 rounded-full border border-gold/30 bg-ivory py-1.5 pl-9 pr-4 text-sm text-ink placeholder:text-ink/45 transition focus:w-64 focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              aria-label="Notifications"
              className="relative flex size-10 items-center justify-center rounded-full border border-gold/25 bg-ivory text-forest transition hover:border-gold hover:bg-cream"
            >
              <Bell className="size-4.5" />
              <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-forest">
                {ADMIN_NOTIFICATIONS_DEMO.length}
              </span>
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-gold/30 bg-white shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-gold/20 bg-ivory px-4 py-3">
                    <p className="font-serif text-sm font-semibold text-forest">Notifications</p>
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-brand">
                      Demo Alerts
                    </span>
                  </div>
                  <ul className="divide-y divide-gold/15">
                    {ADMIN_NOTIFICATIONS_DEMO.map((item) => (
                      <li key={item.id} className="px-4 py-3 transition hover:bg-ivory">
                        <p className="text-xs font-semibold text-ink">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-ink/55">{item.time}</p>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Admin Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setNotifOpen(false)
              }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-full border border-gold/30 bg-ivory py-1 pl-1.5 pr-3 transition hover:border-gold hover:bg-cream"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-forest font-serif text-xs font-semibold text-gold-light">
                OA
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold leading-tight text-forest">Owner Admin</span>
                <span className="block text-[10px] text-ink/55">{adminEmail || 'admin@rahadesi.com'}</span>
              </span>
              <ChevronDown className="size-3.5 text-ink/55" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-gold/30 bg-white p-1.5 shadow-xl"
                >
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-ivory hover:text-brand"
                  >
                    <User className="size-4 text-gold" /> Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-ivory hover:text-brand"
                  >
                    <Settings className="size-4 text-gold" /> Settings
                  </Link>
                  <div className="my-1 border-t border-gold/20" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    <LogOut className="size-4" /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
