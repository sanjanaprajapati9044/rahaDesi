import { Router } from 'express'
import {
  createHeroSlide,
  deleteHeroSlide,
  getAdminHeroSlides,
  getHeroSlideById,
  getPublicHeroSlides,
  reorderHeroSlides,
  updateHeroSlide,
  updateHeroSlideStatus,
  uploadHeroSlideImage,
} from '../controllers/heroSlideController.js'
import { requireAdmin } from '../middleware/auth.js'
import { uploadProductImage } from '../middleware/upload.js'

const router = Router()

// Public endpoint: active + published slides only
router.get('/', getPublicHeroSlides)

// Protected Admin endpoints (static paths MUST come before /:id)
router.get('/admin', requireAdmin, getAdminHeroSlides)
router.patch('/reorder', requireAdmin, reorderHeroSlides)
router.post('/upload', requireAdmin, uploadProductImage.single('image'), uploadHeroSlideImage)

router.get('/:id', requireAdmin, getHeroSlideById)
router.post('/', requireAdmin, createHeroSlide)
router.put('/:id', requireAdmin, updateHeroSlide)
router.delete('/:id', requireAdmin, deleteHeroSlide)
router.patch('/:id/status', requireAdmin, updateHeroSlideStatus)

export default router
