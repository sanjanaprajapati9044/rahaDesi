import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import User from '../models/User.js'
import { isDBConnected } from '../config/db.js'
import { readFallbackProducts } from '../utils/fallbackStore.js'
import { readFallbackReviews, writeFallbackReviews } from '../utils/reviewFallbackStore.js'
import { emptyDistribution, getStoreReviewStats, recalculateProductRating } from '../utils/reviewMetrics.js'
import { readFallbackUsers } from '../utils/userFallbackStore.js'
import { storeUploadedImage } from '../utils/imageStorage.js'

const VALID_STATUSES = new Set(['pending', 'approved', 'rejected'])

function sanitizeImageUrl(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim().slice(0, 500)
  if (!trimmed) return ''
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed
  }
  return ''
}

function sanitizeImageList(input) {
  if (!Array.isArray(input)) return []
  return input
    .map(sanitizeImageUrl)
    .filter(Boolean)
    .slice(0, 5)
}

function parseReviewPayload(body = {}) {
  const errors = []

  const rating = Number(body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('Rating is required (1 to 5 stars).')
  }

  const comment = typeof body.comment === 'string' ? body.comment.trim() : ''
  if (!comment) {
    errors.push('Review text is required.')
  } else if (comment.length > 2000) {
    errors.push('Review text must be 2000 characters or fewer.')
  }

  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : ''
  const images = sanitizeImageList(body.images)

  return {
    errors,
    data: { rating, title, comment, images },
  }
}

async function resolveProduct(productIdOrSlug) {
  const raw = String(productIdOrSlug || '').trim()
  if (!raw) return null

  if (isDBConnected()) {
    if (mongoose.Types.ObjectId.isValid(raw)) {
      const byId = await Product.findById(raw).lean()
      if (byId) return byId
    }
    return Product.findOne({ slug: raw.toLowerCase() }).lean()
  }

  const fallbackProducts = readFallbackProducts()
  return (
    fallbackProducts.find((p) => String(p._id) === raw || p.slug === raw.toLowerCase()) || null
  )
}

