import ProductCard from './ProductCard.jsx'
import SectionHeading from './SectionHeading.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function ProductSection() {
  const { products, productsLoading, t } = useShop()

  return (
    <section id="collection" className="bg-ivory py-20 lg:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6">
        <SectionHeading
          eyebrow={t.product.eyebrow}
          title={t.product.title}
          subtitle={t.product.subtitle}
        />
        {!productsLoading && products.length === 0 ? (
          <p className="rounded-3xl border border-gold/25 bg-cream/60 py-14 text-center text-forest/70">
            {t.product.noProducts}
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
