import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getHeroSlides } from '../../services/api.js'
import { scrollToSection } from '../../utils/scrollToSection.js'
import Button from '../Button.jsx'

const SPEED_SECONDS = {
  slow: 0.8,
  normal: 0.5,
  fast: 0.28,
}

const HEADING_SIZES = {
  sm: 'text-xl sm:text-3xl lg:text-4xl',
  md: 'text-2xl sm:text-4xl lg:text-[2.75rem]',
  lg: 'text-2xl sm:text-4xl lg:text-5xl',
  xl: 'text-3xl sm:text-5xl lg:text-6xl',
}

const DESC_SIZES = {
  sm: 'text-xs sm:text-sm',
  md: 'text-xs sm:text-base',
  lg: 'text-sm sm:text-lg',
}

const TEXT_ALIGN = {
  left: 'items-start text-left',
  center: 'items-center text-center mx-auto',
  right: 'items-end text-right ml-auto',
}

function buildOverlayGradient(hexColor, opacityPercent = 55, textPosition = 'left') {
  const clean = (hexColor || '#043D2C').replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6)
  const r = parseInt(full.slice(0, 2), 16) || 4
  const g = parseInt(full.slice(2, 4), 16) || 61
  const b = parseInt(full.slice(4, 6), 16) || 44
  const base = Math.min(0.9, Math.max(0, Number(opacityPercent ?? 55) / 100))
  const strong = Math.min(0.95, base * 1.25).toFixed(2)
  const mid = (base * 0.85).toFixed(2)
  const soft = (base * 0.28).toFixed(2)

  if (textPosition === 'center') {
    return `linear-gradient(to bottom, rgba(${r},${g},${b},${(base * 0.85).toFixed(2)}), rgba(${r},${g},${b},${strong}))`
  }
  const dir = textPosition === 'right' ? 'to left' : 'to right'
  return `linear-gradient(${dir}, rgba(${r},${g},${b},${strong}) 0%, rgba(${r},${g},${b},${mid}) 52%, rgba(${r},${g},${b},${soft}) 100%)`
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isMobile
}

