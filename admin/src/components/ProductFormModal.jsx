import { useEffect, useState } from 'react'
import { ImagePlus, Loader2, Sparkles, Upload, X } from 'lucide-react'
import { uploadProductImage } from '../services/api.js'

const CATEGORIES = ['Raab', 'Desi Gud', 'Dry Fruits Gud', 'Combo', 'Jaggery Powder']

const SAMPLE_IMAGES = [
  { label: 'Raab', url: '/images/raab.png' },
  { label: 'Normal Gud', url: '/images/normal-gud.png' },
  { label: 'Dry Fruits Gud', url: '/images/dryfruit-gud.png' },
]

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

const EMPTY_FORM = {
  name: '',
  hindiName: '',
  slug: '',
  category: 'Desi Gud',
  weight: '500 G',
  price: '',
  mrp: '',
  stockCount: '50',
  image: '/images/normal-gud.png',
  description: '',
  highlightsText: '100% natural, no added chemicals\nTraditionally prepared\nHygienically packed',
  inStock: true,
  featured: false,
}

export default function ProductFormModal({ open, product, onClose, onSave }) {
  const isEditing = Boolean(product)
  const [form, setForm] = useState(EMPTY_FORM)
  const [slugTouched, setSlugTouched] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (product) {
      setSlugTouched(true)
      setForm({
        name: product.name || '',
        hindiName: product.hindiName || '',
        slug: product.slug || '',
        category: product.category || 'Desi Gud',
        weight: product.weight || '',
        price: product.price !== undefined ? String(product.price) : '',
        mrp: product.mrp !== null && product.mrp !== undefined ? String(product.mrp) : '',
        stockCount: product.stockCount !== undefined ? String(product.stockCount) : '50',
        image: product.image || '',
        description: product.description || '',
        highlightsText: Array.isArray(product.highlights) ? product.highlights.join('\n') : '',
        inStock: product.inStock !== false,
        featured: Boolean(product.featured),
      })
    } else {
      setSlugTouched(false)
      setForm(EMPTY_FORM)
    }
  }, [open, product])

  if (!open) return null

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'name' && !slugTouched && !isEditing) {
        next.slug = slugify(value)
      }
      return next
    })
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    try {
      setUploading(true)
      const res = await uploadProductImage(file)
      setForm((prev) => ({ ...prev, image: res.url }))
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) return setError('Product name is required.')
    if (!form.weight.trim()) return setError('Weight / pack size is required.')
    if (form.price === '' || Number(form.price) < 0) return setError('Enter a valid price.')
    if (!form.image.trim()) return setError('Please upload an image or provide an image URL.')

    const payload = {
      name: form.name.trim(),
      hindiName: form.hindiName.trim(),
      slug: form.slug.trim() || undefined,
      category: form.category.trim() || 'Desi Gud',
      weight: form.weight.trim(),
      price: Number(form.price),
      mrp: form.mrp === '' ? null : Number(form.mrp),
      stockCount: form.stockCount === '' ? 0 : Math.max(0, Number(form.stockCount)),
      image: form.image.trim(),
      description: form.description.trim(),
      highlights: form.highlightsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      inStock: form.inStock,
      featured: form.featured,
    }

    try {
      setSaving(true)
      await onSave(payload)
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-gold/30 bg-ivory shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gold/25 bg-forest px-6 py-4 text-ivory">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              {isEditing ? 'Update Catalog Item' : 'New Catalog Item'}
            </p>
            <h2 id="product-modal-title" className="text-2xl">
              {isEditing ? `Edit: ${product.name}` : 'Add New Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-cream/80 hover:bg-white/10 hover:text-ivory"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
          {error && (
            <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-3 md:col-span-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-forest/70">Product Image</span>
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-gold/35 bg-cream">
                {form.image ? (
                  <img src={form.image} alt="Preview" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-forest/40">
                    <ImagePlus className="size-8" />
                    <span className="text-xs">No image</span>
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-forest/55 text-ivory">
                    <Loader2 className="size-7 animate-spin" />
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand/5 px-3 py-2 text-xs font-semibold text-brand transition hover:bg-brand hover:text-ivory">
                <Upload className="size-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>

              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_IMAGES.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() => updateField('image', sample.url)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      form.image === sample.url
                        ? 'border-brand bg-brand text-ivory'
                        : 'border-gold/35 bg-cream text-forest/75 hover:border-gold'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                <span className="font-semibold text-forest">Product Name *</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. RAHA DESI Masala Gud"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Hindi Name</span>
                <input
                  type="text"
                  value={form.hindiName}
                  onChange={(e) => updateField('hindiName', e.target.value)}
                  placeholder="e.g. राहा देशी मसाला गुड़"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">URL Slug</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    updateField('slug', slugify(e.target.value))
                  }}
                  placeholder="raha-desi-masala-gud"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Weight / Pack *</span>
                <input
                  type="text"
                  required
                  value={form.weight}
                  onChange={(e) => updateField('weight', e.target.value)}
                  placeholder="e.g. 500 G, 1 KG"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Selling Price (₹) *</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="299"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">MRP (₹, optional)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.mrp}
                  onChange={(e) => updateField('mrp', e.target.value)}
                  placeholder="349"
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Stock Quantity</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stockCount}
                  onChange={(e) => updateField('stockCount', e.target.value)}
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold text-forest">Image URL *</span>
                <input
                  type="text"
                  required
                  value={form.image}
                  onChange={(e) => updateField('image', e.target.value)}
                  placeholder="/images/raab.png or https://..."
                  className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
                />
              </label>
            </div>
          </div>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-forest">Description</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Traditional taste, pure ingredients, slow-cooked sweetness..."
              className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-forest">Product Highlights (one per line)</span>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => updateField('highlightsText', e.target.value)}
              className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-forest"
            />
          </label>

          <div className="flex flex-wrap gap-6 rounded-2xl border border-gold/25 bg-cream/70 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-forest">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => updateField('inStock', e.target.checked)}
                className="size-4 accent-brand"
              />
              In Stock (visible on Storefront)
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-forest">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateField('featured', e.target.checked)}
                className="size-4 accent-gold"
              />
              <Sparkles className="size-4 text-gold" />
              Featured Product
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gold/20 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-ivory shadow transition hover:bg-forest disabled:opacity-50"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
