import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Product from '../models/Product.js'
import { productData } from './productData.js'

const connected = await connectDB()
if (!connected) process.exit(1)

for (const product of productData) {
  await Product.updateOne({ slug: product.slug }, { $set: product }, { upsert: true })
}
console.log(`Seeded ${productData.length} products`)
await mongoose.disconnect()
