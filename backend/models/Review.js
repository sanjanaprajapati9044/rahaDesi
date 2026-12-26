import mongoose from 'mongoose'

const adminReplySchema = new mongoose.Schema(
  {
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    repliedAt: { type: Date, default: null },
    repliedBy: { type: String, trim: true, maxlength: 120, default: 'Owner Admin' },
  },
  { _id: false },
)

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '', maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 5,
        message: 'At most 5 images can be attached to a review.',
      },
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isVerifiedPurchase: { type: Boolean, default: false },
    adminReply: { type: adminReplySchema, default: () => ({ text: '', repliedAt: null, repliedBy: '' }) },
  },
  { timestamps: true },
)

reviewSchema.index({ productId: 1, status: 1, createdAt: -1 })
reviewSchema.index({ userId: 1, createdAt: -1 })
reviewSchema.index({ status: 1, createdAt: -1 })
reviewSchema.index(
  { userId: 1, productId: 1, orderId: 1 },
  { unique: true, partialFilterExpression: { orderId: { $type: 'objectId' } } },
)
reviewSchema.index(
  { userId: 1, productId: 1 },
  { unique: true, partialFilterExpression: { orderId: null } },
)

export default mongoose.model('Review', reviewSchema)
