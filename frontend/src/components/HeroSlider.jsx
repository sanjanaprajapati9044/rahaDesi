import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { heroSlides } from '../data/heroSlides.js'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import { scrollToSection } from '../utils/scrollToSection.js'
import Button from './Button.jsx'

const AUTOPLAY_MS = 5000
const total = heroSlides.length

export default function HeroSlider() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const { buyNow, openQuickView } = useShop()

  const goTo = useCallback((nextIndex) => {
    setActive((nextIndex + total) % total)
  }, [])

  const next = useCallback(() => goTo(active + 1), [active, goTo])
  const prev = useCallback(() => goTo(active - 1), [active, goTo])

  useEffect(() => {
    if (paused) return
    const timer = setTimeout(next, AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [paused, next])

  const handleAction = (action) => {
    if (action.type === 'scroll') scrollToSection(action.target)
    if (action.type === 'buy') buyNow(action.target)
    if (action.type === 'view') openQuickView(action.target)
  }

  const slide = heroSlides[active]

  return (
    <section
      id="home"
      className="relative h-[44svh] min-h-[290px] max-h-[360px] overflow-hidden bg-forest sm:h-[400px] sm:max-h-none lg:h-[520px]"
      aria-roledescription="carousel"
      aria-label="Featured RAHA DESI products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next()
        if (e.key === 'ArrowLeft') prev()
      }}
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={slide.image}
            alt={slide.imageAlt}
            loading={slide.id === 'brand' ? 'eager' : 'lazy'}
            fetchPriority={slide.id === 'brand' ? 'high' : 'auto'}
            className="size-full object-cover object-center"
            draggable={false}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/70 to-forest/45 lg:bg-gradient-to-r lg:from-forest/95 lg:via-forest/70 lg:to-forest/25"
            aria-hidden="true"
          />
        </motion.div>
      </AnimatePresence>

      <motion.div
        className="relative z-10 mx-auto flex h-full max-w-7xl cursor-grab flex-col justify-center px-4 pb-12 pt-4 active:cursor-grabbing sm:px-6 sm:pb-14 lg:pb-16"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragStart={() => setPaused(true)}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) next()
          else if (info.offset.x > 60) prev()
          setPaused(false)
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex max-w-xl flex-col items-start gap-2 sm:gap-3.5"
          >
            <p className="ornament text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-xs sm:tracking-[0.28em]">
              {slide.eyebrow}
            </p>
            <h1 className="text-balance font-serif text-2xl leading-snug text-ivory sm:text-4xl lg:text-5xl">
              {slide.headline}
            </h1>
            <p className="font-serif text-base text-gold-light sm:text-xl lg:text-2xl">{slide.subtitle}</p>
            <p className="line-clamp-2 max-w-md text-xs text-cream/85 sm:line-clamp-none sm:text-base">
              {slide.description}
            </p>

            {slide.price && (
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-gold/60 bg-forest/55 px-3 py-0.5 text-[11px] font-medium text-gold-light sm:px-3.5 sm:py-1 sm:text-xs">
                  {slide.weight}
                </span>
                <span className="font-serif text-xl text-gold sm:text-3xl">{formatPrice(slide.price)}</span>
              </div>
            )}

            <div className="mt-1 flex flex-wrap gap-2.5 sm:mt-2 sm:gap-3">
              {slide.actions.map((action) => (
                <Button
                  key={action.label}
                  variant={action.primary ? 'gold' : 'outline'}
                  className="px-4 py-2 text-xs sm:px-6 sm:py-2.5 sm:text-sm"
                  onClick={() => handleAction(action)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-x-0 bottom-3 z-20 sm:bottom-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="flex size-8 items-center justify-center rounded-full border border-gold/55 bg-forest/55 text-gold-light backdrop-blur-xs transition-colors hover:bg-gold hover:text-forest sm:size-10"
            >
              <ChevronLeft className="size-4 sm:size-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="flex size-8 items-center justify-center rounded-full border border-gold/55 bg-forest/55 text-gold-light backdrop-blur-xs transition-colors hover:bg-gold hover:text-forest sm:size-10"
            >
              <ChevronRight className="size-4 sm:size-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
              {heroSlides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => i !== active && goTo(i)}
                  className="flex h-5 items-center"
                >
                  <motion.span
                    className="block h-1.5 rounded-full"
                    animate={{
                      width: i === active ? 28 : 8,
                      backgroundColor: i === active ? '#C9A34A' : 'rgba(232, 207, 139, 0.4)',
                    }}
                    transition={{ duration: 0.35 }}
                  />
                </button>
              ))}
            </div>
            <p className="hidden font-serif text-xs text-gold-light sm:block" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
