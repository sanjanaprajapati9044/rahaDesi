import { useCallback, useEffect, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  toggleProductField,
  updateProduct,
} from '../../services/api.js'
import { formatINR } from '../../data/adminData.js'
import ProductFormModal from '../../components/ProductFormModal.jsx'
import ConfirmModal from '../../components/ConfirmModal.jsx'

const FILTERS = [
  { id: 'all', label: 'All Products' },
  { id: 'inStock', label: 'In Stock' },
  { id: 'outOfStock', label: 'Out of Stock' },
  { id: 'featured', label: 'Featured' },
]

export default function Products() {
  const outlet = useOutletContext() || {}
  const headerSearch = outlet.headerSearch || ''
  const notify = outlet.notify || (() => {})
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [formModal, setFormModal] = useState({ open: false, product: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const effectiveSearch = (search || headerSearch).trim()

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true)
      const list = await getAdminProducts({ search: effectiveSearch, status: statusFilter })
      setProducts(list)
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to load products.', 'error')
    } finally {
      setLoading(false)
    }
  }, [effectiveSearch, notify, statusFilter])

  useEffect(() => {
    const timer = setTimeout(loadProducts, 150)
    return () => clearTimeout(timer)
  }, [loadProducts])

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setFormModal({ open: true, product: null })
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const editSlug = searchParams.get('edit')
    if (!editSlug || products.length === 0) return
    const match = products.find((p) => p.slug === editSlug || p._id === editSlug)
    if (match) {
      setFormModal({ open: true, product: match })
      setSearchParams({}, { replace: true })
    }
  }, [products, searchParams, setSearchParams])

  const handleSaveProduct = async (payload) => {
    if (formModal.product) {
      await updateProduct(formModal.product._id || formModal.product.slug, payload)
      notify(`Updated "${payload.name}"`)
    } else {
      await createProduct(payload)
      notify(`Created "${payload.name}"`)
    }
    await loadProducts()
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
      await loadProducts()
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
      await deleteProduct(deleteTarget._id || deleteTarget.slug)
      notify(`Deleted "${deleteTarget.name}"`)
      setDeleteTarget(null)
      await loadProducts()
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-forest">Product Catalog Management</h2>
          <p className="mt-0.5 text-sm text-ink/65">
            Add, edit, upload images, and manage inventory connected to your Express + MongoDB backend.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadProducts}
            aria-label="Refresh products"
            className="flex size-10 items-center justify-center rounded-full border border-gold/35 bg-ivory text-forest transition hover:bg-cream"
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setFormModal({ open: true, product: null })}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-forest shadow-xs transition hover:bg-gold-light"
          >
            <Plus className="size-4" /> Add New Product
          </button>
        </div>
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/45" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, Hindi name, category..."
              className="w-full rounded-full border border-gold/35 bg-ivory py-2 pl-10 pr-4 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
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
                    : 'border border-gold/30 bg-ivory text-ink/75 hover:border-gold'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {loading && products.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-16 text-ink/65">
            <Loader2 className="size-5 animate-spin text-gold" /> Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Package className="size-10 text-gold" />
            <p className="font-serif text-xl text-forest">No products match your filter</p>
            <p className="text-sm text-ink/65">Add a new product or clear the search filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gold/25 text-xs uppercase tracking-wider text-ink/55">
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
                    <tr key={id} className="hover:bg-ivory">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="size-14 shrink-0 rounded-xl border border-gold/25 bg-ivory object-cover"
                          />
                          <div>
                            <p className="font-semibold text-forest">{product.name}</p>
                            {product.hindiName && (
                              <p className="font-serif text-xs text-gold">{product.hindiName}</p>
                            )}
                            <p className="text-[11px] text-ink/50">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-ink">{product.category || 'Desi Gud'}</p>
                        <span className="mt-0.5 inline-block rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-brand">
                          {product.weight}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-serif text-lg font-semibold text-brand">{formatINR(product.price)}</p>
                        {product.mrp && product.mrp > product.price && (
                          <p className="text-xs text-ink/45 line-through">{formatINR(product.mrp)}</p>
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
                              : 'border border-gold/25 text-ink/55 hover:text-forest'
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
                            className="inline-flex items-center gap-1 rounded-full border border-brand/30 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-ivory"
                          >
                            <Pencil className="size-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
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

      <ProductFormModal
        open={formModal.open}
        product={formModal.product}
        onClose={() => setFormModal({ open: false, product: null })}
        onSave={handleSaveProduct}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        busy={deleting}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
