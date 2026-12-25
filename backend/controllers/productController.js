import mongoose from 'mongoose'
import Product from '../models/Product.js'
import { isDBConnected } from '../config/db.js'
import { readFallbackProducts, writeFallbackProducts } from '../utils/fallbackStore.js'

const DEFAULT_HIGHLIGHTS = [
  '100% natural, no added chemicals',
  'Traditionally prepared',
  'Hygienically packed',
]

function normalizeProduct(doc) {
  if (!doc) return null
  return {
    ...doc,
    _id: String(doc._id || doc.slug),
    id: doc.slug,
  }
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function parseHighlights(input) {
  if (Array.isArray(input)) {
    const cleaned = input.map((item) => String(item).trim()).filter(Boolean)
    return cleaned.length ? cleaned : DEFAULT_HIGHLIGHTS
  }
  if (typeof input === 'string') {
    const cleaned = input
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean)
    return cleaned.length ? cleaned : DEFAULT_HIGHLIGHTS
  }
  return DEFAULT_HIGHLIGHTS
}

function sanitizeProductPayload(body, { partial = false } = {}) {
  const errors = []
  const data = {}

  if (!partial || body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) errors.push('Product name is required.')
    else data.name = name.slice(0, 120)
  }

  if (!partial || body.weight !== undefined) {
    const weight = typeof body.weight === 'string' ? body.weight.trim() : ''
    if (!weight) errors.push('Weight / pack size is required.')
    else data.weight = weight.slice(0, 40)
  }

  if (!partial || body.price !== undefined) {
    const price = Number(body.price)
    if (!Number.isFinite(price) || price < 0) errors.push('Price must be a valid non-negative number.')
    else data.price = Math.round(price * 100) / 100
  }

  if (!partial || body.image !== undefined) {
    const image = typeof body.image === 'string' ? body.image.trim() : ''
    if (!image) errors.push('Product image URL or upload is required.')
    else data.image = image
  }

  if (body.hindiName !== undefined) {
    data.hindiName = typeof body.hindiName === 'string' ? body.hindiName.trim().slice(0, 120) : ''
  } else if (!partial) {
    data.hindiName = ''
  }

  if (body.category !== undefined) {
    const cat = typeof body.category === 'string' ? body.category.trim().slice(0, 60) : ''
    data.category = cat || 'Desi Gud'
  } else if (!partial) {
    data.category = 'Desi Gud'
  }

  if (body.mrp !== undefined) {
    if (body.mrp === '' || body.mrp === null) {
      data.mrp = null
    } else {
      const mrp = Number(body.mrp)
      if (!Number.isFinite(mrp) || mrp < 0) errors.push('MRP must be a valid non-negative number.')
      else data.mrp = Math.round(mrp * 100) / 100
    }
  }

  if (body.stockCount !== undefined) {
    const stockCount = Number(body.stockCount)
    if (!Number.isFinite(stockCount) || stockCount < 0) errors.push('Stock count must be 0 or more.')
    else data.stockCount = Math.floor(stockCount)
  } else if (!partial) {
    data.stockCount = 50
  }

  if (body.description !== undefined) {
    data.description = typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : ''
  } else if (!partial) {
    data.description = ''
  }

  if (body.highlights !== undefined) {
    data.highlights = parseHighlights(body.highlights)
  } else if (!partial) {
    data.highlights = DEFAULT_HIGHLIGHTS
  }

  if (body.inStock !== undefined) data.inStock = Boolean(body.inStock)
  else if (!partial) data.inStock = true

  if (body.featured !== undefined) data.featured = Boolean(body.featured)
  else if (!partial) data.featured = false

  if (body.slug !== undefined && String(body.slug).trim()) {
    const generated = slugify(body.slug)
    if (!generated) errors.push('Slug must contain letters or numbers.')
    else data.slug = generated
  } else if (!partial && data.name) {
    data.slug = slugify(data.name) || `product-${Date.now()}`
  }

  return { errors, data }
}

async function resolveUniqueSlugDB(baseSlug, excludeId = null) {
  let candidate = baseSlug || `product-${Date.now()}`
  let counter = 1
  while (true) {
    const query = excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate }
    const exists = await Product.exists(query)
    if (!exists) return candidate
    counter += 1
    candidate = `${baseSlug}-${counter}`
  }
}

function buildLookupFilter(idOrSlug) {
  return mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug }
}

export async function getProducts(req, res) {
  const includeAll = req.query.all === 'true'

  if (!isDBConnected()) {
    const all = readFallbackProducts()
    const filtered = includeAll ? all : all.filter((item) => item.inStock !== false)
    return res.json(filtered.map(normalizeProduct))
  }

  const query = includeAll ? {} : { inStock: true }
  const products = await Product.find(query).sort({ createdAt: 1 }).lean()
  res.json(products.map(normalizeProduct))
}

