import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    passwordHash: { type: String, default: '' },
    googleId: { type: String, default: '', index: true },
    avatar: { type: String, default: '' },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    altPhone: { type: String, trim: true, default: '', maxlength: 30 },
    dob: { type: String, default: '' },
    address: { type: String, trim: true, default: '', maxlength: 300 },
    landmark: { type: String, trim: true, default: '', maxlength: 150 },
    city: { type: String, trim: true, default: '', maxlength: 100 },
    state: { type: String, trim: true, default: '', maxlength: 100 },
    pincode: { type: String, trim: true, default: '', maxlength: 12 },
    deliveryNotes: { type: String, trim: true, default: '', maxlength: 250 },
    preferredPayment: { type: String, default: 'Cash on Delivery (COD)' },
    preferredLanguage: { type: String, default: 'Hinglish' },
    whatsappUpdates: { type: Boolean, default: true },
    orderNotifications: { type: Boolean, default: true },
    offerNotifications: { type: Boolean, default: true },
    newLaunchNotifications: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export default mongoose.model('User', userSchema)
