import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import Button from '../components/Button.jsx'
import api from '../services/api.js'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { products, getProduct, addToCart, buyNow } = useShop()

  const cachedProduct = getProduct(slug)
  const [fetchedProduct, setFetchedProduct] = useState(null)
  const [loading, setLoading] = useState(!cachedProduct)
  const [quantity, setQuantity] = useState(1)

  const product = cachedProduct || fetchedProduct

  useEffect(() => {
    setQuantity(1)
    if (cachedProduct) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    api
      .get(`/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (active && res.data) {
          setFetchedProduct({ ...res.data, id: res.data.id || res.data.slug || res.data._id })
        }
      })
      .catch(() => {
        if (active) setFetchedProduct(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, cachedProduct])

  if (loading) {
    return (
      <main id="main" className="bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 text-center text-forest/70 sm:px-6">Loading product details...</div>
      </main>
    )
  }

  if (!product) {
    return (
      <main id="main" className="bg-ivory py-16">
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 text-center">
          <h1 className="font-serif text-3xl text-forest">Product Not Found</h1>
          <p className="text-sm text-forest/70">The product you are looking for might have been removed or moved.</p>
          <Button variant="green" onClick={() => navigate('/products')}>
            Browse All Products
          </Button>
        </div>
      </main>
    )
  }

  const highlights = product.highlights?.length
    ? product.highlights
    : ['100% natural, no added chemicals', 'Traditionally prepared', 'Hygienically packed']

  const savings = product.mrp && product.mrp > product.price ? product.mrp - product.price : 0
  const relatedProducts = products.filter((item) => item.id !== product.id).slice(0, 3)

  return (
    <main id="main" className="bg-ivory">
      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6">
          <div className="hidden flex-wrap items-center justify-between gap-3 lg:flex">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-cream/80 px-4 py-2 text-xs font-semibold text-forest transition hover:border-gold sm:text-sm"
            >
              <ArrowLeft className="size-4" /> Back
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-forest/65 sm:text-sm">
              <Link to="/" className="hover:text-brand">
                Home
              </Link>
              <span>/</span>
              <Link to="/products" className="hover:text-brand">
                Products
              </Link>
              <span>/</span>
              <span className="truncate font-semibold text-forest">{product.name}</span>
            </nav>
          </div>

          <div className="grid items-start gap-8 rounded-[2rem] border border-gold/30 bg-cream/55 p-4 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
            <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-ivory">
              <img
                src={product.image}
                alt={product.name}
                width={800}
                height={800}
                className="aspect-square w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-forest px-3.5 py-1 text-xs font-semibold text-gold-light">
                {product.weight}
              </span>
              {product.category && (
                <span className="absolute right-4 top-4 rounded-full border border-gold/40 bg-ivory/95 px-3.5 py-1 text-xs font-semibold text-brand">
                  {product.category}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                  {product.category || 'RAHA DESI Pure'}
                </p>
                <h1 className="font-serif text-3xl text-forest sm:text-4xl lg:text-5xl">{product.name}</h1>
                {product.hindiName && <p className="font-serif text-xl text-brand">{product.hindiName}</p>}
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-4xl text-brand">{formatPrice(product.price)}</span>
                {savings > 0 && (
                  <>
                    <span className="text-lg text-forest/45 line-through">{formatPrice(product.mrp)}</span>
                    <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      Save {formatPrice(savings)}
                    </span>
                  </>
                )}
              </div>

              <p className="text-pretty text-sm text-forest/80 sm:text-base">{product.description}</p>

              <ul className="flex flex-col gap-2 rounded-2xl border border-gold/25 bg-ivory p-4 text-sm text-forest/80">
                {highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-sm font-semibold text-forest">Quantity</span>
                <div className="flex items-center rounded-full border border-gold/50 bg-ivory">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex size-11 items-center justify-center text-forest"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-10 text-center text-base font-semibold" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="flex size-11 items-center justify-center text-forest"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  variant="outline-dark"
                  className="gap-2"
                  onClick={() => addToCart(product.id, quantity)}
                >
                  <ShoppingBag className="size-4" /> Add to Cart
                </Button>
                <Button onClick={() => buyNow(product.id, quantity)}>Buy Now</Button>
              </div>

              <div className="grid gap-3 border-t border-gold/20 pt-4 text-xs text-forest/75 sm:grid-cols-2">
                <div className="flex items-center gap-2.5">
                  <Truck className="size-4 shrink-0 text-gold" />
                  <span>Free delivery on orders ₹499+ across India</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4 shrink-0 text-gold" />
                  <span>100% pure, hygienically sealed jar/pack</span>
                </div>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="flex flex-col gap-6 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-forest sm:text-3xl">You May Also Like</h2>
                <Link to="/products" className="text-sm font-semibold text-brand hover:underline">
                  View All
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedProducts.map((item, i) => (
                  <ProductCard key={item.id} product={item} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
