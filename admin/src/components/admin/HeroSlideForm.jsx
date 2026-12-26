import { useState } from 'react'
import { ArrowLeft, Loader2, Save, Send, FileText } from 'lucide-react'
import ImageDropzone from './ImageDropzone.jsx'
import HeroSlidePreview from './HeroSlidePreview.jsx'

const IMAGE_PRESETS = [
  { label: 'Heritage Bowls', url: '/images/hero-jaggery.png' },
  { label: 'Raab Jar', url: '/images/raab.png' },
  { label: 'Normal Gud', url: '/images/normal-gud.png' },
  { label: 'Dry Fruits Gud', url: '/images/dryfruit-gud.png' },
]

const BG_PRESETS = [
  { label: 'Deep Forest', color: '#043D2C' },
  { label: 'Emerald', color: '#07583F' },
  { label: 'Warm Charcoal', color: '#202820' },
  { label: 'Royal Ivory', color: '#FFFDF7' },
]

const TEXT_PRESETS = [
  { label: 'Ivory', color: '#FFFDF7' },
  { label: 'Light Gold', color: '#E8CF8B' },
  { label: 'Forest', color: '#043D2C' },
  { label: 'Ink', color: '#202820' },
]

export const EMPTY_HERO_SLIDE = {
  internalName: '',
  heading: '',
  subheading: '',
  description: '',
  badgeText: 'Pure Desi · Since Generations',
  desktopImage: '/images/hero-jaggery.png',
  mobileImage: '/images/hero-jaggery.png',
  buttons: [
    { enabled: true, text: 'Shop Now', link: '/products', style: 'primary' },
    { enabled: true, text: 'Explore Products', link: '#collection', style: 'outline' },
  ],
  textAlignment: 'left',
  textColor: '#FFFDF7',
  headingSize: 'lg',
  descriptionSize: 'md',
  textPosition: 'left',
  imagePosition: 'background',
  desktopLayout: 'overlay-banner',
  mobileLayout: 'overlay',
  overlayOpacity: 55,
  backgroundColor: '#043D2C',
  transitionType: 'fade',
  autoplay: true,
  autoplayDuration: 5,
  pauseOnHover: true,
  showArrows: true,
  showDots: true,
  animationSpeed: 'normal',
  status: 'active',
  isPublished: false,
}

