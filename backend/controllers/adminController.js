import Product from '../models/Product.js'
import Subscriber from '../models/Subscriber.js'
import { isDBConnected } from '../config/db.js'
import { getAdminCredentials, signAdminToken } from '../middleware/auth.js'
import { readFallbackProducts } from '../utils/fallbackStore.js'

export async function loginAdmin(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  const creds = getAdminCredentials()
  if (email !== creds.email || password !== creds.password) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  const token = signAdminToken({ email: creds.email, name: creds.name, role: 'admin' })
  res.json({
    token,
    admin: { email: creds.email, name: creds.name },
  })
}

export async function getAdminMe(req, res) {
  res.json({
    admin: { email: req.admin.email, name: req.admin.name },
  })
}

export async function getDashboardStats(_req, res) {
  const dbConnected = isDBConnected()

  if (!dbConnected) {
    const products = readFallbackProducts()
    return res.json({
      totalProducts: products.length,
      inStockCount: products.filter((p) => p.inStock !== false).length,
      outOfStockCount: products.filter((p) => p.inStock === false).length,
      featuredCount: products.filter((p) => p.featured).length,
      subscriberCount: 0,
      database: 'offline',
    })
  }

  const [totalProducts, inStockCount, outOfStockCount, featuredCount, subscriberCount] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ inStock: true }),
    Product.countDocuments({ inStock: false }),
    Product.countDocuments({ featured: true }),
    Subscriber.countDocuments(),
  ])

  res.json({
    totalProducts,
    inStockCount,
    outOfStockCount,
    featuredCount,
    subscriberCount,
    database: 'connected',
  })
}

export async function getSubscribers(_req, res) {
  if (!isDBConnected()) return res.json([])
  const subscribers = await Subscriber.find({}).sort({ createdAt: -1 }).lean()
  res.json(subscribers)
}

export async function deleteSubscriber(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ message: 'Database is offline.' })
  }
  const deleted = await Subscriber.findByIdAndDelete(req.params.id).lean()
  if (!deleted) return res.status(404).json({ message: 'Subscriber not found.' })
  res.json({ message: 'Subscriber removed.' })
}
