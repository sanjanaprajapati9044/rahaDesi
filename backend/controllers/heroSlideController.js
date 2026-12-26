import mongoose from 'mongoose'
import HeroSlide from '../models/HeroSlide.js'
import { isDBConnected } from '../config/db.js'
import { readFallbackHeroSlides, writeFallbackHeroSlides } from '../utils/heroSlideFallbackStore.js'
import { storeUploadedImage } from '../utils/imageStorage.js'

const HEX_COLOR = /^#[0-9A-Fa-f]{3,8}$/
const ALIGNMENTS = new Set(['left', 'center', 'right'])
const HEADING_SIZES = new Set(['sm', 'md', 'lg', 'xl'])
const DESC_SIZES = new Set(['sm', 'md', 'lg'])
const IMG_POSITIONS = new Set(['left', 'right', 'background'])
const DESKTOP_LAYOUTS = new Set(['split-left-text', 'split-right-text', 'overlay-banner'])
const MOBILE_LAYOUTS = new Set(['overlay', 'stacked-top-image', 'stacked-top-text'])
const TRANSITIONS = new Set(['fade', 'slide'])
const SPEEDS = new Set(['slow', 'normal', 'fast'])
const STATUSES = new Set(['active', 'inactive'])

function normalizeSlide(doc) {
  if (!doc) return null
  return {
    ...doc,
    _id: String(doc._id),
  }
}

function sanitizeUrl(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim().slice(0, 500)
  if (!trimmed) return ''
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed
  }
  return ''
}

function sanitizeButtons(input) {
  const defaults = [
    { enabled: true, text: 'Shop Now', link: '/products', style: 'primary' },
    { enabled: false, text: 'Explore Products', link: '#collection', style: 'outline' },
  ]
  if (!Array.isArray(input)) return defaults

  return [0, 1].map((idx) => {
    const raw = input[idx] || {}
    const fallback = defaults[idx]
    return {
      enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : fallback.enabled,
      text: typeof raw.text === 'string' ? raw.text.trim().slice(0, 60) : fallback.text,
      link: sanitizeUrl(raw.link) || fallback.link,
      style: raw.style === 'outline' ? 'outline' : 'primary',
    }
  })
}

