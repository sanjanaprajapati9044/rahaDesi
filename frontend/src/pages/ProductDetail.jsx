import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import ProductReviewsSection from '../components/reviews/ProductReviewsSection.jsx'
import Button from '../components/Button.jsx'
import api from '../services/api.js'
import { formatPrice } from '../data/products.js'
import { getLocalizedProduct } from '../data/translations.js'
import { useShop } from '../context/ShopContext.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { products, getProduct, addToCart, buyNow, language, t } = useShop()

  const cachedProduct = getProduct(slug)
  const [fetchedProduct, setFetchedProduct] = useState(null)
  const [loading, setLoading] = useState(!cachedProduct)
  const [quantity, setQuantity] = useState(1)
  const [liveRatingSummary, setLiveRatingSummary] = useState(null)

  const product = cachedProduct || fetchedProduct

  useEffect(() => {
    setQuantity(1)
    setLiveRatingSummary(null)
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
        <div className="mx-auto max-w-7xl px-4 text-center text-forest/70 sm:px-6">{t.product.loading}</div>
      </main>
    )
  }

  if (!product) {
    return (
      <main id="main" className="bg-ivory py-16">
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 text-center">
          <h1 className="font-serif text-3xl text-forest">{t.product.notFoundTitle}</h1>
          <p className="text-sm text-forest/70">{t.product.notFoundText}</p>
          <Button variant="green" onClick={() => navigate('/products')}>
            {t.product.browseAll}
          </Button>
        </div>
      </main>
    )
  }

  const localized = getLocalizedProduct(product, language)
  const savings = product.mrp && product.mrp > product.price ? product.mrp - product.price : 0
  const relatedProducts = products.filter((item) => item.id !== product.id).slice(0, 3)
  const categoryLabel = t.categoryNames[product.category] || product.category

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
              <ArrowLeft className="size-4" /> {t.product.back}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-forest/65 sm:text-sm">
              <Link to="/" className="hover:text-brand">
                {t.nav.home}
              </Link>
              <span>/</span>
              <Link to="/products" className="hover:text-brand">
                {t.nav.product}
              </Link>
              <span>/</span>
              <span className="truncate font-semibold text-forest">{localized.displayName}</span>
            </nav>
          </div>

          <div className="grid items-start gap-8 rounded-[2rem] border border-gold/30 bg-cream/55 p-4 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
            <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-ivory">
              <img
                src={product.image}
                alt={localized.displayName}
                width={800}
                height={800}
                className="aspect-square w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-forest px-3.5 py-1 text-xs font-semibold text-gold-light">
                {product.weight}
              </span>
              {categoryLabel && (
                <span className="absolute right-4 top-4 rounded-full border border-gold/40 bg-ivory/95 px-3.5 py-1 text-xs font-semibold text-brand">
                  {categoryLabel}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                  {categoryLabel || 'RAHA DESI'}
                </p>
                <h1 className="font-serif text-3xl text-forest sm:text-4xl lg:text-5xl">{localized.displayName}</h1>
                {localized.secondaryName && <p className="font-serif text-xl text-brand">{localized.secondaryName}</p>}
                {(liveRatingSummary?.reviewCount ?? product.reviewCount ?? 0) > 0 && (
                  <a
                    href="#reviews"
                    className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/40 bg-ivory px-3 py-1 text-xs font-semibold text-forest hover:border-brand"
                  >
                    <Star className="size-3.5 fill-gold text-gold" />
                    <span>{Number(liveRatingSummary?.averageRating ?? product.averageRating ?? 0).toFixed(1)}</span>
                    <span className="text-forest/65">
                      ({liveRatingSummary?.reviewCount ?? product.reviewCount} reviews)
                    </span>
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-4xl text-brand">{formatPrice(product.price)}</span>
                {savings > 0 && (
                  <>
                    <span className="text-lg text-forest/45 line-through">{formatPrice(product.mrp)}</span>
                    <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      {t.product.save} {formatPrice(savings)}
                    </span>
                  </>
                )}
              </div>

              <p className="text-pretty text-sm text-forest/80 sm:text-base">{localized.displayDescription}</p>

              <ul className="flex flex-col gap-2 rounded-2xl border border-gold/25 bg-ivory p-4 text-sm text-forest/80">
                {localized.displayHighlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-sm font-semibold text-forest">{t.product.quantity}</span>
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
                  <ShoppingBag className="size-4" /> {t.product.addToCart}
                </Button>
                <Button onClick={() => buyNow(product.id, quantity)}>{t.product.buyNow}</Button>
              </div>

              <div className="grid gap-3 border-t border-gold/20 pt-4 text-xs text-forest/75 sm:grid-cols-2">
                <div className="flex items-center gap-2.5">
                  <Truck className="size-4 shrink-0 text-gold" />
                  <span>{t.product.freeDeliveryInfo}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4 shrink-0 text-gold" />
                  <span>{t.product.hygienicInfo}</span>
                </div>
              </div>
            </div>
          </div>

          <ProductReviewsSection
            key={product._id || product.id}
            product={product}
            onSummaryChange={setLiveRatingSummary}
          />

          {relatedProducts.length > 0 && (
            <div className="flex flex-col gap-6 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-forest sm:text-3xl">{t.product.relatedTitle}</h2>
                <Link to="/products" className="text-sm font-semibold text-brand hover:underline">
                  {t.product.viewAll}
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
