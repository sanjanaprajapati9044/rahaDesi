import { Router } from 'express'
import {
  createReview,
  deleteAdminReview,
  getAdminReviewById,
  getAdminReviews,
  getMyReviews,
  getProductReviews,
  replyAdminReview,
  updateAdminReviewStatus,
  updateMyReview,
  uploadReviewImage,
} from '../controllers/reviewController.js'
import { requireAdmin, requireUser } from '../middleware/auth.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { uploadProductImage } from '../middleware/upload.js'

const router = Router()

// Public routes
router.get('/product/:productId', getProductReviews)

// Customer authenticated routes
router.post('/upload', requireUser, rateLimit({ windowMs: 60_000, max: 30 }), uploadProductImage.single('image'), uploadReviewImage)
router.get('/my-reviews', requireUser, getMyReviews)
router.post('/', requireUser, rateLimit({ windowMs: 60_000, max: 20 }), createReview)
router.put('/:id', requireUser, updateMyReview)

// Admin moderation routes
router.get('/admin', requireAdmin, getAdminReviews)
router.get('/admin/:id', requireAdmin, getAdminReviewById)
router.patch('/admin/:id/status', requireAdmin, updateAdminReviewStatus)
router.delete('/admin/:id', requireAdmin, deleteAdminReview)
router.post('/admin/:id/reply', requireAdmin, replyAdminReview)

export default router
