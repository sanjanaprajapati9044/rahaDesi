import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'
import Button from './Button.jsx'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, buyNow, openQuickView } = useShop()

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: index * 0.12, duration: 0.6, ease: 'easeOut' }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-gold/25 bg-ivory transition-all duration-500 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_30px_60px_-30px_rgb(4_61_44/0.45)]"
    >
      <Link to={`/products/${encodeURIComponent(product.id)}`} className="relative block aspect-square overflow-hidden bg-cream">
        <img
          src={product.image}
          alt={product.name}
          width={600}
          height={600}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <span className="absolute left-4 top-4 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-gold-light">
          {product.weight}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <Link to={`/products/${encodeURIComponent(product.id)}`} className="hover:text-brand">
            <h3 className="text-2xl text-forest">{product.name}</h3>
          </Link>
          <p className="font-serif text-gold">{product.hindiName}</p>
        </div>
        <p className="line-clamp-2 text-sm text-forest/70">{product.description}</p>
        <div className="flex items-center justify-between">
          <p className="font-serif text-3xl text-brand">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => openQuickView(product.id)}
            className="gold-underline text-sm font-semibold text-brand"
          >
            View Details
          </button>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-3">
          <Button variant="outline-dark" className="px-3" onClick={() => addToCart(product.id)}>
            Add to Cart
          </Button>
          <Button variant="gold" className="px-3" onClick={() => buyNow(product.id)}>
            Buy Now
          </Button>
        </div>
      </div>

      <span
        className="pointer-events-none absolute inset-x-6 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100"
        aria-hidden="true"
      />
    </motion.article>
  )
}