function formatPublicReview(doc, userDoc) {
  const u = userDoc || (doc.userId && typeof doc.userId === 'object' ? doc.userId : null)
  return {
    _id: String(doc._id),
    productId: String(doc.productId?._id || doc.productId),
    rating: Number(doc.rating),
    title: doc.title || '',
    comment: doc.comment,
    images: Array.isArray(doc.images) ? doc.images : [],
    status: doc.status,
    isVerifiedPurchase: Boolean(doc.isVerifiedPurchase),
    adminReply: doc.adminReply?.text
      ? {
          text: doc.adminReply.text,
          repliedAt: doc.adminReply.repliedAt || null,
          repliedBy: doc.adminReply.repliedBy || 'RAHA DESI Team',
        }
      : null,
    customer: {
      fullName: u?.fullName || 'Verified Customer',
      avatar: u?.avatar || '',
    },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

function formatAdminReview(doc, { userMap = null, productMap = null } = {}) {
  const u =
    (doc.userId && typeof doc.userId === 'object' && doc.userId.fullName ? doc.userId : null) ||
    userMap?.get(String(doc.userId)) ||
    null
  const p =
    (doc.productId && typeof doc.productId === 'object' && doc.productId.name ? doc.productId : null) ||
    productMap?.get(String(doc.productId)) ||
    null

  return {
    _id: String(doc._id),
    reviewCode: `REV-${String(doc._id).slice(-6).toUpperCase()}`,
    productId: String(p?._id || doc.productId),
    orderId: doc.orderId ? String(doc.orderId) : null,
    rating: Number(doc.rating),
    title: doc.title || '',
    comment: doc.comment,
    images: Array.isArray(doc.images) ? doc.images : [],
    status: doc.status,
    isVerifiedPurchase: Boolean(doc.isVerifiedPurchase),
    adminReply: doc.adminReply?.text
      ? {
          text: doc.adminReply.text,
          repliedAt: doc.adminReply.repliedAt || null,
          repliedBy: doc.adminReply.repliedBy || 'Owner Admin',
        }
      : null,
    customer: {
      _id: String(u?._id || doc.userId),
      fullName: u?.fullName || 'Customer',
      email: u?.email || '',
      avatar: u?.avatar || '',
    },
    product: p
      ? {
          _id: String(p._id),
          name: p.name,
          hindiName: p.hindiName || '',
          slug: p.slug || '',
          image: p.image || '',
          weight: p.weight || '',
        }
      : {
          _id: String(doc.productId),
          name: 'Removed Product',
          hindiName: '',
          slug: '',
          image: '',
          weight: '',
        },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

async function buildApprovedSummaryFromDocs(productId) {
  const idStr = String(productId)
  if (isDBConnected() && mongoose.Types.ObjectId.isValid(idStr)) {
    const objectId = new mongoose.Types.ObjectId(idStr)
    const rows = await Review.aggregate([
      { $match: { productId: objectId, status: 'approved' } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ])
    const distribution = emptyDistribution()
    let totalCount = 0
    let ratingSum = 0
    for (const row of rows) {
      const star = Number(row._id)
      const count = Number(row.count) || 0
      if (star >= 1 && star <= 5) {
        distribution[star] = count
        totalCount += count
        ratingSum += star * count
      }
    }
    const averageRating = totalCount > 0 ? Math.round((ratingSum / totalCount) * 10) / 10 : 0
    return { averageRating, reviewCount: totalCount, distribution }
  }

  return recalculateProductRating(idStr)
}

// PUBLIC: GET /api/reviews/product/:productId
export async function getProductReviews(req, res) {
  const product = await resolveProduct(req.params.productId)
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  const productId = String(product._id)
  const sortKey = String(req.query.sort || 'recent')
  const ratingFilter = Number(req.query.rating)
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6))
  const skip = (page - 1) * limit

  if (isDBConnected()) {
    const filter = { productId: product._id, status: 'approved' }
    if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) {
      filter.rating = ratingFilter
    }

    const sortStage =
      sortKey === 'highest'
        ? { rating: -1, createdAt: -1 }
        : sortKey === 'lowest'
          ? { rating: 1, createdAt: -1 }
          : { createdAt: -1 }

    const [summary, totalFiltered, docs] = await Promise.all([
      buildApprovedSummaryFromDocs(productId),
      Review.countDocuments(filter),
      Review.find(filter)
        .sort(sortStage)
        .skip(skip)
        .limit(limit)
        .populate('userId', 'fullName avatar')
        .lean(),
    ])

    return res.json({
      productId,
      summary,
      reviews: docs.map((doc) => formatPublicReview(doc)),
      pagination: {
        page,
        limit,
        total: totalFiltered,
        hasMore: skip + docs.length < totalFiltered,
      },
    })
  }

  const users = new Map(readFallbackUsers().map((u) => [String(u._id), u]))
  const approvedForProduct = readFallbackReviews().filter(
    (r) => String(r.productId) === productId && r.status === 'approved',
  )
  const summary = await buildApprovedSummaryFromDocs(productId)

  let filtered = approvedForProduct
  if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) {
    filtered = filtered.filter((r) => Number(r.rating) === ratingFilter)
  }

  filtered = [...filtered].sort((a, b) => {
    if (sortKey === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating
    } else if (sortKey === 'lowest') {
      if (a.rating !== b.rating) return a.rating - b.rating
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const sliced = filtered.slice(skip, skip + limit)
  return res.json({
    productId,
    summary,
    reviews: sliced.map((doc) => formatPublicReview(doc, users.get(String(doc.userId)))),
    pagination: {
      page,
      limit,
      total: filtered.length,
      hasMore: skip + sliced.length < filtered.length,
    },
  })
}

// CUSTOMER: POST /api/reviews/upload
export async function uploadReviewImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Invalid image format or file size.' })
  }
  const uploaded = await storeUploadedImage(req.file, { folder: 'raha-desi/reviews' })
  res.status(201).json(uploaded)
}

// CUSTOMER: POST /api/reviews
export async function createReview(req, res) {
  const userId = String(req.user?.userId || '')
  if (!userId) return res.status(401).json({ message: 'Please log in to submit a review.' })

  const product = await resolveProduct(req.body?.productId)
  if (!product) {
    return res.status(404).json({ message: 'Selected product was not found.' })
  }

  const { errors, data } = parseReviewPayload(req.body)
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors })
  }

  const requestedOrderId =
    typeof req.body?.orderId === 'string' && mongoose.Types.ObjectId.isValid(req.body.orderId)
      ? req.body.orderId
      : null

  if (isDBConnected()) {
    const userExists = await User.findById(userId).select('fullName avatar').lean()
    if (!userExists) {
      return res.status(401).json({ message: 'Please log in to submit a review.' })
    }

    // Strictly verify completed/delivered purchase on server
    const orderQuery = {
      userId: new mongoose.Types.ObjectId(userId),
      'items.productId': product._id,
      status: { $in: ['delivered', 'completed'] },
    }
    if (requestedOrderId) {
      orderQuery._id = new mongoose.Types.ObjectId(requestedOrderId)
    }

    const verifiedOrder = await Order.findOne(orderQuery).sort({ createdAt: -1 }).lean()
    const isVerifiedPurchase = Boolean(verifiedOrder)
    const linkedOrderId = verifiedOrder ? verifiedOrder._id : null

    const dupQuery = linkedOrderId
      ? { userId, productId: product._id, orderId: linkedOrderId }
      : { userId, productId: product._id, orderId: null }

    const existing = await Review.findOne(dupQuery).lean()
    if (existing) {
      return res.status(409).json({
        message: 'You have already submitted a review for this product. Please edit your existing review instead.',
        existingReview: formatPublicReview(existing, userExists),
      })
    }

    const created = await Review.create({
      userId,
      productId: product._id,
      orderId: linkedOrderId,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      images: data.images,
      status: 'pending',
      isVerifiedPurchase,
    })

    return res.status(201).json({
      message: 'Thank you! Your review has been submitted and is awaiting approval.',
      review: formatPublicReview(created.toObject(), userExists),
    })
  }

  // Fallback offline mode
  const reviews = readFallbackReviews()
  const productIdStr = String(product._id)
  const existing = reviews.find((r) => String(r.userId) === userId && String(r.productId) === productIdStr)
  if (existing) {
    return res.status(409).json({
      message: 'You have already submitted a review for this product. Please edit your existing review instead.',
      existingReview: formatPublicReview(existing),
    })
  }

  const now = new Date().toISOString()
  const users = readFallbackUsers()
  const userObj = users.find((u) => String(u._id) === userId) || { fullName: 'Customer', avatar: '' }
  const created = {
    _id: `rev-${Date.now()}`,
    userId,
    productId: productIdStr,
    orderId: null,
    rating: data.rating,
    title: data.title,
    comment: data.comment,
    images: data.images,
    status: 'pending',
    isVerifiedPurchase: false,
    adminReply: { text: '', repliedAt: null, repliedBy: '' },
    createdAt: now,
    updatedAt: now,
  }
  reviews.unshift(created)
  writeFallbackReviews(reviews)

  return res.status(201).json({
    message: 'Thank you! Your review has been submitted and is awaiting approval.',
    review: formatPublicReview(created, userObj),
  })
}

