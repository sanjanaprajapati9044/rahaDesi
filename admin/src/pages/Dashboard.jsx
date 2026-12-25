import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Loader2,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import {
  createProduct,
  deleteProduct,
  deleteSubscriber,
  getAdminProducts,
  getStats,
  getSubscribers,
  toggleProductField,
  updateProduct,
} from '../services/api.js'
import ProductFormModal from '../components/ProductFormModal.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import Toast from '../components/Toast.jsx'

const FILTERS = [
  { id: 'all', label: 'All Products' },
  { id: 'inStock', label: 'In Stock' },
  { id: 'outOfStock', label: 'Out of Stock' },
  { id: 'featured', label: 'Featured' },
]

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

export default function Dashboard() {
  const { admin, logout } = useAuth()
  const [tab, setTab] = useState('products')
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [formModal, setFormModal] = useState({ open: false, product: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [statsRes, productsRes, subsRes] = await Promise.all([
        getStats(),
        getAdminProducts({ search: search.trim(), status: statusFilter }),
        getSubscribers(),
      ])
      setStats(statsRes)
      setProducts(productsRes)
      setSubscribers(subsRes)
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to load dashboard data.', 'error')
    } finally {
      setLoading(false)
    }
  }, [notify, search, statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData()
    }, 150)
    return () => clearTimeout(timer)
  }, [loadData])

  const handleSaveProduct = async (payload) => {
    if (formModal.product) {
      await updateProduct(formModal.product._id || formModal.product.slug, payload)
      notify(`Updated "${payload.name}"`)
    } else {
      await createProduct(payload)
      notify(`Created "${payload.name}"`)
    }
    await loadData()
  }

  const handleToggle = async (product, field) => {
    const id = product._id || product.slug
    try {
      setBusyId(`${id}-${field}`)
      await toggleProductField(id, field)
      notify(
        field === 'inStock'
          ? `${product.name} marked ${product.inStock ? 'Out of Stock' : 'In Stock'}`
          : `${product.name} ${product.featured ? 'removed from' : 'added to'} Featured`,
      )
      await loadData()
    } catch (err) {
      notify(err.response?.data?.message || 'Update failed.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      if (deleteTarget.kind === 'product') {
        await deleteProduct(deleteTarget.item._id || deleteTarget.item.slug)
        notify(`Deleted "${deleteTarget.item.name}"`)
      } else {
        await deleteSubscriber(deleteTarget.item._id)
        notify(`Removed "${deleteTarget.item.email}"`)
      }
      setDeleteTarget(null)
      await loadData()
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const storefrontUrl = import.meta.env.VITE_STOREFRONT_URL || 'http://localhost:5173'

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-gold/30 bg-forest text-ivory shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full border-2 border-gold bg-brand font-serif text-base text-gold-light">
              RD
            </span>
            <div>
              <h1 className="text-lg leading-tight tracking-[0.12em]">RAHA DESI ADMIN</h1>
              <p className="text-xs text-gold-light">{admin?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                stats?.database === 'connected'
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-amber-300/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              <Database className="size-3.5" />
              {stats?.database === 'connected' ? 'MongoDB Connected' : 'Local JSON Fallback'}
            </span>

            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 px-3.5 py-1.5 text-xs font-semibold text-gold-light transition hover:bg-gold hover:text-forest"
            >
              View Storefront
              <ExternalLink className="size-3.5" />
            </a>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory transition hover:bg-white/20"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between text-forest/65">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Products</span>
              <Package className="size-5 text-brand" />
            </div>
            <p className="mt-2 font-serif text-3xl text-forest">{stats?.totalProducts ?? '–'}</p>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between text-forest/65">
              <span className="text-xs font-semibold uppercase tracking-wider">In Stock</span>
              <CheckCircle2 className="size-5 text-emerald-600" />
            </div>
            <p className="mt-2 font-serif text-3xl text-forest">{stats?.inStockCount ?? '–'}</p>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between text-forest/65">
              <span className="text-xs font-semibold uppercase tracking-wider">Featured</span>
              <Sparkles className="size-5 text-gold" />
            </div>
            <p className="mt-2 font-serif text-3xl text-forest">{stats?.featuredCount ?? '–'}</p>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between text-forest/65">
              <span className="text-xs font-semibold uppercase tracking-wider">Subscribers</span>
              <Users className="size-5 text-brand" />
            </div>
            <p className="mt-2 font-serif text-3xl text-forest">{stats?.subscriberCount ?? '–'}</p>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-gold/30 bg-ivory p-1">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === 'products' ? 'bg-forest text-ivory' : 'text-forest/75 hover:text-forest'
              }`}
            >
              <Package className="size-4" /> Products
            </button>
            <button
              type="button"
              onClick={() => setTab('subscribers')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === 'subscribers' ? 'bg-forest text-ivory' : 'text-forest/75 hover:text-forest'
              }`}
            >
              <Mail className="size-4" /> Newsletter ({subscribers.length})
            </button>
          </div>

          {tab === 'products' && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadData}
                aria-label="Refresh products"
                className="flex size-10 items-center justify-center rounded-full border border-gold/40 bg-ivory text-forest hover:bg-cream"
              >
                <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setFormModal({ open: true, product: null })}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-forest shadow transition hover:bg-gold-light"
              >
                <Plus className="size-4" /> Add Product
              </button>
            </div>
          )}
        </div>

        {tab === 'products' ? (
          <section className="flex flex-col gap-4 rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/45" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, Hindi name, category..."
                  className="w-full rounded-full border border-gold/40 bg-white py-2 pl-10 pr-4 text-sm text-forest"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setStatusFilter(filter.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      statusFilter === filter.id
                        ? 'bg-brand text-ivory'
                        : 'border border-gold/30 bg-cream text-forest/75 hover:border-gold'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {loading && products.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-16 text-forest/65">
                <Loader2 className="size-5 animate-spin" /> Loading products...
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <Package className="size-10 text-gold" />
                <p className="font-serif text-xl text-forest">No products match your filter</p>
                <p className="text-sm text-forest/65">Add a new product or clear the search filter.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-gold/25 text-xs uppercase tracking-wider text-forest/60">
                      <th className="py-3 pr-4">Product</th>
                      <th className="px-3 py-3">Category &amp; Weight</th>
                      <th className="px-3 py-3">Price</th>
                      <th className="px-3 py-3">Stock</th>
                      <th className="px-3 py-3">Featured</th>
                      <th className="py-3 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold/15">
                    {products.map((product) => {
                      const id = product._id || product.slug
                      return (
                        <tr key={id} className="hover:bg-cream/50">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3.5">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="size-14 shrink-0 rounded-xl border border-gold/25 bg-cream object-cover"
                              />
                              <div>
                                <p className="font-semibold text-forest">{product.name}</p>
                                {product.hindiName && (
                                  <p className="font-serif text-xs text-gold">{product.hindiName}</p>
                                )}
                                <p className="text-[11px] text-forest/50">/{product.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <p className="font-medium text-forest">{product.category || 'Desi Gud'}</p>
                            <span className="mt-0.5 inline-block rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-brand">
                              {product.weight}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            <p className="font-serif text-lg font-semibold text-brand">
                              {formatPrice(product.price)}
                            </p>
                            {product.mrp && product.mrp > product.price && (
                              <p className="text-xs text-forest/45 line-through">{formatPrice(product.mrp)}</p>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <button
                              type="button"
                              disabled={busyId === `${id}-inStock`}
                              onClick={() => handleToggle(product, 'inStock')}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                product.inStock !== false
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-red-100 text-red-800 hover:bg-red-200'
                              }`}
                            >
                              {product.inStock !== false ? (
                                <>
                                  <CheckCircle2 className="size-3.5" /> In Stock ({product.stockCount ?? 0})
                                </>
                              ) : (
                                <>
                                  <XCircle className="size-3.5" /> Out of Stock
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-3 py-3.5">
                            <button
                              type="button"
                              disabled={busyId === `${id}-featured`}
                              onClick={() => handleToggle(product, 'featured')}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                product.featured
                                  ? 'bg-gold/25 text-forest hover:bg-gold/40'
                                  : 'border border-gold/25 text-forest/55 hover:text-forest'
                              }`}
                            >
                              <Sparkles className={`size-3.5 ${product.featured ? 'text-gold' : ''}`} />
                              {product.featured ? 'Featured' : 'Standard'}
                            </button>
                          </td>
                          <td className="py-3.5 pl-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setFormModal({ open: true, product })}
                                aria-label={`Edit ${product.name}`}
                                className="inline-flex items-center gap-1 rounded-full border border-brand/30 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-ivory"
                              >
                                <Pencil className="size-3.5" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ kind: 'product', item: product })}
                                aria-label={`Delete ${product.name}`}
                                className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                              >
                                <Trash2 className="size-3.5" /> Delete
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
        ) : (
          <section className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            {stats?.database !== 'connected' ? (
              <div className="py-14 text-center text-sm text-forest/70">
                Newsletter subscribers are stored when MongoDB is connected (<code>MONGODB_URI</code> in{' '}
                <code>backend/.env</code>).
              </div>
            ) : subscribers.length === 0 ? (
              <div className="py-14 text-center text-sm text-forest/70">No newsletter subscribers yet.</div>
            ) : (
              <ul className="divide-y divide-gold/15">
                {subscribers.map((sub) => (
                  <li key={sub._id} className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <p className="font-medium text-forest">{sub.email}</p>
                      <p className="text-xs text-forest/55">
                        Subscribed {new Date(sub.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ kind: 'subscriber', item: sub })}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="size-3.5" /> Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      <ProductFormModal
        open={formModal.open}
        product={formModal.product}
        onClose={() => setFormModal({ open: false, product: null })}
        onSave={handleSaveProduct}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        busy={deleting}
        title={deleteTarget?.kind === 'product' ? 'Delete Product' : 'Remove Subscriber'}
        message={
          deleteTarget?.kind === 'product'
            ? `Are you sure you want to delete "${deleteTarget?.item?.name}"? This cannot be undone.`
            : `Remove "${deleteTarget?.item?.email}" from newsletter subscribers?`
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