export default function HeroSlideForm({ initialSlide = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialSlide?._id)
  const [form, setForm] = useState(() => ({
    ...EMPTY_HERO_SLIDE,
    ...(initialSlide || {}),
    buttons: [
      { ...EMPTY_HERO_SLIDE.buttons[0], ...(initialSlide?.buttons?.[0] || {}) },
      { ...EMPTY_HERO_SLIDE.buttons[1], ...(initialSlide?.buttons?.[1] || {}) },
    ],
  }))
  const [savingMode, setSavingMode] = useState(null)
  const [error, setError] = useState('')

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const updateButton = (index, key, value) => {
    setForm((prev) => {
      const nextButtons = [...prev.buttons]
      nextButtons[index] = { ...nextButtons[index], [key]: value }
      return { ...prev, buttons: nextButtons }
    })
  }

  const handleAction = async (mode) => {
    setError('')
    if (!form.internalName.trim()) return setError('Internal Slide Name is required.')
    if (!form.heading.trim()) return setError('Main Heading is required.')
    if (!form.desktopImage.trim()) return setError('Desktop Hero Image is required.')

    const payload = { ...form }
    if (mode === 'draft') {
      payload.isPublished = false
      payload.status = 'inactive'
    } else if (mode === 'publish') {
      payload.isPublished = true
      payload.status = 'active'
    }

    try {
      setSavingMode(mode)
      await onSubmit(payload, mode)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save hero slide.')
    } finally {
      setSavingMode(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-white p-4 shadow-xs sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex size-10 items-center justify-center rounded-full border border-gold/30 bg-ivory text-forest transition hover:bg-cream"
            aria-label="Back to slides"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div>
            <h2 className="font-serif text-xl font-semibold text-forest sm:text-2xl">
              {isEditing ? `Edit Slide: ${initialSlide.internalName}` : 'Add New Hero Slide'}
            </h2>
            <p className="text-xs text-ink/60">
              Changes appear immediately in the Live Preview panel before publishing.
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            form.isPublished && form.status === 'active'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {form.isPublished && form.status === 'active' ? 'Published & Active' : 'Draft / Not Live'}
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {/* Main Split Editor + Live Preview */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Left Form Column */}
        <div className="flex flex-col gap-6 xl:col-span-7">
          {/* A. Basic Information */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="border-b border-gold/20 pb-3 font-serif text-lg font-semibold text-forest">
              A. Basic Information (Hindi &amp; English supported)
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Internal Slide Name *</span>
                <input
                  type="text"
                  required
                  value={form.internalName}
                  onChange={(e) => updateField('internalName', e.target.value)}
                  placeholder="e.g. Winter Raab Launch"
                  className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Small Label / Badge (Optional)</span>
                <input
                  type="text"
                  value={form.badgeText}
                  onChange={(e) => updateField('badgeText', e.target.value)}
                  placeholder="e.g. Signature Product"
                  className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                <span className="font-semibold text-forest">Main Heading *</span>
                <input
                  type="text"
                  required
                  value={form.heading}
                  onChange={(e) => updateField('heading', e.target.value)}
                  placeholder="e.g. परंपरा का स्वाद, देसी गुड़ की मिठास"
                  className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                <span className="font-semibold text-forest">Subheading</span>
                <input
                  type="text"
                  value={form.subheading}
                  onChange={(e) => updateField('subheading', e.target.value)}
                  placeholder="e.g. RAHA DESI – सेहत आपका संकल्प हमारा"
                  className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                <span className="font-semibold text-forest">Description</span>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Short description shown below heading..."
                  className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </section>

          {/* B. Image Management */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
            <div>
              <h3 className="font-serif text-lg font-semibold text-forest">B. Image Management</h3>
              <p className="mt-0.5 text-xs text-ink/60">
                Original product packaging, logos &amp; labels are preserved untouched.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <ImageDropzone
                label="1. Desktop Hero Image *"
                recommendedRatio="16:9"
                variant="desktop"
                value={form.desktopImage}
                onChange={(url) => updateField('desktopImage', url)}
                presets={IMAGE_PRESETS}
              />

              <ImageDropzone
                label="2. Mobile Hero Image"
                recommendedRatio="4:5 or 3:4"
                variant="mobile"
                value={form.mobileImage}
                onChange={(url) => updateField('mobileImage', url)}
                presets={IMAGE_PRESETS}
              />
            </div>
          </section>

          {/* C. Call-to-Action Buttons */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="border-b border-gold/20 pb-3 font-serif text-lg font-semibold text-forest">
              C. Call-to-Action Buttons
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1].map((idx) => {
                const btn = form.buttons[idx]
                return (
                  <div key={idx} className="flex flex-col gap-3 rounded-2xl border border-gold/25 bg-ivory p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-forest">Button {idx + 1}</span>
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-brand">
                        <input
                          type="checkbox"
                          checked={Boolean(btn.enabled)}
                          onChange={(e) => updateButton(idx, 'enabled', e.target.checked)}
                          className="size-4 accent-brand"
                        />
                        {btn.enabled ? 'Enabled' : 'Disabled'}
                      </label>
                    </div>

                    <label className="flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-ink/75">Button Text</span>
                      <input
                        type="text"
                        disabled={!btn.enabled}
                        value={btn.text}
                        onChange={(e) => updateButton(idx, 'text', e.target.value)}
                        placeholder={idx === 0 ? 'Shop Now' : 'Explore Products'}
                        className="rounded-xl border border-gold/35 bg-white px-3 py-2 text-sm text-ink disabled:opacity-50"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-ink/75">Link / Destination (/products, #collection, https://...)</span>
                      <input
                        type="text"
                        disabled={!btn.enabled}
                        value={btn.link}
                        onChange={(e) => updateButton(idx, 'link', e.target.value)}
                        placeholder="/products"
                        className="rounded-xl border border-gold/35 bg-white px-3 py-2 text-sm text-ink disabled:opacity-50"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-ink/75">Button Style</span>
                      <select
                        disabled={!btn.enabled}
                        value={btn.style}
                        onChange={(e) => updateButton(idx, 'style', e.target.value)}
                        className="rounded-xl border border-gold/35 bg-white px-3 py-2 text-sm text-ink disabled:opacity-50"
                      >
                        <option value="primary">Primary (Royal Gold)</option>
                        <option value="outline">Outline (Gold Border)</option>
                      </select>
                    </label>
                  </div>
                )
              })}
            </div>
          </section>

          {/* D. Slide Design Settings */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="border-b border-gold/20 pb-3 font-serif text-lg font-semibold text-forest">
              D. Slide Design Settings
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Desktop Layout</span>
                <select
                  value={form.desktopLayout}
                  onChange={(e) => {
                    const val = e.target.value
                    updateField('desktopLayout', val)
                    updateField(
                      'imagePosition',
                      val === 'overlay-banner' ? 'background' : val === 'split-right-text' ? 'left' : 'right',
                    )
                  }}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="split-left-text">Left Text + Right Image (Default)</option>
                  <option value="split-right-text">Left Image + Right Text</option>
                  <option value="overlay-banner">Full Background Overlay</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Mobile Layout</span>
                <select
                  value={form.mobileLayout}
                  onChange={(e) => updateField('mobileLayout', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="overlay">Background Image + Text Overlay</option>
                  <option value="stacked-top-image">Image Top + Text Bottom</option>
                  <option value="stacked-top-text">Text Top + Image Bottom</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Text Alignment</span>
                <select
                  value={form.textAlignment}
                  onChange={(e) => updateField('textAlignment', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Text Position</span>
                <select
                  value={form.textPosition}
                  onChange={(e) => updateField('textPosition', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Image Position</span>
                <select
                  value={form.imagePosition}
                  onChange={(e) => {
                    const val = e.target.value
                    updateField('imagePosition', val)
                    updateField(
                      'desktopLayout',
                      val === 'background' ? 'overlay-banner' : val === 'left' ? 'split-right-text' : 'split-left-text',
                    )
                  }}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="right">Right</option>
                  <option value="left">Left</option>
                  <option value="background">Background</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Heading Size</span>
                <select
                  value={form.headingSize}
                  onChange={(e) => updateField('headingSize', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                  <option value="xl">Extra Large</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Description Size</span>
                <select
                  value={form.descriptionSize}
                  onChange={(e) => updateField('descriptionSize', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">
                  Overlay Darkness ({form.overlayOpacity}%)
                </span>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={5}
                  value={form.overlayOpacity}
                  onChange={(e) => updateField('overlayOpacity', Number(e.target.value))}
                  className="mt-2 accent-brand"
                />
              </label>
            </div>

            <div className="grid gap-4 border-t border-gold/15 pt-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-forest">Text Color</span>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="color"
                    value={form.textColor}
                    onChange={(e) => updateField('textColor', e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-gold/40 bg-white"
                  />
                  {TEXT_PRESETS.map((p) => (
                    <button
                      key={p.color}
                      type="button"
                      onClick={() => updateField('textColor', p.color)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        form.textColor === p.color ? 'border-brand bg-brand text-white' : 'border-gold/30 bg-ivory'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-forest">Background Color</span>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="color"
                    value={form.backgroundColor}
                    onChange={(e) => updateField('backgroundColor', e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-gold/40 bg-white"
                  />
                  {BG_PRESETS.map((p) => (
                    <button
                      key={p.color}
                      type="button"
                      onClick={() => updateField('backgroundColor', p.color)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        form.backgroundColor === p.color
                          ? 'border-brand bg-brand text-white'
                          : 'border-gold/30 bg-ivory'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* E. Slider Animation Settings */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="border-b border-gold/20 pb-3 font-serif text-lg font-semibold text-forest">
              E. Slider Animation Settings
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Slide Transition</span>
                <select
                  value={form.transitionType}
                  onChange={(e) => updateField('transitionType', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="fade">Fade</option>
                  <option value="slide">Slide</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">
                  Autoplay Duration ({form.autoplayDuration}s)
                </span>
                <input
                  type="range"
                  min={3}
                  max={10}
                  step={1}
                  value={form.autoplayDuration}
                  onChange={(e) => updateField('autoplayDuration', Number(e.target.value))}
                  className="mt-2 accent-brand"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-forest">Animation Speed</span>
                <select
                  value={form.animationSpeed}
                  onChange={(e) => updateField('animationSpeed', e.target.value)}
                  className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink"
                >
                  <option value="slow">Slow</option>
                  <option value="normal">Normal</option>
                  <option value="fast">Fast</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { key: 'autoplay', label: 'Autoplay' },
                { key: 'pauseOnHover', label: 'Pause on Hover' },
                { key: 'showArrows', label: 'Navigation Arrows' },
                { key: 'showDots', label: 'Pagination Dots' },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-gold/25 bg-ivory px-3 py-2.5 text-xs font-semibold text-forest"
                >
                  <span>{toggle.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(form[toggle.key])}
                    onChange={(e) => updateField(toggle.key, e.target.checked)}
                    className="size-4 accent-brand"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Live Preview Column */}
        <aside className="xl:sticky xl:top-20 xl:col-span-5">
          <div className="rounded-2xl border border-gold/30 bg-white p-5 shadow-xs">
            <HeroSlidePreview slide={form} />
          </div>
        </aside>
      </div>

      {/* Bottom Save & Publish Action Bar */}
      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/35 bg-white/95 p-4 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={onCancel}
          disabled={Boolean(savingMode)}
          className="rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-cream disabled:opacity-50"
        >
          Cancel
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={Boolean(savingMode)}
            onClick={() => handleAction('draft')}
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-ivory px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-cream disabled:opacity-50"
          >
            {savingMode === 'draft' ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
            Save as Draft
          </button>

          <button
            type="button"
            disabled={Boolean(savingMode)}
            onClick={() => handleAction('save')}
            className="inline-flex items-center gap-2 rounded-full border border-brand bg-white px-5 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white disabled:opacity-50"
          >
            {savingMode === 'save' ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save Changes
          </button>

          <button
            type="button"
            disabled={Boolean(savingMode)}
            onClick={() => handleAction('publish')}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-forest shadow-sm transition hover:bg-gold-light disabled:opacity-50"
          >
            {savingMode === 'publish' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Publish Slide
          </button>
        </div>
      </div>
    </div>
  )
}