// CUSTOMER: GET /api/reviews/my-reviews
export async function getMyReviews(req, res) {
  const userId = String(req.user?.userId || '')
  if (!userId) return res.status(401).json({ message: 'Please log in to view your reviews.' })

  let resolvedProductId = null
  if (req.query.productId) {
    const prod = await resolveProduct(req.query.productId)
    if (prod) resolvedProductId = String(prod._id)
  }

  if (isDBConnected()) {
    const query = { userId }
    if (resolvedProductId) query.productId = resolvedProductId
    const docs = await Review.find(query)
      .sort({ updatedAt: -1, createdAt: -1 })
      .populate('productId', 'name hindiName slug image weight')
      .lean()

    return res.json(
      docs.map((doc) => ({
        _id: String(doc._id),
        productId: String(doc.productId?._id || doc.productId),
        rating: Number(doc.rating),
        title: doc.title || '',
        comment: doc.comment,
        images: Array.isArray(doc.images) ? doc.images : [],
        status: doc.status,
        isVerifiedPurchase: Boolean(doc.isVerifiedPurchase),
        adminReply: doc.adminReply?.text ? doc.adminReply : null,
        product: doc.productId && typeof doc.productId === 'object'
          ? {
              _id: String(doc.productId._id),
              name: doc.productId.name,
              slug: doc.productId.slug,
              image: doc.productId.image,
              weight: doc.productId.weight,
            }
          : null,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      })),
    )
  }

  const productMap = new Map(readFallbackProducts().map((p) => [String(p._id), p]))
  const list = readFallbackReviews()
    .filter((r) => String(r.userId) === userId && (!resolvedProductId || String(r.productId) === resolvedProductId))
    .map((doc) => {
      const p = productMap.get(String(doc.productId))
      return {
        ...doc,
        _id: String(doc._id),
        product: p
          ? { _id: String(p._id), name: p.name, slug: p.slug, image: p.image, weight: p.weight }
          : null,
      }
    })
  return res.json(list)
}

