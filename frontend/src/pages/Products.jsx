import { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { categoryDetails } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'

export default function Products() {
  const { products, productsLoading, t } = useShop()
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = useMemo(() => {
    const grouped = new Map()
    for (const product of products) {
      const cat = product.category || 'Desi Gud'
      if (!grouped.has(cat)) {
        grouped.set(cat, [])
      }
      grouped.get(cat).push(product)
    }

    const list = [
      {
        id: 'All',
        name: t.categoryNames.All || 'All',
        image: '/images/hero-jaggery.png',
        count: products.length,
      },
    ]

    for (const [key, items] of grouped.entries()) {
      const meta = categoryDetails[key]
      list.push({
        id: key,
        name: t.categoryNames[key] || key,
        image: items[0]?.image || meta?.image || '/images/normal-gud.png',
        count: items.length,
      })
    }

    return list
  }, [products, t])

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products
    return products.filter((p) => (p.category || 'Desi Gud') === selectedCategory)
  }, [products, selectedCategory])

  const activeCategoryLabel =
    selectedCategory === 'All'
      ? t.product.allProducts
      : t.categoryNames[selectedCategory] || selectedCategory

  return (
    <main id="main" className="bg-ivory">
      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6">
          <h1 className="hidden font-serif text-2xl text-forest sm:text-3xl lg:block">{t.product.pageTitle}</h1>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-1.5 text-center transition-all sm:gap-2.5 sm:p-2.5 ${
                    active
                      ? 'border-forest bg-forest text-ivory shadow-sm'
                      : 'border-gold/25 bg-cream/70 text-forest hover:border-gold'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden rounded-xl bg-ivory">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="w-full px-0.5">
                    <p className="line-clamp-2 font-serif text-[11px] font-semibold leading-tight sm:text-sm">
                      {cat.name}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between border-t border-gold/20 pt-5">
            <h2 className="flex items-center gap-2 font-serif text-2xl text-forest">
              <Sparkles className="size-5 text-gold" aria-hidden="true" />
              {activeCategoryLabel}
            </h2>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-brand">
              {filteredProducts.length} {filteredProducts.length === 1 ? t.product.item : t.product.items}
            </span>
          </div>

          {!productsLoading && filteredProducts.length === 0 ? (
            <p className="rounded-3xl border border-gold/25 bg-cream/60 py-14 text-center text-sm text-forest/70">
              {t.product.noCategoryProducts}
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
