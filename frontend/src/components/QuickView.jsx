import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import { useDialog } from '../hooks/useDialog.js'
import Button from './Button.jsx'

export default function QuickView() {
  const { quickViewId, closeQuickView, getProduct, addToCart, buyNow } = useShop()
  const product = quickViewId ? getProduct(quickViewId) : null
  const [quantity, setQuantity] = useState(1)
  const ref = useDialog(Boolean(product), closeQuickView)

  useEffect(() => setQuantity(1), [quickViewId])

  const highlights = product?.highlights?.length
    ? product.highlights
    : ['100% natural, no added chemicals', 'Traditionally prepared', 'Hygienically packed']

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-forest/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQuickView}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickview-title"
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-ivory sm:rounded-[2rem] md:grid-cols-2"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-ivory/90 shadow"
            >
              <X className="size-5" />
            </button>
            <div className="aspect-square bg-cream md:aspect-auto">
              <img src={product.image} alt={product.name} width={600} height={600} className="size-full object-cover" />
            </div>
            <div className="flex flex-col gap-5 p-6 sm:p-10">
              <div className="flex flex-col gap-1">
                <p className="ornament text-xs font-semibold uppercase tracking-[0.25em]">{product.weight}</p>
                <h2 id="quickview-title" className="text-3xl text-forest">
                  {product.name}
                </h2>
                <p className="font-serif text-lg text-gold">{product.hindiName}</p>
              </div>
              <p className="font-serif text-4xl text-brand">{formatPrice(product.price)}</p>
              <p className="text-pretty text-forest/75">{product.description}</p>
              <ul className="flex flex-col gap-1 text-sm text-forest/70">
                {highlights.map((point) => (
                  <li key={point}>· {point}</li>
                ))}
              </ul>
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-full border border-gold/50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex size-11 items-center justify-center"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center font-semibold" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="flex size-11 items-center justify-center"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
              <div className="mt-auto grid grid-cols-2 gap-3">
                <Button
                  variant="outline-dark"
                  onClick={() => {
                    addToCart(product.id, quantity)
                    closeQuickView()
                  }}
                >
                  Add to Cart
                </Button>
                <Button onClick={() => buyNow(product.id, quantity)}>Buy Now</Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