// CUSTOMER: PUT /api/reviews/:id
export async function updateMyReview(req, res) {
  const userId = String(req.user?.userId || '')
  const { id } = req.params
  const { errors, data } = parseReviewPayload(req.body)
  if (errors.length) return res.status(400).json({ message: errors[0], errors })

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid review ID.' })
    }
    const existing = await Review.findById(id)
    if (!existing) return res.status(404).json({ message: 'Review not found.' })
    if (String(existing.userId) !== userId) {
      return res.status(403).json({ message: 'You can only edit your own reviews.' })
    }

    existing.rating = data.rating
    existing.title = data.title
    existing.comment = data.comment
    existing.images = data.images
    existing.status = 'pending'
    await existing.save()

    await recalculateProductRating(existing.productId)

    return res.json({
      message: 'Thank you! Your updated review has been submitted and is awaiting approval.',
      review: {
        _id: String(existing._id),
        productId: String(existing.productId),
        rating: existing.rating,
        title: existing.title,
        comment: existing.comment,
        images: existing.images,
        status: existing.status,
        isVerifiedPurchase: existing.isVerifiedPurchase,
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt,
      },
    })
  }

  const reviews = readFallbackReviews()
  const idx = reviews.findIndex((r) => String(r._id) === id)
  if (idx === -1) return res.status(404).json({ message: 'Review not found.' })
  if (String(reviews[idx].userId) !== userId) {
    return res.status(403).json({ message: 'You can only edit your own reviews.' })
  }

  reviews[idx] = {
    ...reviews[idx],
    rating: data.rating,
    title: data.title,
    comment: data.comment,
    images: data.images,
    status: 'pending',
    updatedAt: new Date().toISOString(),
  }
  writeFallbackReviews(reviews)
  await recalculateProductRating(reviews[idx].productId)

  return res.json({
    message: 'Thank you! Your updated review has been submitted and is awaiting approval.',
    review: reviews[idx],
  })
}