function sanitizeSlidePayload(body, { partial = false } = {}) {
  const errors = []
  const data = {}

  if (!partial || body.internalName !== undefined) {
    const name = typeof body.internalName === 'string' ? body.internalName.trim().slice(0, 120) : ''
    if (!name) errors.push('Internal Slide Name is required.')
    else data.internalName = name
  }

  if (!partial || body.heading !== undefined) {
    const heading = typeof body.heading === 'string' ? body.heading.trim().slice(0, 160) : ''
    if (!heading) errors.push('Main Heading is required.')
    else data.heading = heading
  }

  if (body.subheading !== undefined) {
    data.subheading = typeof body.subheading === 'string' ? body.subheading.trim().slice(0, 160) : ''
  } else if (!partial) {
    data.subheading = ''
  }

  if (body.description !== undefined) {
    data.description = typeof body.description === 'string' ? body.description.trim().slice(0, 500) : ''
  } else if (!partial) {
    data.description = ''
  }

  if (body.badgeText !== undefined) {
    data.badgeText = typeof body.badgeText === 'string' ? body.badgeText.trim().slice(0, 80) : ''
  } else if (!partial) {
    data.badgeText = ''
  }

  if (!partial || body.desktopImage !== undefined) {
    const img = sanitizeUrl(body.desktopImage)
    if (!img) errors.push('Desktop Hero Image is required.')
    else data.desktopImage = img
  }

  if (body.mobileImage !== undefined) {
    data.mobileImage = sanitizeUrl(body.mobileImage)
  } else if (!partial) {
    data.mobileImage = data.desktopImage || ''
  }

  if (!partial || body.buttons !== undefined) {
    data.buttons = sanitizeButtons(body.buttons)
  }

  if (body.textAlignment !== undefined) {
    if (ALIGNMENTS.has(body.textAlignment)) data.textAlignment = body.textAlignment
  } else if (!partial) {
    data.textAlignment = 'left'
  }

  if (body.textPosition !== undefined) {
    if (ALIGNMENTS.has(body.textPosition)) data.textPosition = body.textPosition
  } else if (!partial) {
    data.textPosition = 'left'
  }

  if (body.textColor !== undefined) {
    const c = typeof body.textColor === 'string' ? body.textColor.trim() : ''
    data.textColor = HEX_COLOR.test(c) ? c : '#FFFDF7'
  } else if (!partial) {
    data.textColor = '#FFFDF7'
  }

  if (body.backgroundColor !== undefined) {
    const c = typeof body.backgroundColor === 'string' ? body.backgroundColor.trim() : ''
    data.backgroundColor = HEX_COLOR.test(c) ? c : '#043D2C'
  } else if (!partial) {
    data.backgroundColor = '#043D2C'
  }

  if (body.headingSize !== undefined && HEADING_SIZES.has(body.headingSize)) {
    data.headingSize = body.headingSize
  } else if (!partial) {
    data.headingSize = 'lg'
  }

  if (body.descriptionSize !== undefined && DESC_SIZES.has(body.descriptionSize)) {
    data.descriptionSize = body.descriptionSize
  } else if (!partial) {
    data.descriptionSize = 'md'
  }

  if (body.imagePosition !== undefined && IMG_POSITIONS.has(body.imagePosition)) {
    data.imagePosition = body.imagePosition
  } else if (!partial) {
    data.imagePosition = 'background'
  }

  if (body.desktopLayout !== undefined && DESKTOP_LAYOUTS.has(body.desktopLayout)) {
    data.desktopLayout = body.desktopLayout
  } else if (!partial) {
    data.desktopLayout = 'overlay-banner'
  }

  if (body.mobileLayout !== undefined && MOBILE_LAYOUTS.has(body.mobileLayout)) {
    data.mobileLayout = body.mobileLayout
  } else if (!partial) {
    data.mobileLayout = 'overlay'
  }

  if (body.overlayOpacity !== undefined) {
    const op = Number(body.overlayOpacity)
    data.overlayOpacity = Number.isFinite(op) ? Math.min(90, Math.max(0, Math.round(op))) : 65
  } else if (!partial) {
    data.overlayOpacity = 65
  }

  if (body.transitionType !== undefined && TRANSITIONS.has(body.transitionType)) {
    data.transitionType = body.transitionType
  } else if (!partial) {
    data.transitionType = 'fade'
  }

  if (body.autoplay !== undefined) data.autoplay = Boolean(body.autoplay)
  else if (!partial) data.autoplay = true

  if (body.autoplayDuration !== undefined) {
    const sec = Number(body.autoplayDuration)
    data.autoplayDuration = Number.isFinite(sec) ? Math.min(10, Math.max(3, Math.round(sec))) : 5
  } else if (!partial) {
    data.autoplayDuration = 5
  }

  if (body.pauseOnHover !== undefined) data.pauseOnHover = Boolean(body.pauseOnHover)
  else if (!partial) data.pauseOnHover = true

  if (body.showArrows !== undefined) data.showArrows = Boolean(body.showArrows)
  else if (!partial) data.showArrows = true

  if (body.showDots !== undefined) data.showDots = Boolean(body.showDots)
  else if (!partial) data.showDots = true

  if (body.animationSpeed !== undefined && SPEEDS.has(body.animationSpeed)) {
    data.animationSpeed = body.animationSpeed
  } else if (!partial) {
    data.animationSpeed = 'normal'
  }

  if (body.displayOrder !== undefined) {
    const order = Number(body.displayOrder)
    if (Number.isFinite(order) && order >= 0) data.displayOrder = Math.floor(order)
  }

  if (body.status !== undefined && STATUSES.has(body.status)) {
    data.status = body.status
  } else if (!partial) {
    data.status = 'active'
  }

  if (body.isPublished !== undefined) {
    data.isPublished = Boolean(body.isPublished)
  } else if (!partial) {
    data.isPublished = false
  }

  return { errors, data }
}

