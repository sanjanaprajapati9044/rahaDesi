import ProductCard from './ProductCard.jsx'
import SectionHeading from './SectionHeading.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function ProductSection() {
  const { products, productsLoading } = useShop()

  return (
    <section id="collection" className="bg-ivory py-20 lg:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
        <SectionHeading
          eyebrow="Our Collection"
          title="Our Desi Collection"
          subtitle="पारंपरिक स्वाद, शुद्ध गुणवत्ता और देसी मिठास से भरपूर उत्पाद।"
        />
        {!productsLoading && products.length === 0 ? (
          <p className="rounded-3xl border border-gold/25 bg-cream/60 py-14 text-center text-forest/70">
            No products available right now. Check back soon!
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