// ADMIN: GET /api/reviews/admin
export async function getAdminReviews(req, res) {
  const search = String(req.query.search || '').trim().toLowerCase()
  const productIdParam = String(req.query.productId || '').trim()
  const ratingFilter = Number(req.query.rating)
  const statusFilter = String(req.query.status || '').trim().toLowerCase()
  const dateFrom = req.query.dateFrom ? new Date(req.query.dateFrom) : null
  const dateTo = req.query.dateTo ? new Date(req.query.dateTo) : null
  if (dateTo && !Number.isNaN(dateTo.getTime())) {
    dateTo.setHours(23, 59, 59, 999)
  }

  if (isDBConnected()) {
    const query = {}
    if (productIdParam && mongoose.Types.ObjectId.isValid(productIdParam)) {
      query.productId = new mongoose.Types.ObjectId(productIdParam)
    }
    if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) {
      query.rating = ratingFilter
    }
    if (VALID_STATUSES.has(statusFilter)) {
      query.status = statusFilter
    }
    if (dateFrom && !Number.isNaN(dateFrom.getTime())) {
      query.createdAt = { ...(query.createdAt || {}), $gte: dateFrom }
    }
    if (dateTo && !Number.isNaN(dateTo.getTime())) {
      query.createdAt = { ...(query.createdAt || {}), $lte: dateTo }
    }

    const [stats, docs, productDocs] = await Promise.all([
      getStoreReviewStats(),
      Review.find(query)
        .sort({ createdAt: -1 })
        .populate('userId', 'fullName email avatar')
        .populate('productId', 'name hindiName slug image weight')
        .lean(),
      Product.find({}).select('name hindiName slug').sort({ name: 1 }).lean(),
    ])

    let formatted = docs.map((doc) => formatAdminReview(doc))
    if (search) {
      formatted = formatted.filter(
        (r) =>
          r.customer.fullName.toLowerCase().includes(search) ||
          r.customer.email.toLowerCase().includes(search) ||
          r.product.name.toLowerCase().includes(search) ||
          r.comment.toLowerCase().includes(search) ||
          r.title.toLowerCase().includes(search) ||
          r.reviewCode.toLowerCase().includes(search),
      )
    }

    return res.json({
      stats,
      products: productDocs.map((p) => ({
        _id: String(p._id),
        name: p.name,
        slug: p.slug,
      })),
      reviews: formatted,
    })
  }

  const userMap = new Map(readFallbackUsers().map((u) => [String(u._id), u]))
  const fallbackProducts = readFallbackProducts()
  const productMap = new Map(fallbackProducts.map((p) => [String(p._id), p]))
  const stats = await getStoreReviewStats()

  let formatted = readFallbackReviews().map((doc) => formatAdminReview(doc, { userMap, productMap }))
  if (productIdParam) {
    formatted = formatted.filter((r) => r.productId === productIdParam)
  }
  if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) {
    formatted = formatted.filter((r) => r.rating === ratingFilter)
  }
  if (VALID_STATUSES.has(statusFilter)) {
    formatted = formatted.filter((r) => r.status === statusFilter)
  }
  if (dateFrom && !Number.isNaN(dateFrom.getTime())) {
    formatted = formatted.filter((r) => new Date(r.createdAt) >= dateFrom)
  }
  if (dateTo && !Number.isNaN(dateTo.getTime())) {
    formatted = formatted.filter((r) => new Date(r.createdAt) <= dateTo)
  }
  if (search) {
    formatted = formatted.filter(
      (r) =>
        r.customer.fullName.toLowerCase().includes(search) ||
        r.customer.email.toLowerCase().includes(search) ||
        r.product.name.toLowerCase().includes(search) ||
        r.comment.toLowerCase().includes(search) ||
        r.title.toLowerCase().includes(search) ||
        r.reviewCode.toLowerCase().includes(search),
    )
  }

  return res.json({
    stats,
    products: fallbackProducts.map((p) => ({ _id: String(p._id), name: p.name, slug: p.slug })),
    reviews: formatted,
  })
}

// ADMIN: GET /api/reviews/admin/:id
export async function getAdminReviewById(req, res) {
  const { id } = req.params
  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid review ID.' })
    }
    const found = await Review.findById(id)
      .populate('userId', 'fullName email avatar')
      .populate('productId', 'name hindiName slug image weight')
      .lean()
    if (!found) return res.status(404).json({ message: 'Review not found.' })
    return res.json(formatAdminReview(found))
  }

  const found = readFallbackReviews().find((r) => String(r._id) === id)
  if (!found) return res.status(404).json({ message: 'Review not found.' })
  const userMap = new Map(readFallbackUsers().map((u) => [String(u._id), u]))
  const productMap = new Map(readFallbackProducts().map((p) => [String(p._id), p]))
  return res.json(formatAdminReview(found, { userMap, productMap }))
}

