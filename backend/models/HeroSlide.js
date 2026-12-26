import mongoose from 'mongoose'

const buttonSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    text: { type: String, trim: true, default: '', maxlength: 60 },
    link: { type: String, trim: true, default: '/products', maxlength: 300 },
    style: { type: String, enum: ['primary', 'outline'], default: 'primary' },
  },
  { _id: false },
)

const heroSlideSchema = new mongoose.Schema(
  {
    internalName: { type: String, required: true, trim: true, maxlength: 120 },
    heading: { type: String, required: true, trim: true, maxlength: 160 },
    subheading: { type: String, trim: true, default: '', maxlength: 160 },
    description: { type: String, trim: true, default: '', maxlength: 500 },
    badgeText: { type: String, trim: true, default: '', maxlength: 80 },
    desktopImage: { type: String, required: true, trim: true, maxlength: 500 },
    mobileImage: { type: String, trim: true, default: '', maxlength: 500 },
    buttons: {
      type: [buttonSchema],
      default: [
        { enabled: true, text: 'Shop Now', link: '/products', style: 'primary' },
        { enabled: true, text: 'Explore Products', link: '#collection', style: 'outline' },
      ],
    },
    textAlignment: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
    textColor: { type: String, trim: true, default: '#FFFDF7', maxlength: 20 },
    headingSize: { type: String, enum: ['sm', 'md', 'lg', 'xl'], default: 'lg' },
    descriptionSize: { type: String, enum: ['sm', 'md', 'lg'], default: 'md' },
    textPosition: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
    imagePosition: { type: String, enum: ['left', 'right', 'background'], default: 'background' },
    desktopLayout: {
      type: String,
      enum: ['split-left-text', 'split-right-text', 'overlay-banner'],
      default: 'overlay-banner',
    },
    mobileLayout: {
      type: String,
      enum: ['overlay', 'stacked-top-image', 'stacked-top-text'],
      default: 'overlay',
    },
    overlayOpacity: { type: Number, min: 0, max: 90, default: 65 },
    backgroundColor: { type: String, trim: true, default: '#043D2C', maxlength: 20 },
    transitionType: { type: String, enum: ['fade', 'slide'], default: 'fade' },
    autoplay: { type: Boolean, default: true },
    autoplayDuration: { type: Number, min: 3, max: 10, default: 5 },
    pauseOnHover: { type: Boolean, default: true },
    showArrows: { type: Boolean, default: true },
    showDots: { type: Boolean, default: true },
    animationSpeed: { type: String, enum: ['slow', 'normal', 'fast'], default: 'normal' },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
)

heroSlideSchema.index({ displayOrder: 1, createdAt: 1 })

export default mongoose.model('HeroSlide', heroSlideSchema)
