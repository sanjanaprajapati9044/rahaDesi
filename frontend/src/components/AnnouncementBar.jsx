import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'

export default function AnnouncementBar() {
  const { t } = useShop()
  const announcements = t.announcements
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % announcements.length), 4000)
    return () => clearInterval(timer)
  }, [announcements.length, paused])

  return (
    <div
      className="hidden border-b border-gold/20 bg-cream text-forest lg:block"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center overflow-hidden px-4">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${index}-${announcements[index]}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="truncate text-center text-xs font-medium tracking-wide sm:text-sm"
            aria-live="polite"
          >
            {announcements[index % announcements.length]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
