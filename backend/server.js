import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectDB } from './config/db.js'
import productRoutes from './routes/productRoutes.js'
import newsletterRoutes from './routes/newsletterRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import authRoutes from './routes/authRoutes.js'
import heroSlideRoutes from './routes/heroSlideRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { UPLOADS_DIR } from './middleware/upload.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_IMAGES_DIR = path.resolve(__dirname, 'public/images')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.use('/uploads', express.static(UPLOADS_DIR))
app.use('/images', express.static(PUBLIC_IMAGES_DIR))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: app.locals.dbConnected ? 'connected' : 'offline' })
})
app.use('/api/products', productRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/hero-slides', heroSlideRoutes)
app.use('/api/reviews', reviewRoutes)

app.use(notFound)
app.use(errorHandler)

app.locals.dbConnected = await connectDB()

app.listen(PORT, () => {
  console.log(`RAHA DESI API running on http://localhost:${PORT}`)
})
