import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { heroSlides } from '../data/heroSlides.js'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import { scrollToSection } from '../utils/scrollToSection.js'
import Button from './Button.jsx'

const AUTOPLAY_MS = 5000
const total = heroSlides.length

const textGroup = {
  active: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
  inactive: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
}

const textItem = {
  active: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  inactive: { opacity: 0, y: 24, transition: { duration: 0.3 } },
}

const imageFrame = {
  active: { opacity: 1, scale: 1, x: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 } },
  inactive: (offset) => ({ opacity: 0, scale: 0.92, x: offset * 70, transition: { duration: 0.45 } }),
}

function Slide({ slide, isActive, offset, onAction }) {
  return (
    <motion.div
      className={`grid items-center gap-10 [grid-area:stack] lg:grid-cols-2 lg:gap-16 ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!isActive}
      initial={false}
      animate={isActive ? 'active' : 'inactive'}
      custom={offset}
      role="group"
      aria-roledescription="slide"
      aria-label={`${heroSlides.indexOf(slide) + 1} of ${total}: ${slide.subtitle}`}
    >
      <motion.div variants={textGroup} className="order-2 flex flex-col items-start gap-5 lg:order-1">
        <motion.p variants={textItem} className="ornament text-xs font-semibold uppercase tracking-[0.3em]">
          {slide.eyebrow}
        </motion.p>
        <motion.h1 variants={textItem} className="text-balance text-4xl leading-tight text-ivory sm:text-5xl lg:text-6xl">
          {slide.headline}
        </motion.h1>
        <motion.p variants={textItem} className="font-serif text-xl text-gold-light sm:text-2xl">
          {slide.subtitle}
        </motion.p>
        <motion.p variants={textItem} className="max-w-md text-pretty text-base text-cream/80 sm:text-lg">
          {slide.description}
        </motion.p>

        {slide.price && (
          <motion.div variants={textItem} className="flex items-center gap-4">
            <span className="rounded-full border border-gold/50 px-4 py-1 text-sm font-medium text-gold-light">
              {slide.weight}
            </span>
            <span className="font-serif text-3xl text-gold">{formatPrice(slide.price)}</span>
          </motion.div>
        )}

        <motion.div variants={textItem} className="mt-2 flex flex-wrap gap-3">
          {slide.actions.map((action) => (
            <Button
              key={action.label}
              variant={action.primary ? 'gold' : 'outline'}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onAction(action)}
            >
              {action.label}
            </Button>
          ))}
        </motion.div>
      </motion.div>

      <motion.div variants={imageFrame} custom={offset} className="order-1 flex justify-center lg:order-2">
        <div className="relative w-64 sm:w-80 lg:w-[26rem]">
          <div className="absolute inset-0 -z-0 scale-110 rounded-full bg-gold/25 blur-3xl" aria-hidden="true" />
          <div className="arch relative border border-gold/60 p-3">
            <motion.div
              animate={isActive ? { y: [0, -10, 0] } : { y: 0 }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="arch aspect-[4/5] overflow-hidden border-2 border-gold bg-brand"
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                width={832}
                height={1040}
                loading={slide.id === 'brand' ? 'eager' : 'lazy'}
                fetchPriority={slide.id === 'brand' ? 'high' : 'auto'}
                className="size-full object-cover"
                draggable={false}
              />
            </motion.div>
          </div>
          <span className="diamond absolute -bottom-1 left-1/2 -translate-x-1/2 text-gold" aria-hidden="true" />
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function HeroSlider() {
  const [[active, direction], setState] = useState([0, 1])
  const [previous, setPrevious] = useState(null)
  const [paused, setPaused] = useState(false)
  const { buyNow, openQuickView } = useShop()

  const goTo = useCallback(
    (next, dir) => {
      setPrevious(active)
      setState([(next + total) % total, dir])
    },
    [active],
  )
  const next = useCallback(() => goTo(active + 1, 1), [active, goTo])
  const prev = useCallback(() => goTo(active - 1, -1), [active, goTo])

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

  const offsetFor = (i) => {
    if (i === active) return 0
    if (i === previous) return -direction
    return direction
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-forest"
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
      <div className="jaali pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
        aria-hidden="true"
      />

      <motion.div
        className="relative mx-auto max-w-7xl cursor-grab px-4 pb-24 pt-12 active:cursor-grabbing sm:px-6 lg:pb-28 lg:pt-16"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragStart={() => setPaused(true)}
        onDragEnd={(_, info) => {
          if (info.offset.x < -70) next()
          else if (info.offset.x > 70) prev()
          setPaused(false)
        }}
      >
        <div className="grid [grid-template-areas:'stack']" aria-live={paused ? 'polite' : 'off'}>
          {heroSlides.map((slide, i) => (
            <Slide key={slide.id} slide={slide} isActive={i === active} offset={offsetFor(i)} onAction={handleAction} />
          ))}
        </div>
      </motion.div>

      <div className="absolute inset-x-0 bottom-6 lg:bottom-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="flex size-11 items-center justify-center rounded-full border border-gold/50 text-gold-light transition-colors hover:bg-gold hover:text-forest"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="flex size-11 items-center justify-center rounded-full border border-gold/50 text-gold-light transition-colors hover:bg-gold hover:text-forest"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
              {heroSlides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => i !== active && goTo(i, i > active ? 1 : -1)}
                  className="flex h-6 items-center"
                >
                  <motion.span
                    className="block h-1.5 rounded-full"
                    animate={{
                      width: i === active ? 36 : 10,
                      backgroundColor: i === active ? '#C9A34A' : 'rgba(232, 207, 139, 0.35)',
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </button>
              ))}
            </div>
            <p className="hidden font-serif text-sm text-gold-light sm:block" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
