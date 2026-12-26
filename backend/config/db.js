import mongoose from 'mongoose'
import Product from '../models/Product.js'
import HeroSlide from '../models/HeroSlide.js'
import { productData } from '../utils/productData.js'
import { heroSlideSeedData } from '../utils/heroSlideData.js'

export async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('MONGODB_URI not set – running with local JSON fallback store; newsletter signups require MongoDB.')
    return false
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    console.log('MongoDB connected')
    const count = await Product.countDocuments()
    if (count === 0) {
      await Product.insertMany(productData)
      console.log(`Seeded ${productData.length} initial products`)
    }
    const slideCount = await HeroSlide.countDocuments()
    if (slideCount === 0) {
      await HeroSlide.insertMany(heroSlideSeedData)
      console.log(`Seeded ${heroSlideSeedData.length} initial hero slides`)
    }
    return true
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    return false
  }
}

export const isDBConnected = () => mongoose.connection.readyState === 1
