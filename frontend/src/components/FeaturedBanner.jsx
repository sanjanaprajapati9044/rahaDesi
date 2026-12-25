import { motion } from 'framer-motion'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import Button from './Button.jsx'

export default function FeaturedBanner() {
  const { products, getProduct, buyNow, openQuickView } = useShop()
  const product =
    getProduct('raha-desi-dry-fruits-gud') || products.find((item) => item.featured) || products[0]

  if (!product) return null

  return (
    <section id="featured" className="bg-ivory py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
          className="relative grid items-center gap-10 overflow-hidden rounded-[2.5rem] bg-forest p-8 sm:p-12 lg:grid-cols-5 lg:p-16"
        >
          <div className="jaali pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col items-start gap-5 lg:col-span-3">
            <p className="ornament text-xs font-semibold uppercase tracking-[0.3em]">Featured Product</p>
            <h2 className="text-balance text-3xl text-ivory sm:text-4xl lg:text-5xl">मिठास में खास, स्वाद में लाजवाब</h2>
            <p className="font-serif text-xl text-gold-light">{product.name}</p>
            <p className="max-w-lg text-pretty text-cream/80">
              Rich desi jaggery folded with almonds, cashews, pistachios and raisins – a royal, wholesome sweet for
              festivals, gifting and every day.
            </p>
            <div className="flex items-center gap-4">
              <span className="rounded-full border border-gold/50 px-4 py-1 text-sm text-gold-light">{product.weight}</span>
              <span className="font-serif text-4xl text-gold">{formatPrice(product.price)}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => buyNow(product.id)}>Buy Now</Button>
              <Button variant="outline" onClick={() => openQuickView(product.id)}>
                View Details
              </Button>
            </div>
          </div>
          <div className="relative flex justify-center lg:col-span-2">
            <motion.div
              whileHover={{ rotate: -2, scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="arch aspect-[4/5] w-60 overflow-hidden border-2 border-gold sm:w-72"
            >
              <img
                src={product.image}
                alt={product.name}
                width={600}
                height={750}
                loading="lazy"
                className="size-full object-cover"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
