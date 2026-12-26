import mongoose from 'mongoose'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import { isDBConnected } from '../config/db.js'
import { readFallbackReviews } from './reviewFallbackStore.js'
import { readFallbackProducts, writeFallbackProducts } from './fallbackStore.js'

export function emptyDistribution() {
  return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
}

export async function recalculateProductRating(productId) {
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

    await Product.findByIdAndUpdate(objectId, {
      $set: {
        averageRating,
        reviewCount: totalCount,
        ratingDistribution: distribution,
      },
    })

    return {
      averageRating,
      reviewCount: totalCount,
      distribution,
    }
  }

  const allReviews = readFallbackReviews().filter(
    (r) => String(r.productId) === idStr && r.status === 'approved',
  )
  const distribution = emptyDistribution()
  let totalCount = 0
  let ratingSum = 0

  for (const r of allReviews) {
    const star = Number(r.rating)
    if (star >= 1 && star <= 5) {
      distribution[star] += 1
      totalCount += 1
      ratingSum += star
    }
  }

  const averageRating = totalCount > 0 ? Math.round((ratingSum / totalCount) * 10) / 10 : 0

  const products = readFallbackProducts()
  const idx = products.findIndex((p) => String(p._id) === idStr || p.slug === idStr)
  if (idx !== -1) {
    products[idx] = {
      ...products[idx],
      averageRating,
      reviewCount: totalCount,
      ratingDistribution: distribution,
    }
    writeFallbackProducts(products)
  }

  return {
    averageRating,
    reviewCount: totalCount,
    distribution,
  }
}

export async function getStoreReviewStats() {
  if (isDBConnected()) {
    const [statusRows, avgRows] = await Promise.all([
      Review.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Review.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ])

    const counts = { pending: 0, approved: 0, rejected: 0 }
    for (const row of statusRows) {
      if (row._id in counts) counts[row._id] = row.count
    }
    const totalReviews = counts.pending + counts.approved + counts.rejected
    const averageStoreRating =
      avgRows[0]?.count > 0 ? Math.round(avgRows[0].avg * 10) / 10 : 0

    return {
      totalReviews,
      pendingReviews: counts.pending,
      approvedReviews: counts.approved,
      rejectedReviews: counts.rejected,
      averageStoreRating,
    }
  }

  const all = readFallbackReviews()
  const pendingReviews = all.filter((r) => r.status === 'pending').length
  const approvedList = all.filter((r) => r.status === 'approved')
  const rejectedReviews = all.filter((r) => r.status === 'rejected').length
  const avg =
    approvedList.length > 0
      ? Math.round((approvedList.reduce((sum, r) => sum + Number(r.rating || 0), 0) / approvedList.length) * 10) / 10
      : 0

  return {
    totalReviews: all.length,
    pendingReviews,
    approvedReviews: approvedList.length,
    rejectedReviews,
    averageStoreRating: avg,
  }
}