// Public: returns ONLY active & published slides ordered by displayOrder
export async function getPublicHeroSlides(_req, res) {
  if (!isDBConnected()) {
    const slides = readFallbackHeroSlides().filter((s) => s.status === 'active' && s.isPublished === true)
    return res.json(slides.map(normalizeSlide))
  }

  const slides = await HeroSlide.find({ status: 'active', isPublished: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean()
  res.json(slides.map(normalizeSlide))
}

// Admin: returns all slides
export async function getAdminHeroSlides(_req, res) {
  if (!isDBConnected()) {
    return res.json(readFallbackHeroSlides().map(normalizeSlide))
  }

  const slides = await HeroSlide.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean()
  res.json(slides.map(normalizeSlide))
}

// Admin: single slide
export async function getHeroSlideById(req, res) {
  const { id } = req.params
  if (!isDBConnected()) {
    const found = readFallbackHeroSlides().find((s) => s._id === id)
    if (!found) return res.status(404).json({ message: 'Hero slide not found.' })
    return res.json(normalizeSlide(found))
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid slide ID.' })
  }
  const found = await HeroSlide.findById(id).lean()
  if (!found) return res.status(404).json({ message: 'Hero slide not found.' })
  res.json(normalizeSlide(found))
}

// Admin: create slide
export async function createHeroSlide(req, res) {
  const { errors, data } = sanitizeSlidePayload(req.body, { partial: false })
  if (errors.length) return res.status(400).json({ message: errors[0], errors })

  if (isDBConnected()) {
    if (data.displayOrder === undefined) {
      const count = await HeroSlide.countDocuments()
      data.displayOrder = count
    }
    const created = await HeroSlide.create(data)
    return res.status(201).json(normalizeSlide(created.toObject()))
  }

  const slides = readFallbackHeroSlides()
  if (data.displayOrder === undefined) {
    data.displayOrder = slides.length
  }
  const now = new Date().toISOString()
  const created = {
    _id: `slide-${Date.now()}`,
    ...data,
    createdAt: now,
    updatedAt: now,
  }
  slides.push(created)
  writeFallbackHeroSlides(slides)
  res.status(201).json(normalizeSlide(created))
}

// Admin: update slide
export async function updateHeroSlide(req, res) {
  const { id } = req.params
  const { errors, data } = sanitizeSlidePayload(req.body, { partial: true })
  if (errors.length) return res.status(400).json({ message: errors[0], errors })

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid slide ID.' })
    }
    const updated = await HeroSlide.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean()
    if (!updated) return res.status(404).json({ message: 'Hero slide not found.' })
    return res.json(normalizeSlide(updated))
  }

  const slides = readFallbackHeroSlides()
  const idx = slides.findIndex((s) => s._id === id)
  if (idx === -1) return res.status(404).json({ message: 'Hero slide not found.' })

  slides[idx] = {
    ...slides[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  }
  writeFallbackHeroSlides(slides)
  res.json(normalizeSlide(slides[idx]))
}

// Admin: delete slide
export async function deleteHeroSlide(req, res) {
  const { id } = req.params

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid slide ID.' })
    }
    const deleted = await HeroSlide.findByIdAndDelete(id).lean()
    if (!deleted) return res.status(404).json({ message: 'Hero slide not found.' })

    const remaining = await HeroSlide.find({}).sort({ displayOrder: 1, createdAt: 1 })
    await Promise.all(
      remaining.map((slide, index) => {
        slide.displayOrder = index
        return slide.save()
      }),
    )
    return res.json({ message: 'Slide deleted.', id })
  }

  const slides = readFallbackHeroSlides()
  const idx = slides.findIndex((s) => s._id === id)
  if (idx === -1) return res.status(404).json({ message: 'Hero slide not found.' })

  slides.splice(idx, 1)
  const reindexed = slides.map((s, index) => ({ ...s, displayOrder: index }))
  writeFallbackHeroSlides(reindexed)
  res.json({ message: 'Slide deleted.', id })
}

// Admin: toggle status / publish state
export async function updateHeroSlideStatus(req, res) {
  const { id } = req.params
  const updates = {}

  if (req.body?.status !== undefined) {
    if (!STATUSES.has(req.body.status)) {
      return res.status(400).json({ message: 'Status must be active or inactive.' })
    }
    updates.status = req.body.status
  }
  if (req.body?.isPublished !== undefined) {
    updates.isPublished = Boolean(req.body.isPublished)
  }

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid slide ID.' })
    }
    const existing = await HeroSlide.findById(id)
    if (!existing) return res.status(404).json({ message: 'Hero slide not found.' })
    if (updates.status === undefined && updates.isPublished === undefined) {
      existing.status = existing.status === 'active' ? 'inactive' : 'active'
    } else {
      Object.assign(existing, updates)
    }
    await existing.save()
    return res.json(normalizeSlide(existing.toObject()))
  }

  const slides = readFallbackHeroSlides()
  const idx = slides.findIndex((s) => s._id === id)
  if (idx === -1) return res.status(404).json({ message: 'Hero slide not found.' })

  const nextStatus =
    updates.status !== undefined
      ? updates.status
      : updates.isPublished === undefined
        ? slides[idx].status === 'active'
          ? 'inactive'
          : 'active'
        : slides[idx].status

  slides[idx] = {
    ...slides[idx],
    ...updates,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  }
  writeFallbackHeroSlides(slides)
  res.json(normalizeSlide(slides[idx]))
}

// Admin: reorder slides via orderedIds array
export async function reorderHeroSlides(req, res) {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : []
  if (orderedIds.length === 0) {
    return res.status(400).json({ message: 'orderedIds array is required.' })
  }

  if (isDBConnected()) {
    const bulkOps = orderedIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { displayOrder: index } },
        },
      }))

    if (bulkOps.length) {
      await HeroSlide.bulkWrite(bulkOps)
    }
    const updated = await HeroSlide.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean()
    return res.json(updated.map(normalizeSlide))
  }

  const slides = readFallbackHeroSlides()
  const map = new Map(slides.map((s) => [String(s._id), s]))
  const reordered = []

  orderedIds.forEach((id) => {
    const item = map.get(id)
    if (item) {
      reordered.push({ ...item, displayOrder: reordered.length, updatedAt: new Date().toISOString() })
      map.delete(id)
    }
  })

  for (const leftover of map.values()) {
    reordered.push({ ...leftover, displayOrder: reordered.length })
  }

  writeFallbackHeroSlides(reordered)
  res.json(reordered.map(normalizeSlide))
}

// Admin: upload hero image (Cloudinary in production, local /uploads in dev)
export async function uploadHeroSlideImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Please select a JPG, JPEG, PNG, or WEBP image file.' })
  }
  const uploaded = await storeUploadedImage(req.file, 'raha-desi/hero-slider')
  res.status(201).json(uploaded)
}