export default function HeroSlider() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()

  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const [brokenImages, setBrokenImages] = useState({})

  useEffect(() => {
    let mounted = true
    setLoading(true)
    getHeroSlides()
      .then((data) => {
        if (!mounted) return
        const valid = Array.isArray(data)
          ? data.filter((s) => s.status === 'active' && s.isPublished)
          : []
        setSlides(valid)
        setActive(0)
      })
      .catch(() => {
        if (mounted) setSlides([])
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const total = slides.length
  const safeIndex = total > 0 ? active % total : 0
  const slide = slides[safeIndex]

  const goTo = useCallback(
    (nextIndex, dir = 1) => {
      if (total <= 1) return
      setDirection(dir)
      setActive((nextIndex + total) % total)
    },
    [total],
  )

  const next = useCallback(() => goTo(safeIndex + 1, 1), [safeIndex, goTo])
  const prev = useCallback(() => goTo(safeIndex - 1, -1), [safeIndex, goTo])

  useEffect(() => {
    if (!slide || total <= 1) return
    if (slide.autoplay === false) return
    if (paused && slide.pauseOnHover !== false) return
    const ms = Math.min(10, Math.max(3, Number(slide.autoplayDuration) || 5)) * 1000
    const timer = setTimeout(next, ms)
    return () => clearTimeout(timer)
  }, [next, paused, slide, total])

  const handleButtonAction = (rawLink) => {
    const link = (rawLink || '').trim()
    if (!link) return
    if (link.startsWith('#')) {
      scrollToSection(link.slice(1))
      return
    }
    if (/^https?:\/\//i.test(link)) {
      window.open(link, '_blank', 'noopener,noreferrer')
      return
    }
    navigate(link)
  }

  if (loading) {
    return (
      <section
        aria-label="Loading featured products"
        className="h-[44svh] min-h-[290px] max-h-[360px] animate-pulse bg-forest sm:h-[400px] sm:max-h-none lg:h-[520px]"
      />
    )
  }

  if (!slide) {
    return null
  }

  const speed = SPEED_SECONDS[slide.animationSpeed] || 0.5
  const bg = slide.backgroundColor || '#043D2C'
  const textColor = slide.textColor || '#FFFDF7'
  const overlayBackground = buildOverlayGradient(bg, slide.overlayOpacity ?? 55, slide.textPosition)
  const alignClass = TEXT_ALIGN[slide.textAlignment] || TEXT_ALIGN.left
  const headingClass = HEADING_SIZES[slide.headingSize] || HEADING_SIZES.lg
  const descClass = DESC_SIZES[slide.descriptionSize] || DESC_SIZES.md
  const buttons = (slide.buttons || []).filter((b) => b?.enabled && b?.text?.trim())

  const imageSrc = isMobile ? slide.mobileImage || slide.desktopImage : slide.desktopImage
  const isImageBroken = Boolean(brokenImages[`${slide._id}-${isMobile ? 'm' : 'd'}`])

  const desktopLayout =
    slide.desktopLayout ||
    (slide.imagePosition === 'left'
      ? 'split-right-text'
      : slide.imagePosition === 'right'
        ? 'split-left-text'
        : 'overlay-banner')

  const mobileLayout = slide.mobileLayout || 'overlay'
  const isOverlayLayout = isMobile ? mobileLayout === 'overlay' : desktopLayout === 'overlay-banner'

  const slideVariants =
    slide.transitionType === 'slide'
      ? {
          enter: (dir) => ({ opacity: 0, x: dir > 0 ? 70 : -70 }),
          center: { opacity: 1, x: 0 },
          exit: (dir) => ({ opacity: 0, x: dir > 0 ? -70 : 70 }),
        }
      : {
          enter: { opacity: 0 },
          center: { opacity: 1 },
          exit: { opacity: 0 },
        }

  const renderTextContent = () => (
    <div className={`flex max-w-xl flex-col gap-2 sm:gap-3.5 ${alignClass}`} style={{ color: textColor }}>
      {slide.badgeText && (
        <p className="ornament text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-xs sm:tracking-[0.28em]">
          {slide.badgeText}
        </p>
      )}
      <h1 className={`text-balance font-serif leading-snug sm:leading-tight ${headingClass}`}>{slide.heading}</h1>
      {slide.subheading && (
        <p className="font-serif text-base text-gold-light sm:text-xl lg:text-2xl">{slide.subheading}</p>
      )}
      {slide.description && (
        <p className={`line-clamp-3 max-w-md opacity-90 sm:line-clamp-none ${descClass}`}>{slide.description}</p>
      )}
      {buttons.length > 0 && (
        <div
          className={`mt-1 flex flex-wrap gap-2.5 sm:mt-2 sm:gap-3 ${
            slide.textAlignment === 'center'
              ? 'justify-center'
              : slide.textAlignment === 'right'
                ? 'justify-end'
                : 'justify-start'
          }`}
        >
          {buttons.map((btn, idx) => (
            <Button
              key={`${btn.text}-${idx}`}
              variant={btn.style === 'outline' ? 'outline' : 'gold'}
              className="px-4 py-2 text-xs sm:px-6 sm:py-2.5 sm:text-sm"
              onClick={() => handleButtonAction(btn.link)}
            >
              {btn.text}
            </Button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <section
      id="home"
      style={{ backgroundColor: bg }}
      className="relative min-h-[290px] overflow-hidden sm:h-[420px] lg:h-[520px]"
      aria-roledescription="carousel"
      aria-label="Featured RAHA DESI hero slider"
      onMouseEnter={() => {
        if (slide.pauseOnHover !== false) setPaused(true)
      }}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => {
        if (slide.pauseOnHover !== false) setPaused(true)
      }}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next()
        if (e.key === 'ArrowLeft') prev()
      }}
    >
      <div className="jaali pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={`${slide._id}-${isMobile ? 'm' : 'd'}`}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: speed, ease: 'easeOut' }}
          drag={total > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragStart={() => setPaused(true)}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) next()
            else if (info.offset.x > 60) prev()
            setPaused(false)
          }}
          className={`relative h-full cursor-grab active:cursor-grabbing sm:min-h-[420px] lg:min-h-[520px] ${
            isMobile && isOverlayLayout ? 'h-[44svh] min-h-[290px] max-h-[360px]' : ''
          }`}
        >
          {isOverlayLayout ? (
            <>
              {!isImageBroken && imageSrc && (
                <img
                  src={imageSrc}
                  alt={slide.heading}
                  onError={() =>
                    setBrokenImages((prevMap) => ({
                      ...prevMap,
                      [`${slide._id}-${isMobile ? 'm' : 'd'}`]: true,
                    }))
                  }
                  className="absolute inset-0 size-full object-cover object-center"
                  draggable={false}
                />
              )}
              <div
                className="absolute inset-0"
                style={{ background: overlayBackground }}
                aria-hidden="true"
              />
              <div
                className={`relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 pb-12 pt-5 sm:px-6 sm:pb-14 ${
                  slide.textPosition === 'center'
                    ? 'justify-center'
                    : slide.textPosition === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                {renderTextContent()}
              </div>
            </>
          ) : isMobile ? (
            <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-4 px-4 pb-14 pt-6">
              <div className={mobileLayout === 'stacked-top-text' ? 'order-2' : 'order-1'}>
                <div className="arch mx-auto w-40 overflow-hidden border-2 border-gold bg-brand">
                  {!isImageBroken && imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={slide.heading}
                      onError={() =>
                        setBrokenImages((prevMap) => ({
                          ...prevMap,
                          [`${slide._id}-m`]: true,
                        }))
                      }
                      className="aspect-[4/4.2] w-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    <div className="aspect-[4/4.2] w-full bg-brand" />
                  )}
                </div>
              </div>
              <div className={mobileLayout === 'stacked-top-text' ? 'order-1' : 'order-2'}>
                {renderTextContent()}
              </div>
            </div>
          ) : (
            <div className="relative z-10 mx-auto grid h-full max-w-7xl grid-cols-12 items-center gap-8 px-6 pb-14 pt-8">
              <div className={`col-span-7 flex ${desktopLayout === 'split-right-text' ? 'order-2' : 'order-1'}`}>
                {renderTextContent()}
              </div>
              <div
                className={`col-span-5 flex justify-center ${
                  desktopLayout === 'split-right-text' ? 'order-1' : 'order-2'
                }`}
              >
                <div className="relative w-64 lg:w-[22rem]">
                  <div className="absolute inset-0 scale-110 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
                  <div className="arch relative border border-gold/60 p-2.5">
                    <div className="arch aspect-[4/4.5] overflow-hidden border-2 border-gold bg-brand">
                      {!isImageBroken && imageSrc ? (
                        <img
                          src={imageSrc}
                          alt={slide.heading}
                          onError={() =>
                            setBrokenImages((prevMap) => ({
                              ...prevMap,
                              [`${slide._id}-d`]: true,
                            }))
                          }
                          className="size-full object-cover"
                          draggable={false}
                        />
                      ) : (
                        <div className="size-full bg-brand" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Slider Arrows & Dots */}
      {total > 1 && (slide.showArrows !== false || slide.showDots !== false) && (
        <div className="absolute inset-x-0 bottom-3 z-20 sm:bottom-5">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2">
              {slide.showArrows !== false && (
                <>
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
                </>
              )}
            </div>

            {slide.showDots !== false && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
                  {slides.map((s, i) => (
                    <button
                      key={s._id}
                      type="button"
                      role="tab"
                      aria-selected={i === safeIndex}
                      aria-label={`Go to slide ${i + 1}`}
                      onClick={() => i !== safeIndex && goTo(i, i > safeIndex ? 1 : -1)}
                      className="flex h-5 items-center"
                    >
                      <motion.span
                        className="block h-1.5 rounded-full"
                        animate={{
                          width: i === safeIndex ? 28 : 8,
                          backgroundColor: i === safeIndex ? '#C9A34A' : 'rgba(232, 207, 139, 0.4)',
                        }}
                        transition={{ duration: 0.35 }}
                      />
                    </button>
                  ))}
                </div>
                <p className="hidden font-serif text-xs text-gold-light sm:block" aria-hidden="true">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