// ADMIN: PATCH /api/reviews/admin/:id/status
export async function updateAdminReviewStatus(req, res) {
  const { id } = req.params
  const nextStatus = String(req.body?.status || '').trim().toLowerCase()
  if (nextStatus !== 'approved' && nextStatus !== 'rejected' && nextStatus !== 'pending') {
    return res.status(400).json({ message: 'Status must be approved, rejected, or pending.' })
  }

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid review ID.' })
    }
    const updated = await Review.findByIdAndUpdate(
      id,
      { $set: { status: nextStatus } },
      { new: true },
    )
      .populate('userId', 'fullName email avatar')
      .populate('productId', 'name hindiName slug image weight')
      .lean()

    if (!updated) return res.status(404).json({ message: 'Review not found.' })

    const productSummary = await recalculateProductRating(updated.productId?._id || updated.productId)
    const stats = await getStoreReviewStats()
    return res.json({
      review: formatAdminReview(updated),
      productSummary,
      stats,
    })
  }

  const reviews = readFallbackReviews()
  const idx = reviews.findIndex((r) => String(r._id) === id)
  if (idx === -1) return res.status(404).json({ message: 'Review not found.' })
  reviews[idx] = { ...reviews[idx], status: nextStatus, updatedAt: new Date().toISOString() }
  writeFallbackReviews(reviews)

  const productSummary = await recalculateProductRating(reviews[idx].productId)
  const stats = await getStoreReviewStats()
  const userMap = new Map(readFallbackUsers().map((u) => [String(u._id), u]))
  const productMap = new Map(readFallbackProducts().map((p) => [String(p._id), p]))
  return res.json({
    review: formatAdminReview(reviews[idx], { userMap, productMap }),
    productSummary,
    stats,
  })
}

// ADMIN: DELETE /api/reviews/admin/:id
export async function deleteAdminReview(req, res) {
  const { id } = req.params

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid review ID.' })
    }
    const deleted = await Review.findByIdAndDelete(id).lean()
    if (!deleted) return res.status(404).json({ message: 'Review not found.' })

    const productSummary = await recalculateProductRating(deleted.productId)
    const stats = await getStoreReviewStats()
    return res.json({ message: 'Review deleted.', id, productSummary, stats })
  }

  const reviews = readFallbackReviews()
  const idx = reviews.findIndex((r) => String(r._id) === id)
  if (idx === -1) return res.status(404).json({ message: 'Review not found.' })
  const [removed] = reviews.splice(idx, 1)
  writeFallbackReviews(reviews)

  const productSummary = await recalculateProductRating(removed.productId)
  const stats = await getStoreReviewStats()
  return res.json({ message: 'Review deleted.', id, productSummary, stats })
}

// ADMIN: POST /api/reviews/admin/:id/reply
export async function replyAdminReview(req, res) {
  const { id } = req.params
  const replyText = typeof (req.body?.reply ?? req.body?.text) === 'string'
    ? (req.body.reply ?? req.body.text).trim().slice(0, 1000)
    : ''

  if (!replyText) {
    return res.status(400).json({ message: 'Reply text cannot be empty.' })
  }

  const adminReply = {
    text: replyText,
    repliedAt: new Date(),
    repliedBy: req.admin?.name || 'Owner Admin',
  }

  if (isDBConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid review ID.' })
    }
    const updated = await Review.findByIdAndUpdate(
      id,
      { $set: { adminReply } },
      { new: true },
    )
      .populate('userId', 'fullName email avatar')
      .populate('productId', 'name hindiName slug image weight')
      .lean()

    if (!updated) return res.status(404).json({ message: 'Review not found.' })
    return res.json({ review: formatAdminReview(updated) })
  }

  const reviews = readFallbackReviews()
  const idx = reviews.findIndex((r) => String(r._id) === id)
  if (idx === -1) return res.status(404).json({ message: 'Review not found.' })
  reviews[idx] = {
    ...reviews[idx],
    adminReply: { ...adminReply, repliedAt: adminReply.repliedAt.toISOString() },
    updatedAt: new Date().toISOString(),
  }
  writeFallbackReviews(reviews)
  const userMap = new Map(readFallbackUsers().map((u) => [String(u._id), u]))
  const productMap = new Map(readFallbackProducts().map((p) => [String(p._id), p]))
  return res.json({ review: formatAdminReview(reviews[idx], { userMap, productMap }) })
}
