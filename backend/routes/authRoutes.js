import { Router } from 'express'
import {
  getAuthConfig,
  getCurrentUser,
  googleLoginUser,
  loginUser,
  registerUser,
  updateCurrentUserProfile,
} from '../controllers/authController.js'
import { requireUser } from '../middleware/auth.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

router.get('/config', getAuthConfig)
router.post('/register', rateLimit({ windowMs: 60_000, max: 20 }), registerUser)
router.post('/login', rateLimit({ windowMs: 60_000, max: 25 }), loginUser)
router.post('/google', rateLimit({ windowMs: 60_000, max: 25 }), googleLoginUser)

router.get('/me', requireUser, getCurrentUser)
router.put('/profile', requireUser, updateCurrentUserProfile)

export default router
