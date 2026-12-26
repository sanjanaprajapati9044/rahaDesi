import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FilterX,
  Loader2,
  MessageSquare,
  MessageSquareReply,
  Search,
  Send,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'
import {
  deleteAdminReview,
  getAdminReviews,
  replyAdminReview,
  updateAdminReviewStatus,
} from '../../services/api.js'

const STATUS_STYLE = {
  pending: {
    label: 'Pending',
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
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function renderStars(count) {
  const num = Number(count) || 0
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${num} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`size-3.5 ${i <= num ? 'fill-gold text-gold' : 'fill-transparent text-ink/20'}`}
        />
      ))}
    </span>
  )
}

export default function Reviews() {
  const { notify } = useOutletContext()

  const [stats, setStats] = useState({
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0,
    averageStoreRating: 0,
  })
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Filters
  const [search, setSearch] = useState('')
  const [productFilter, setProductFilter] = useState('')
  const [ratingFilter, setRatingFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Modal & Confirm state
  const [selectedReview, setSelectedReview] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [savingReply, setSavingReply] = useState(false)
  const [confirmDeleteReview, setConfirmDeleteReview] = useState(null)

  const loadReviews = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (productFilter) params.productId = productFilter
      if (ratingFilter) params.rating = ratingFilter
      if (statusFilter) params.status = statusFilter
      if (dateFrom) params.dateFrom = dateFrom
      if (dateTo) params.dateTo = dateTo

      const data = await getAdminReviews(params)
      if (data?.stats) setStats(data.stats)
      setProducts(Array.isArray(data?.products) ? data.products : [])
      setReviews(Array.isArray(data?.reviews) ? data.reviews : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reviews from server.')
    } finally {
      setLoading(false)
    }
  }, [dateFrom, dateTo, productFilter, ratingFilter, search, statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReviews()
    }, 180)
    return () => clearTimeout(timer)
  }, [loadReviews])

  const openDetails = (rev) => {
    setSelectedReview(rev)
    setReplyText(rev.adminReply?.text || '')
  }

  const handleStatusChange = async (rev, nextStatus) => {
    try {
      setBusyId(rev._id)
      const data = await updateAdminReviewStatus(rev._id, nextStatus)
      if (data?.stats) setStats(data.stats)
      setReviews((prev) => prev.map((item) => (item._id === rev._id ? data.review : item)))
      if (selectedReview?._id === rev._id) {
        setSelectedReview(data.review)
      }
      notify?.(
        nextStatus === 'approved'
          ? 'Review approved and published to the product page.'
          : 'Review marked as rejected and hidden publicly.',
      )
    } catch (err) {
      notify?.(err.response?.data?.message || 'Failed to update review status.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!confirmDeleteReview) return
    const targetId = confirmDeleteReview._id
    try {
      setBusyId(targetId)
      const data = await deleteAdminReview(targetId)
      if (data?.stats) setStats(data.stats)
      setReviews((prev) => prev.filter((item) => item._id !== targetId))
      if (selectedReview?._id === targetId) setSelectedReview(null)
      setConfirmDeleteReview(null)
      notify?.('Review deleted and product rating recalculated.')
    } catch (err) {
      notify?.(err.response?.data?.message || 'Could not delete review.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveReply = async (e) => {
    e.preventDefault()
    if (!selectedReview) return
    const clean = replyText.trim()
    if (!clean) {
      notify?.('Please enter a reply message.', 'error')
      return
    }
    try {
      setSavingReply(true)
      const data = await replyAdminReview(selectedReview._id, clean)
      setReviews((prev) => prev.map((item) => (item._id === selectedReview._id ? data.review : item)))
      setSelectedReview(data.review)
      notify?.('Admin reply posted successfully.')
    } catch (err) {
      notify?.(err.response?.data?.message || 'Could not save reply.', 'error')
    } finally {
      setSavingReply(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setProductFilter('')
    setRatingFilter('')
    setStatusFilter('')
    setDateFrom('')
    setDateTo('')
  }

  const hasFilters = Boolean(search || productFilter || ratingFilter || statusFilter || dateFrom || dateTo)

  const STAT_CARDS = [
    {
      label: 'Total Reviews',
      value: stats.totalReviews,
      icon: MessageSquare,
      tone: 'bg-brand/10 text-brand',
    },
    {
      label: 'Pending Reviews',
      value: stats.pendingReviews,
      icon: Clock,
      tone: 'bg-amber-100 text-amber-800',
    },
    {
      label: 'Approved Reviews',
      value: stats.approvedReviews,
      icon: CheckCircle2,
      tone: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Rejected Reviews',
      value: stats.rejectedReviews,
      icon: XCircle,
      tone: 'bg-red-100 text-red-700',
    },
    {
      label: 'Average Store Rating',
      value: `${Number(stats.averageStoreRating || 0).toFixed(1)} ★`,
      icon: Star,
      tone: 'bg-gold/20 text-forest',
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest sm:text-3xl">
            Reviews &amp; Ratings Management
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Manage customer feedback across all RAHA DESI products.
          </p>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
          Connected to MongoDB
        </span>
      </section>

      {/* A. Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STAT_CARDS.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-white p-4 shadow-xs"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">{label}</p>
              <p className="mt-1 font-serif text-2xl font-bold text-forest">{value}</p>
            </div>
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" />
            </span>
          </div>
        ))}
      </section>

      {/* Search & Filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, product or keyword..."
              className="w-full rounded-xl border border-gold/35 bg-ivory py-2 pl-9 pr-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>

          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            aria-label="Filter by product"
            className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Products</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter by star rating"
            className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Ratings</option>
            {[5, 4, 3, 2, 1].map((star) => (
              <option key={star} value={String(star)}>
                {star} {star === 1 ? 'Star' : 'Stars'}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              className="w-full rounded-xl border border-gold/35 bg-ivory px-2.5 py-2 text-xs text-ink focus:border-brand focus:outline-none"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              className="w-full rounded-xl border border-gold/35 bg-ivory px-2.5 py-2 text-xs text-ink focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between border-t border-gold/15 pt-3 text-xs">
            <span className="text-ink/65">
              Showing <strong className="text-forest">{reviews.length}</strong> filtered reviews
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"
            >
              <FilterX className="size-3.5" /> Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* B. Reviews Table */}
      <section className="overflow-hidden rounded-2xl border border-gold/25 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-ink/65">
            <Loader2 className="size-5 animate-spin text-gold" /> Loading customer reviews...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-600">{error}</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif text-xl text-forest">No matching reviews found</p>
            <p className="mt-1 text-sm text-ink/65">
              Submitted product reviews from customers will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead className="border-b border-gold/25 bg-ivory text-xs uppercase tracking-wider text-forest/75">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Review ID</th>
                  <th className="px-4 py-3.5 font-semibold">Customer Name</th>
                  <th className="px-4 py-3.5 font-semibold">Product Name</th>
                  <th className="px-4 py-3.5 font-semibold">Star Rating</th>
                  <th className="px-4 py-3.5 font-semibold">Review Date</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/15">
                {reviews.map((rev) => {
                  const statusCfg = STATUS_STYLE[rev.status] || STATUS_STYLE.pending
                  const StatusIcon = statusCfg.icon
                  const isBusy = busyId === rev._id

                  return (
                    <tr key={rev._id} className="transition hover:bg-ivory/60">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-forest">
                        {rev.reviewCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-forest">{rev.customer?.fullName}</span>
                          <span className="text-xs text-ink/55">{rev.customer?.email || '—'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {rev.product?.image && (
                            <img
                              src={rev.product.image}
                              alt={rev.product.name}
                              className="size-9 rounded-lg border border-gold/25 object-cover"
                            />
                          )}
                          <span className="font-medium text-ink">{rev.product?.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          {renderStars(rev.rating)}
                          <span className="text-xs font-semibold text-forest">({rev.rating})</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink/70">{formatDate(rev.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusCfg.className}`}
                        >
                          <StatusIcon className="size-3.5" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetails(rev)}
                            title="View Review Details"
                            className="inline-flex items-center gap-1 rounded-lg border border-gold/35 bg-ivory px-2.5 py-1.5 text-xs font-semibold text-forest hover:border-brand"
                          >
                            <Eye className="size-3.5" /> View
                          </button>

                          {rev.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(rev, 'approved')}
                              title="Approve Review"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <Check className="size-3.5" /> Approve
                            </button>
                          )}

                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(rev, 'rejected')}
                              title="Reject Review"
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                            >
                              <X className="size-3.5" /> Reject
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteReview(rev)}
                            title="Delete Review"
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* C. View Review Details Modal */}
      <AnimatePresence>
        {selectedReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            onClick={() => setSelectedReview(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold/40 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-gold/20 pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-gold">
                    {selectedReview.reviewCode}
                  </span>
                  <h2 className="font-serif text-2xl font-semibold text-forest">Review Details</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReview(null)}
                  aria-label="Close review details"
                  className="flex size-9 items-center justify-center rounded-full border border-gold/30 text-forest hover:bg-ivory"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-5">
                {/* Product & Customer Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-gold/25 bg-ivory p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink/55">Customer</p>
                    <p className="mt-1 font-semibold text-forest">{selectedReview.customer?.fullName}</p>
                    <p className="text-xs text-ink/70">{selectedReview.customer?.email || 'No email'}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedReview.isVerifiedPurchase ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          <BadgeCheck className="size-3.5" /> Verified Purchase
                        </span>
                      ) : (
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                          Unverified Purchase
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-gold/25 bg-ivory p-4">
                    {selectedReview.product?.image && (
                      <img
                        src={selectedReview.product.image}
                        alt={selectedReview.product.name}
                        className="size-16 shrink-0 rounded-xl border border-gold/30 object-cover"
                      />
                    )}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink/55">Product</p>
                      <p className="font-semibold text-forest">{selectedReview.product?.name}</p>
                      {selectedReview.product?.weight && (
                        <p className="text-xs text-ink/65">{selectedReview.product.weight}</p>
                      )}
                      <p className="mt-1 text-xs text-ink/60">
                        Submitted: {formatDate(selectedReview.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Rating & Content */}
                <div className="rounded-2xl border border-gold/25 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {renderStars(selectedReview.rating)}
                      <span className="text-sm font-bold text-forest">{selectedReview.rating} / 5</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                        (STATUS_STYLE[selectedReview.status] || STATUS_STYLE.pending).className
                      }`}
                    >
                      {(STATUS_STYLE[selectedReview.status] || STATUS_STYLE.pending).label}
                    </span>
                  </div>

                  {selectedReview.title && (
                    <h3 className="mt-3 font-serif text-lg font-semibold text-forest">
                      {selectedReview.title}
                    </h3>
                  )}
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">
                    {selectedReview.comment}
                  </p>

                  {Array.isArray(selectedReview.images) && selectedReview.images.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedReview.images.map((url, idx) => (
                        <a
                          key={`${url}-${idx}`}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="size-20 overflow-hidden rounded-xl border border-gold/30 hover:opacity-90"
                        >
                          <img src={url} alt={`Review photo ${idx + 1}`} className="size-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reply Form */}
                <form
                  onSubmit={handleSaveReply}
                  className="flex flex-col gap-2.5 rounded-2xl border border-gold/25 bg-ivory p-4"
                >
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
                    <MessageSquareReply className="size-4 text-brand" />
                    Official Brand Reply
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write an official response from RAHA DESI..."
                    className="rounded-xl border border-gold/35 bg-white p-3 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingReply}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-forest disabled:opacity-60"
                    >
                      {savingReply ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                      {selectedReview.adminReply?.text ? 'Update Reply' : 'Send Reply'}
                    </button>
                  </div>
                </form>

                {/* Moderation Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold/20 pt-4">
                  <button
                    type="button"
                    disabled={busyId === selectedReview._id}
                    onClick={() => setConfirmDeleteReview(selectedReview)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="size-3.5" /> Delete Review
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === selectedReview._id || selectedReview.status === 'rejected'}
                      onClick={() => handleStatusChange(selectedReview, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                    >
                      <X className="size-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === selectedReview._id || selectedReview.status === 'approved'}
                      onClick={() => handleStatusChange(selectedReview, 'approved')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-gold-light hover:bg-brand disabled:opacity-50"
                    >
                      <Check className="size-3.5" /> Approve Review
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {confirmDeleteReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
            onClick={() => setConfirmDeleteReview(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-gold/35 bg-white p-6 shadow-xl"
            >
              <h3 className="font-serif text-xl font-semibold text-forest">Delete Review?</h3>
              <p className="mt-2 text-sm text-ink/75">
                Are you sure you want to permanently delete{' '}
                <strong>{confirmDeleteReview.customer?.fullName}</strong>&apos;s review for{' '}
                <strong>{confirmDeleteReview.product?.name}</strong>? This will also recalculate the
                product&apos;s public rating.
              </p>
              <div className="mt-5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteReview(null)}
                  className="rounded-full border border-gold/35 px-4 py-2 text-xs font-semibold text-ink hover:bg-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === confirmDeleteReview._id}
                  onClick={handleDeleteConfirm}
                  className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {busyId === confirmDeleteReview._id && <Loader2 className="size-3.5 animate-spin" />}
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
