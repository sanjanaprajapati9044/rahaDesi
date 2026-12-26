import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Reorder } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Power,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import {
  createHeroSlide,
  deleteHeroSlide,
  getAdminHeroSlides,
  reorderHeroSlides,
  updateHeroSlide,
  updateHeroSlideStatus,
} from '../../services/api.js'
import HeroSlideForm from '../../components/admin/HeroSlideForm.jsx'
import HeroSlidePreview from '../../components/admin/HeroSlidePreview.jsx'
import ConfirmModal from '../../components/ConfirmModal.jsx'

export default function HeroSliderManagement() {
  const outlet = useOutletContext() || {}
  const notify = outlet.notify || (() => {})

  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [editorSlide, setEditorSlide] = useState(null)
  const [isCreating, setIsCreating] = useState(false)
  const [previewSlide, setPreviewSlide] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reordering, setReordering] = useState(false)

  const loadSlides = useCallback(async () => {
    try {
      setLoading(true)
      const list = await getAdminHeroSlides()
      setSlides(Array.isArray(list) ? list : [])
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to load hero slides.', 'error')
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => {
    loadSlides()
  }, [loadSlides])

  const persistOrder = async (nextSlides) => {
    const withIndex = nextSlides.map((s, idx) => ({ ...s, displayOrder: idx }))
    setSlides(withIndex)
    try {
      setReordering(true)
      const saved = await reorderHeroSlides(withIndex.map((s) => s._id))
      if (Array.isArray(saved)) setSlides(saved)
      notify('Slide display order updated')
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to save slide order.', 'error')
      await loadSlides()
    } finally {
      setReordering(false)
    }
  }

  const moveSlide = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= slides.length) return
    const copy = [...slides]
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    persistOrder(copy)
  }

  const handleSaveForm = async (payload, mode) => {
    if (editorSlide?._id) {
      await updateHeroSlide(editorSlide._id, payload)
      notify(mode === 'publish' ? 'Slide published to homepage!' : 'Slide updated successfully')
    } else {
      await createHeroSlide(payload)
      notify(mode === 'publish' ? 'New slide published to homepage!' : 'Slide saved')
    }
    setEditorSlide(null)
    setIsCreating(false)
    await loadSlides()
  }

  const handleDuplicate = async (slide) => {
    try {
      const { _id: _omitId, createdAt: _omitC, updatedAt: _omitU, ...rest } = slide
      await createHeroSlide({
        ...rest,
        internalName: `${slide.internalName} (Copy)`,
        isPublished: false,
        status: 'inactive',
      })
      notify(`Duplicated "${slide.internalName}" as Draft`)
      await loadSlides()
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to duplicate slide.', 'error')
    }
  }

  const handleToggleActive = async (slide) => {
    const nextStatus = slide.status === 'active' ? 'inactive' : 'active'
    try {
      await updateHeroSlideStatus(slide._id, {
        status: nextStatus,
        isPublished: nextStatus === 'active' ? true : slide.isPublished,
      })
      notify(nextStatus === 'active' ? 'Slide activated & live on homepage' : 'Slide deactivated')
      await loadSlides()
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update status.', 'error')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteHeroSlide(deleteTarget._id)
      notify(`Deleted "${deleteTarget.internalName}"`)
      setDeleteTarget(null)
      await loadSlides()
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  if (isCreating || editorSlide) {
    return (
      <HeroSlideForm
        initialSlide={editorSlide}
        onSubmit={handleSaveForm}
        onCancel={() => {
          setIsCreating(false)
          setEditorSlide(null)
        }}
      />
    )
  }

  const activeLiveCount = slides.filter((s) => s.status === 'active' && s.isPublished).length

  return (
    <div className="flex flex-col gap-6">
      {/* Top Dashboard Bar */}
      <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-2xl font-semibold text-forest sm:text-3xl">Homepage Hero Slider</h2>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
              {activeLiveCount} Live on Homepage
            </span>
          </div>
          <p className="mt-1 text-sm text-ink/65">
            Manage homepage slider images, text, buttons and display order. Drag cards to reorder.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditorSlide(null)
            setIsCreating(true)
          }}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-forest shadow-sm transition hover:bg-gold-light"
        >
          <Plus className="size-4" /> + Add New Slide
        </button>
      </section>

      {reordering && (
        <div className="flex items-center gap-2 rounded-xl border border-gold/35 bg-ivory px-4 py-2 text-xs font-semibold text-brand">
          <Loader2 className="size-3.5 animate-spin" /> Saving new slide order to database...
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-gold/25 bg-white py-16 text-sm text-ink/65">
          <Loader2 className="size-5 animate-spin text-gold" /> Loading hero slides...
        </div>
      ) : slides.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-gold/25 bg-white py-16 text-center">
          <SlidersHorizontal className="size-10 text-gold" />
          <p className="font-serif text-xl text-forest">No hero slides created yet</p>
          <p className="text-sm text-ink/65">Click &quot;+ Add New Slide&quot; to design your homepage hero slider.</p>
        </div>
      ) : (
        <Reorder.Group axis="y" values={slides} onReorder={persistOrder} className="flex flex-col gap-4">
          {slides.map((slide, index) => {
            const isActive = slide.status === 'active'
            const isLive = isActive && slide.isPublished

            return (
              <Reorder.Item
                key={slide._id}
                value={slide}
                className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-4 shadow-xs transition hover:border-gold/50 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left: Drag Handle + Desktop/Mobile Thumbnails + Slide Info */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-center gap-2.5">
                      <span
                        title="Drag to reorder slide"
                        className="flex size-9 cursor-grab items-center justify-center rounded-xl border border-gold/30 bg-ivory text-ink/50 active:cursor-grabbing"
                      >
                        <GripVertical className="size-4" />
                      </span>
                      <span className="flex size-8 items-center justify-center rounded-full bg-forest font-serif text-xs font-semibold text-gold-light">
                        #{index + 1}
                      </span>
                    </div>

                    {/* Desktop + Mobile Thumbnails */}
                    <div className="flex shrink-0 items-end gap-2.5">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/55">
                          Desktop
                        </span>
                        <img
                          src={slide.desktopImage}
                          alt={`${slide.heading} desktop`}
                          className="h-16 w-28 rounded-xl border border-gold/25 bg-ivory object-cover"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/55">
                          Mobile
                        </span>
                        <img
                          src={slide.mobileImage || slide.desktopImage}
                          alt={`${slide.heading} mobile`}
                          className="h-16 w-12 rounded-xl border border-gold/25 bg-ivory object-cover"
                        />
                      </div>
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-gold">
                          {slide.internalName}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isLive ? 'bg-brand/10 text-brand' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {slide.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <h3 className="mt-1 font-serif text-lg font-semibold text-forest">{slide.heading}</h3>
                      {slide.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-ink/70 sm:text-sm">{slide.description}</p>
                      )}
                      <p className="mt-1.5 text-[11px] text-ink/50">
                        Position: <strong>#{index + 1}</strong> · Last updated:{' '}
                        {new Date(slide.updatedAt || slide.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Right: Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-gold/15 pt-3 lg:border-t-0 lg:pt-0">
                    <button
                      type="button"
                      onClick={() => moveSlide(index, -1)}
                      disabled={index === 0}
                      aria-label="Move slide up"
                      className="flex size-8 items-center justify-center rounded-full border border-gold/30 bg-ivory text-forest transition hover:bg-cream disabled:opacity-35"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(index, 1)}
                      disabled={index === slides.length - 1}
                      aria-label="Move slide down"
                      className="flex size-8 items-center justify-center rounded-full border border-gold/30 bg-ivory text-forest transition hover:bg-cream disabled:opacity-35"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditorSlide(slide)}
                      className="inline-flex items-center gap-1 rounded-full border border-brand/30 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
                    >
                      <Pencil className="size-3.5" /> Edit Slide
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewSlide(slide)}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ivory px-3 py-1.5 text-xs font-semibold text-forest transition hover:bg-cream"
                    >
                      <Eye className="size-3.5" /> Preview Slide
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(slide)}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/30 px-3 py-1.5 text-xs font-semibold text-ink/75 transition hover:border-gold hover:text-forest"
                    >
                      <Copy className="size-3.5" /> Duplicate
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(slide)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="size-3.5" /> {isActive ? 'Deactivate' : 'Activate'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(slide)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="size-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </Reorder.Item>
            )
          })}
        </Reorder.Group>
      )}

      {/* Preview Modal */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-4xl rounded-3xl border border-gold/30 bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-gold/20 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">Slide Preview</p>
                <h3 className="font-serif text-xl font-semibold text-forest">{previewSlide.internalName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSlide(null)}
                aria-label="Close preview"
                className="rounded-full p-1.5 text-ink/60 hover:bg-ivory"
              >
                <X className="size-5" />
              </button>
            </div>

            <HeroSlidePreview slide={previewSlide} />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        busy={deleting}
        title="Delete Hero Slide"
        message={`Are you sure you want to delete "${deleteTarget?.internalName}"? This cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
