import { Router } from 'express'
import {
  deleteSubscriber,
  getAdminMe,
  getDashboardStats,
  getSubscribers,
  loginAdmin,
} from '../controllers/adminController.js'
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  toggleProductField,
  updateProduct,
} from '../controllers/productController.js'
import { requireAdmin } from '../middleware/auth.js'
import { uploadProductImage } from '../middleware/upload.js'
import { rateLimit } from '../middleware/rateLimit.js'

const router = Router()

router.post('/login', rateLimit({ windowMs: 60_000, max: 20 }), loginAdmin)

router.use(requireAdmin)

router.get('/me', getAdminMe)
router.get('/stats', getDashboardStats)

router.get('/products', getAdminProducts)
router.post('/products', createProduct)
router.put('/products/:id', updateProduct)
router.patch('/products/:id/toggle', toggleProductField)
router.delete('/products/:id', deleteProduct)

router.post('/upload', uploadProductImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please select an image file.' })
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  })
})

router.get('/subscribers', getSubscribers)
router.delete('/subscribers/:id', deleteSubscriber)

export default router
