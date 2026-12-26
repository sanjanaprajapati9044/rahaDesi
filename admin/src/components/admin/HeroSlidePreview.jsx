import { useState } from 'react'
import { ChevronLeft, ChevronRight, Monitor, Smartphone } from 'lucide-react'

const HEADING_CLASSES = {
  sm: { desktop: 'text-xl sm:text-2xl', mobile: 'text-lg' },
  md: { desktop: 'text-2xl sm:text-3xl', mobile: 'text-xl' },
  lg: { desktop: 'text-2xl sm:text-4xl', mobile: 'text-xl' },
  xl: { desktop: 'text-3xl sm:text-4xl lg:text-5xl', mobile: 'text-2xl' },
}

const DESC_CLASSES = {
  sm: 'text-xs',
  md: 'text-xs sm:text-sm',
  lg: 'text-sm sm:text-base',
}

const ALIGN_CLASSES = {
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

export default function HeroSlidePreview({ slide, defaultMode = 'desktop', hideModeToggle = false }) {
  const [previewMode, setPreviewMode] = useState(defaultMode)
  const isMobile = previewMode === 'mobile'

  const bg = slide.backgroundColor || '#043D2C'
  const textColor = slide.textColor || '#FFFDF7'
  const overlayBackground = buildOverlayGradient(bg, slide.overlayOpacity ?? 55, slide.textPosition)
  const alignClass = ALIGN_CLASSES[slide.textAlignment] || ALIGN_CLASSES.left
  const headingClass = HEADING_CLASSES[slide.headingSize]?.[isMobile ? 'mobile' : 'desktop'] || 'text-2xl'
  const descClass = DESC_CLASSES[slide.descriptionSize] || DESC_CLASSES.md

  const activeImage = isMobile
    ? slide.mobileImage || slide.desktopImage || '/images/hero-jaggery.png'
    : slide.desktopImage || '/images/hero-jaggery.png'

  const desktopLayout =
    slide.desktopLayout ||
    (slide.imagePosition === 'left'
      ? 'split-right-text'
      : slide.imagePosition === 'right'
        ? 'split-left-text'
        : 'overlay-banner')

  const mobileLayout = slide.mobileLayout || 'overlay'

  const enabledButtons = (slide.buttons || []).filter((btn) => btn?.enabled && btn?.text?.trim())

  const renderTextBlock = (compact = false) => (
    <div className={`flex max-w-lg flex-col gap-2 ${alignClass}`} style={{ color: textColor }}>
      {slide.badgeText && (
        <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
          <span className="h-px w-5 bg-gold" />
          {slide.badgeText}
          <span className="h-px w-5 bg-gold" />
        </span>
      )}
      <h3 className={`font-serif font-semibold leading-tight ${headingClass}`}>
        {slide.heading || 'Slide Heading Preview'}
      </h3>
      {slide.subheading && (
        <p className={`font-serif text-gold-light ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
          {slide.subheading}
        </p>
      )}
      {slide.description && (
        <p className={`line-clamp-3 opacity-85 ${descClass}`}>{slide.description}</p>
      )}
      {enabledButtons.length > 0 && (
        <div
          className={`mt-1.5 flex flex-wrap gap-2 ${
            slide.textAlignment === 'center'
              ? 'justify-center'
              : slide.textAlignment === 'right'
                ? 'justify-end'
                : 'justify-start'
          }`}
        >
          {enabledButtons.map((btn, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                btn.style === 'outline'
                  ? 'border border-gold text-gold-light'
                  : 'bg-gold text-forest shadow-sm'
              }`}
            >
              {btn.text}
            </span>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-3">
      {!hideModeToggle && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">Live Preview</p>
          <div className="inline-flex rounded-full border border-gold/30 bg-ivory p-1">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                previewMode === 'desktop' ? 'bg-forest text-gold-light' : 'text-ink/70 hover:text-forest'
              }`}
            >
              <Monitor className="size-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                previewMode === 'mobile' ? 'bg-forest text-gold-light' : 'text-ink/70 hover:text-forest'
              }`}
            >
              <Smartphone className="size-3.5" /> Mobile
            </button>
          </div>
        </div>
      )}

      {!isMobile ? (
        /* Desktop Live Preview */
        <div
          className="relative min-h-[300px] overflow-hidden rounded-2xl border border-gold/35 shadow-md"
          style={{ backgroundColor: bg }}
        >
          {desktopLayout === 'overlay-banner' ? (
            <>
              <img src={activeImage} alt="" className="absolute inset-0 size-full object-cover" />
              <div
                className="absolute inset-0"
                style={{ background: overlayBackground }}
                aria-hidden="true"
              />
              <div
                className={`relative z-10 flex min-h-[300px] items-center px-8 pb-12 pt-8 ${
                  slide.textPosition === 'center'
                    ? 'justify-center'
                    : slide.textPosition === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                {renderTextBlock()}
              </div>
            </>
          ) : (
            <div className="relative z-10 grid min-h-[300px] grid-cols-12 items-center gap-6 px-7 pb-12 pt-7">
              <div
                className={`col-span-7 flex ${
                  desktopLayout === 'split-right-text' ? 'order-2' : 'order-1'
                }`}
              >
                {renderTextBlock()}
              </div>
              <div
                className={`col-span-5 flex justify-center ${
                  desktopLayout === 'split-right-text' ? 'order-1' : 'order-2'
                }`}
              >
                <div className="relative w-48 overflow-hidden rounded-[999px_999px_1.25rem_1.25rem] border-2 border-gold bg-brand p-1.5 shadow-lg">
                  <img
                    src={activeImage}
                    alt=""
                    className="aspect-[4/4.6] w-full rounded-[999px_999px_1rem_1rem] object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Arrows & Dots */}
          <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-between px-6">
            <div className="flex items-center gap-1.5">
              {slide.showArrows !== false && (
                <>
                  <span className="flex size-7 items-center justify-center rounded-full border border-gold/55 bg-forest/60 text-gold-light">
                    <ChevronLeft className="size-4" />
                  </span>
                  <span className="flex size-7 items-center justify-center rounded-full border border-gold/55 bg-forest/60 text-gold-light">
                    <ChevronRight className="size-4" />
                  </span>
                </>
              )}
            </div>
            {slide.showDots !== false && (
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-6 rounded-full bg-gold" />
                <span className="h-1.5 w-2 rounded-full bg-gold-light/40" />
                <span className="h-1.5 w-2 rounded-full bg-gold-light/40" />
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mobile Live Preview */
        <div className="mx-auto w-[300px] overflow-hidden rounded-[2rem] border-4 border-ink/80 bg-ivory shadow-xl">
          <div className="flex h-10 items-center justify-between border-b border-gold/20 bg-ivory px-4">
            <span className="font-serif text-xs font-semibold tracking-widest text-forest">RAHA DESI</span>
            <span className="text-[10px] text-gold">Preview</span>
          </div>

          <div className="relative overflow-hidden" style={{ backgroundColor: bg }}>
            {mobileLayout === 'overlay' ? (
              <div className="relative min-h-[260px]">
                <img src={activeImage} alt="" className="absolute inset-0 size-full object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ background: overlayBackground }}
                  aria-hidden="true"
                />
                <div className="relative z-10 flex min-h-[260px] flex-col justify-center px-4 pb-11 pt-5">
                  {renderTextBlock(true)}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 px-4 pb-11 pt-5">
                <div className={mobileLayout === 'stacked-top-text' ? 'order-2' : 'order-1'}>
                  <div className="mx-auto w-36 overflow-hidden rounded-[999px_999px_1rem_1rem] border-2 border-gold">
                    <img src={activeImage} alt="" className="aspect-[4/4.2] w-full object-cover" />
                  </div>
                </div>
                <div className={mobileLayout === 'stacked-top-text' ? 'order-1' : 'order-2'}>
                  {renderTextBlock(true)}
                </div>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-2.5 z-20 flex items-center justify-between px-4">
              <div className="flex items-center gap-1">
                {slide.showArrows !== false && (
                  <>
                    <span className="flex size-6 items-center justify-center rounded-full border border-gold/55 bg-forest/60 text-gold-light">
                      <ChevronLeft className="size-3.5" />
                    </span>
                    <span className="flex size-6 items-center justify-center rounded-full border border-gold/55 bg-forest/60 text-gold-light">
                      <ChevronRight className="size-3.5" />
                    </span>
                  </>
                )}
              </div>
              {slide.showDots !== false && (
                <div className="flex items-center gap-1">
                  <span className="h-1 w-5 rounded-full bg-gold" />
                  <span className="h-1 w-1.5 rounded-full bg-gold-light/40" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
