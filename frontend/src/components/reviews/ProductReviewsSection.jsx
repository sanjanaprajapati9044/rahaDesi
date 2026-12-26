import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MessageSquareHeart,
  Pencil,
  ShieldAlert,
  Sparkles,
  Star,
  X,
  XCircle,
} from 'lucide-react'
import {
  getMyReviews,
  getProductReviews,
  submitReview,
  updateMyReview,
  uploadReviewImage,
} from '../../services/api.js'
import { useShop } from '../../context/ShopContext.jsx'
import Button from '../Button.jsx'
import StarRating from './StarRating.jsx'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const STATUS_BADGES = {
  pending: {
    label: 'Awaiting Approval',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
    icon: Clock,
  },
  approved: {
    label: 'Approved',
    className: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    className: 'border-red-300 bg-red-50 text-red-700',
    icon: XCircle,
  },
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ProductReviewsSection({ product, onSummaryChange }) {
  const { isAuthenticated, notify } = useShop()
  const productKey = product?._id || product?.id

  const [summary, setSummary] = useState({
    averageRating: product?.averageRating || 0,
    reviewCount: product?.reviewCount || 0,
    distribution: product?.ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  })
  const [reviews, setReviews] = useState([])
  const [myReviews, setMyReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const [sortBy, setSortBy] = useState('recent')
  const [ratingFilter, setRatingFilter] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)

  // Write / Edit Review Form State
  const [formOpen, setFormOpen] = useState(false)
  const [editingReviewId, setEditingReviewId] = useState(null)
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [images, setImages] = useState([])
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [lightboxImage, setLightboxImage] = useState('')

  const loadProductReviews = useCallback(
    async ({ targetPage = 1, append = false } = {}) => {
      if (!productKey) return
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError('')

      try {
        const params = { sort: sortBy, page: targetPage, limit: 6 }
        if (ratingFilter > 0) params.rating = ratingFilter
        const data = await getProductReviews(productKey, params)

        if (data?.summary) {
          setSummary(data.summary)
          onSummaryChange?.(data.summary)
        }
        const incoming = Array.isArray(data?.reviews) ? data.reviews : []
        setReviews((prev) => (append ? [...prev, ...incoming] : incoming))
        setPage(targetPage)
        setHasMore(Boolean(data?.pagination?.hasMore))
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load customer reviews right now.')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [onSummaryChange, productKey, ratingFilter, sortBy],
  )

  const loadCustomerOwnReviews = useCallback(async () => {
    if (!isAuthenticated || !productKey) {
      setMyReviews([])
      return
    }
    try {
      const list = await getMyReviews({ productId: productKey })
      setMyReviews(Array.isArray(list) ? list : [])
    } catch {
      setMyReviews([])
    }
  }, [isAuthenticated, productKey])

  useEffect(() => {
    setFormOpen(false)
    setEditingReviewId(null)
    setSubmitSuccess('')
    setFormError('')
    loadProductReviews({ targetPage: 1, append: false })
  }, [loadProductReviews])

  useEffect(() => {
    loadCustomerOwnReviews()
  }, [loadCustomerOwnReviews])

  const resetForm = () => {
    setEditingReviewId(null)
    setRating(0)
    setTitle('')
    setComment('')
    setImages([])
    setFormError('')
  }

  const openWriteForm = () => {
    setSubmitSuccess('')
    setFormError('')
    if (myReviews.length > 0) {
      const first = myReviews[0]
      setEditingReviewId(first._id)
      setRating(first.rating)
      setTitle(first.title || '')
      setComment(first.comment || '')
      setImages(Array.isArray(first.images) ? first.images : [])
    } else {
      resetForm()
    }
    setFormOpen(true)
  }

  const openEditForReview = (rev) => {
    setSubmitSuccess('')
    setFormError('')
    setEditingReviewId(rev._id)
    setRating(rev.rating)
    setTitle(rev.title || '')
    setComment(rev.comment || '')
    setImages(Array.isArray(rev.images) ? rev.images : [])
    setFormOpen(true)
  }

  const handlePhotoSelect = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    setFormError('')

    if (!isAuthenticated) {
      setFormError('Please log in to submit a review.')
      return
    }

    if (images.length + files.length > 5) {
      setFormError('You can attach up to 5 photos per review.')
      return
    }

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_SIZE) {
        setFormError('Invalid image format or file size. Use JPG, JPEG, PNG or WEBP up to 5 MB.')
        return
      }
    }

    try {
      setUploadingPhoto(true)
      const uploadedUrls = []
      for (const file of files) {
        const res = await uploadReviewImage(file)
        if (res?.url) uploadedUrls.push(res.url)
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 5))
    } catch (err) {
      setFormError(err.response?.data?.message || 'Invalid image format or file size.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitSuccess('')

    if (!isAuthenticated) {
      setFormError('Please log in to submit a review.')
      return
    }
    if (!rating || rating < 1 || rating > 5) {
      setFormError('Rating is required.')
      return
    }
    if (!comment.trim()) {
      setFormError('Review text is required.')
      return
    }

    try {
      setSubmitting(true)
      const payload = {
        productId: productKey,
        rating,
        title: title.trim(),
        comment: comment.trim(),
        images,
      }

      if (editingReviewId) {
        await updateMyReview(editingReviewId, payload)
      } else {
        await submitReview(payload)
      }

      const successText = 'Thank you! Your review has been submitted and is awaiting approval.'
      setSubmitSuccess(successText)
      notify(successText)
      setFormOpen(false)
      resetForm()
      await Promise.all([loadCustomerOwnReviews(), loadProductReviews({ targetPage: 1, append: false })])
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.existingReview) {
        const existing = err.response.data.existingReview
        setEditingReviewId(existing._id)
        setFormError(err.response.data.message)
      } else {
        setFormError(err.response?.data?.message || 'Could not submit your review. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const totalCount = Number(summary.reviewCount) || 0
  const avgRating = Number(summary.averageRating) || 0

  return (
    <section
      id="reviews"
      aria-labelledby="product-reviews-heading"
      className="flex flex-col gap-6 rounded-[2rem] border border-gold/30 bg-cream/45 p-5 sm:p-8"
    >
      {/* Header + Write CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Customer Feedback</p>
          <h2 id="product-reviews-heading" className="font-serif text-2xl text-forest sm:text-3xl">
            Reviews &amp; Ratings
          </h2>
          <p className="mt-0.5 text-sm text-forest/70">
            Verified customer feedback for <span className="font-semibold text-brand">{product?.name}</span>
          </p>
        </div>

        <Button
          variant="green"
          className="gap-2"
          onClick={() => (formOpen ? setFormOpen(false) : openWriteForm())}
        >
          <MessageSquareHeart className="size-4" />
          {formOpen ? 'Close Review Form' : myReviews.length > 0 ? 'Edit Your Review' : 'Write a Review'}
        </Button>
      </div>

      {/* Submission Confirmation */}
      {submitSuccess && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
          <div>
            <p>{submitSuccess}</p>
            <p className="mt-0.5 text-xs text-emerald-700">
              Pending reviews remain private until approved by our quality team.
            </p>
          </div>
        </div>
      )}

      {/* A. Rating Summary + Distribution */}
      <div className="grid gap-6 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col items-start gap-2 border-b border-gold/15 pb-4 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-5xl font-semibold text-forest">
              {totalCount > 0 ? avgRating.toFixed(1) : '0.0'}
            </span>
            <span className="text-sm font-medium text-forest/55">out of 5</span>
          </div>
          <StarRating rating={avgRating} size="md" />
          <p className="text-sm font-medium text-forest/75">
            {totalCount === 1 ? 'Based on 1 approved review' : `Based on ${totalCount} approved reviews`}
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-8">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = Number(summary.distribution?.[star] || 0)
            const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0
            const isSelected = ratingFilter === star

            return (
              <button
                key={star}
                type="button"
                onClick={() => setRatingFilter((prev) => (prev === star ? 0 : star))}
                className={`group flex items-center gap-3 rounded-lg px-2 py-1 text-left transition ${
                  isSelected ? 'bg-gold/15 ring-1 ring-gold/50' : 'hover:bg-ivory'
                }`}
              >
                <span className="flex w-14 shrink-0 items-center gap-1 text-xs font-semibold text-forest">
                  {star} <Star className="size-3.5 fill-gold text-gold" />
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-gold transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right text-xs font-medium text-forest/70">
                  {count} ({percent}%)
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Write / Edit Review Form */}
      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl border border-gold/40 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-gold/20 pb-3">
              <div>
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {editingReviewId ? 'Edit Your Review' : `Write a Review for ${product?.name}`}
                </h3>
                <p className="text-xs text-forest/65">
                  Your honest experience helps other families choose authentic purity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="flex size-8 items-center justify-center rounded-full border border-gold/30 text-forest/70 hover:bg-ivory"
              >
                <X className="size-4" />
              </button>
            </div>

            {!isAuthenticated && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="size-4 shrink-0 text-amber-700" />
                  <span>Please log in to submit a review.</span>
                </div>
                <Link
                  to="/login"
                  className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-gold-light hover:bg-brand"
                >
                  Login to Continue
                </Link>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Select Star Rating <span className="text-red-500">*</span>
              </span>
              <StarRating rating={rating} size="lg" interactive showLabel onChange={setRating} />
            </div>

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold uppercase tracking-wider text-forest">
                Review Title <span className="font-normal text-forest/50">(Optional)</span>
              </span>
              <input
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Pure village taste and rich aroma"
                className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:border-brand focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold uppercase tracking-wider text-forest">
                Write Your Review <span className="text-red-500">*</span>
              </span>
              <textarea
                rows={4}
                maxLength={2000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on taste, texture, packaging, or how your family enjoys it..."
                className="rounded-xl border border-gold/35 bg-ivory px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:border-brand focus:outline-none"
              />
              <span className="text-right text-[11px] text-forest/50">{comment.length}/2000</span>
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                Upload Review Photos <span className="font-normal text-forest/50">(Optional · Max 5, up to 5 MB)</span>
              </span>

              <div className="flex flex-wrap items-center gap-3">
                {images.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative size-20 overflow-hidden rounded-xl border border-gold/35">
                    <img src={url} alt={`Review attachment ${idx + 1}`} className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove photo"
                      className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-forest/85 text-white hover:bg-red-600"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}

                {images.length < 5 && (
                  <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gold/45 bg-ivory/70 text-[11px] font-semibold text-brand transition hover:border-brand hover:bg-cream/60">
                    {uploadingPhoto ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <>
                        <ImagePlus className="size-5" />
                        <span>Add Photo</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      multiple
                      disabled={uploadingPhoto}
                      onChange={handlePhotoSelect}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gold/15 pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-full border border-gold/40 px-5 py-2 text-xs font-semibold text-forest hover:bg-ivory"
              >
                Cancel
              </button>
              <Button type="submit" variant="green" disabled={submitting || uploadingPhoto} className="gap-2">
                {submitting && <Loader2 className="size-4 animate-spin" />}
                {editingReviewId ? 'Update Review' : 'Submit Review'}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Customer's Own Reviews Status Section (visible only to authenticated author) */}
      {isAuthenticated && myReviews.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gold/30 bg-ivory p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest">Your Review Status</h3>
            <span className="text-xs text-forest/60">Only visible to you until approved</span>
          </div>
          <div className="flex flex-col gap-3">
            {myReviews.map((rev) => {
              const badge = STATUS_BADGES[rev.status] || STATUS_BADGES.pending
              const StatusIcon = badge.icon
              return (
                <div
                  key={rev._id}
                  className="flex flex-col gap-2 rounded-xl border border-gold/25 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StarRating rating={rev.rating} size="sm" />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        <StatusIcon className="size-3" />
                        {badge.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditForReview(rev)}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/40 px-3 py-1 text-xs font-semibold text-brand hover:bg-ivory"
                    >
                      <Pencil className="size-3" /> Edit Review
                    </button>
                  </div>
                  {rev.title && <p className="text-sm font-semibold text-forest">{rev.title}</p>}
                  <p className="text-sm text-forest/80">{rev.comment}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Sort & Active Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest/70">
            Showing Approved Reviews
          </span>
          {ratingFilter > 0 && (
            <button
              type="button"
              onClick={() => setRatingFilter(0)}
              className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-white px-3 py-1 text-xs font-semibold text-forest hover:bg-ivory"
            >
              {ratingFilter} Star only <X className="size-3" />
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-forest">
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full border border-gold/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest focus:border-brand focus:outline-none"
          >
            <option value="recent">Most Recent</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </label>
      </div>

      {/* B. Approved Customer Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-gold/20 bg-white p-10 text-sm text-forest/70">
          <Loader2 className="size-5 animate-spin text-gold" /> Loading approved customer reviews...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold/40 bg-white/80 p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-cream text-gold">
            <Sparkles className="size-6" />
          </span>
          <h3 className="font-serif text-xl text-forest">
            {ratingFilter > 0 ? `No ${ratingFilter}-star reviews yet` : 'No customer reviews yet'}
          </h3>
          <p className="max-w-md text-sm text-forest/70">
            {ratingFilter > 0
              ? 'Try clearing the star filter to view all approved customer feedback.'
              : `Tried ${product?.name}? Share your honest feedback with our community.`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((rev) => {
            const initial = (rev.customer?.fullName || 'R').trim().charAt(0).toUpperCase()
            return (
              <article
                key={rev._id}
                className="flex flex-col gap-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {rev.customer?.avatar ? (
                      <img
                        src={rev.customer.avatar}
                        alt={rev.customer.fullName}
                        className="size-10 rounded-full border border-gold/40 object-cover"
                      />
                    ) : (
                      <span className="flex size-10 items-center justify-center rounded-full bg-forest font-serif text-base font-semibold text-gold-light">
                        {initial}
                      </span>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-forest">{rev.customer?.fullName}</p>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                            <BadgeCheck className="size-3.5 text-emerald-700" />
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        <StarRating rating={rev.rating} size="sm" />
                        <span className="text-xs text-forest/55">{formatDate(rev.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {rev.title && <h4 className="font-serif text-lg font-semibold text-forest">{rev.title}</h4>}
                <p className="whitespace-pre-line text-sm leading-relaxed text-forest/85">{rev.comment}</p>

                {Array.isArray(rev.images) && rev.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rev.images.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setLightboxImage(imgUrl)}
                        className="size-20 overflow-hidden rounded-xl border border-gold/30 transition hover:scale-105"
                      >
                        <img src={imgUrl} alt={`Customer photo ${idx + 1}`} className="size-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                {rev.adminReply?.text && (
                  <div className="mt-1 rounded-xl border-l-4 border-gold bg-ivory px-4 py-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand">
                      {rev.adminReply.repliedBy || 'RAHA DESI Team'} · Official Reply
                    </p>
                    <p className="mt-1 text-sm text-forest/85">{rev.adminReply.text}</p>
                  </div>
                )}
              </article>
            )
          })}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline-dark"
                disabled={loadingMore}
                onClick={() => loadProductReviews({ targetPage: page + 1, append: true })}
                className="gap-2"
              >
                {loadingMore && <Loader2 className="size-4 animate-spin" />}
                Load More Reviews
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Lightbox for Review Photo */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setLightboxImage('')}
        >
          <div className="relative max-h-[85vh] max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage('')}
              aria-label="Close image preview"
              className="absolute -right-3 -top-3 flex size-9 items-center justify-center rounded-full bg-white text-forest shadow-md"
            >
              <X className="size-5" />
            </button>
            <img
              src={lightboxImage}
              alt="Customer review attachment"
              className="max-h-[85vh] w-auto rounded-2xl border border-gold/40 object-contain"
            />
          </div>
        </div>
      )}
    </section>
  )
}