export async function getProductBySlug(req, res) {
  const { slug } = req.params
  if (typeof slug !== 'string' || slug.length > 100) {
    return res.status(400).json({ message: 'Invalid product identifier' })
  }

  const product = isDBConnected()
    ? await Product.findOne({ slug }).lean()
    : readFallbackProducts().find((item) => item.slug === slug)

  if (!product) return res.status(404).json({ message: 'Product not found' })
  res.json(normalizeProduct(product))
}

export async function getAdminProducts(req, res) {
  const search = String(req.query.search || '').trim().toLowerCase()
  const status = String(req.query.status || 'all')

  let products
  if (isDBConnected()) {
    products = await Product.find({}).sort({ createdAt: -1 }).lean()
  } else {
    products = [...readFallbackProducts()].reverse()
  }

  const filtered = products.filter((item) => {
    if (status === 'inStock' && item.inStock === false) return false
    if (status === 'outOfStock' && item.inStock !== false) return false
    if (status === 'featured' && !item.featured) return false
    if (!search) return true
    return `${item.name} ${item.hindiName || ''} ${item.slug} ${item.category || ''}`
      .toLowerCase()
      .includes(search)
  })

  res.json(filtered.map(normalizeProduct))
}

export async function createProduct(req, res) {
  const { errors, data } = sanitizeProductPayload(req.body, { partial: false })
  if (errors.length) return res.status(400).json({ message: errors[0], errors })

  if (isDBConnected()) {
    if (!req.body.slug) {
      data.slug = await resolveUniqueSlugDB(data.slug)
    }
    const created = await Product.create(data)
    return res.status(201).json(normalizeProduct(created.toObject()))
  }

  const products = readFallbackProducts()
  if (req.body.slug && products.some((p) => p.slug === data.slug)) {
    return res.status(409).json({ message: 'A product with this slug already exists.' })
  }
  if (!req.body.slug) {
    let candidate = data.slug
    let count = 1
    while (products.some((p) => p.slug === candidate)) {
      count += 1
      candidate = `${data.slug}-${count}`
    }
    data.slug = candidate
  }

  const now = new Date().toISOString()
  const created = { _id: data.slug, ...data, createdAt: now, updatedAt: now }
  products.push(created)
  writeFallbackProducts(products)
  res.status(201).json(normalizeProduct(created))
}

export async function updateProduct(req, res) {
  const { id } = req.params
  const { errors, data } = sanitizeProductPayload(req.body, { partial: true })
  if (errors.length) return res.status(400).json({ message: errors[0], errors })

  if (isDBConnected()) {
    const existing = await Product.findOne(buildLookupFilter(id))
    if (!existing) return res.status(404).json({ message: 'Product not found.' })

    Object.assign(existing, data)
    await existing.save()
    return res.json(normalizeProduct(existing.toObject()))
  }

  const products = readFallbackProducts()
  const index = products.findIndex((p) => p._id === id || p.slug === id)
  if (index === -1) return res.status(404).json({ message: 'Product not found.' })

  if (data.slug && products.some((p, i) => i !== index && p.slug === data.slug)) {
    return res.status(409).json({ message: 'A product with this slug already exists.' })
  }

  const updated = {
    ...products[index],
    ...data,
    updatedAt: new Date().toISOString(),
  }
  products[index] = updated
  writeFallbackProducts(products)
  res.json(normalizeProduct(updated))
}

export async function toggleProductField(req, res) {
  const { id } = req.params
  const field = req.body?.field
  if (field !== 'inStock' && field !== 'featured') {
    return res.status(400).json({ message: 'Field must be "inStock" or "featured".' })
  }

  if (isDBConnected()) {
    const existing = await Product.findOne(buildLookupFilter(id))
    if (!existing) return res.status(404).json({ message: 'Product not found.' })
    existing[field] = !existing[field]
    await existing.save()
    return res.json(normalizeProduct(existing.toObject()))
  }

  const products = readFallbackProducts()
  const index = products.findIndex((p) => p._id === id || p.slug === id)
  if (index === -1) return res.status(404).json({ message: 'Product not found.' })

  products[index] = {
    ...products[index],
    [field]: !products[index][field],
    updatedAt: new Date().toISOString(),
  }
  writeFallbackProducts(products)
  res.json(normalizeProduct(products[index]))
}

export async function deleteProduct(req, res) {
  const { id } = req.params

  if (isDBConnected()) {
    const deleted = await Product.findOneAndDelete(buildLookupFilter(id)).lean()
    if (!deleted) return res.status(404).json({ message: 'Product not found.' })
    return res.json({ message: 'Product deleted.', id: deleted.slug })
  }

  const products = readFallbackProducts()
  const index = products.findIndex((p) => p._id === id || p.slug === id)
  if (index === -1) return res.status(404).json({ message: 'Product not found.' })

  const [deleted] = products.splice(index, 1)
  writeFallbackProducts(products)
  res.json({ message: 'Product deleted.', id: deleted.slug })
}
