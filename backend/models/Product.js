import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    hindiName: { type: String, trim: true, default: '', maxlength: 120 },
    category: { type: String, trim: true, default: 'Desi Gud', maxlength: 60 },
    weight: { type: String, required: true, trim: true, maxlength: 40 },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, min: 0, default: null },
    image: { type: String, required: true, trim: true },
    description: { type: String, default: '', maxlength: 1000 },
    highlights: {
      type: [String],
      default: ['100% natural, no added chemicals', 'Traditionally prepared', 'Hygienically packed'],
    },
    stockCount: { type: Number, min: 0, default: 50 },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, min: 0, default: 0 },
    ratingDistribution: {
      1: { type: Number, min: 0, default: 0 },
      2: { type: Number, min: 0, default: 0 },
      3: { type: Number, min: 0, default: 0 },
      4: { type: Number, min: 0, default: 0 },
      5: { type: Number, min: 0, default: 0 },
    },
  },
  { timestamps: true },
)

export default mongoose.model('Product', productSchema)
