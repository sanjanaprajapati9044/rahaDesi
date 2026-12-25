import { Router } from 'express'
import { subscribe } from '../controllers/newsletterController.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

router.post('/', rateLimit({ windowMs: 60_000, max: 5 }), subscribe)

export default router
