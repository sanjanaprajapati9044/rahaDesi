import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import PageBanner from '../components/PageBanner.jsx'
import ProductCard from '../components/ProductCard.jsx'
import FeaturedBanner from '../components/FeaturedBanner.jsx'
import TrustBenefits from '../components/TrustBenefits.jsx'
import Button from '../components/Button.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Products() {
  const { products, productsLoading } = useShop()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('default')

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean))
    return ['All', ...unique]
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false
      if (!q) return true
      return `${p.name} ${p.hindiName || ''} ${p.description || ''} ${p.category || ''}`
        .toLowerCase()
        .includes(q)
    })

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'featured') return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    return list
  }, [products, query, selectedCategory, sortBy])

  const resetFilters = () => {
    setSelectedCategory('All')
    setQuery('')
    setSortBy('default')
  }

  return (
    <main id="main">
      <PageBanner
        eyebrow="Our Desi Collection"
        title="Pure Jaggery & Raab"
        subtitle="पारंपरिक स्वाद, शुद्ध गुणवत्ता और देसी मिठास से भरपूर उत्पाद — सीधे गाँव के कारीगरों से आपके घर तक।"
      />

      <section className="bg-ivory py-14 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6">
          <div className="flex flex-col gap-4 rounded-3xl border border-gold/25 bg-cream/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    selectedCategory === cat
                      ? 'bg-forest text-ivory'
                      : 'border border-gold/35 bg-ivory text-forest/80 hover:border-gold'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/45" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="w-full rounded-full border border-gold/40 bg-ivory py-2 pl-10 pr-4 text-sm text-forest placeholder:text-forest/45"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="rounded-full border border-gold/40 bg-ivory px-4 py-2 text-sm font-medium text-forest"
              >
                <option value="default">Sort: Recommended</option>
                <option value="featured">Sort: Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {!productsLoading && filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-gold/25 bg-cream/60 py-16 text-center">
              <p className="font-serif text-2xl text-forest">No matching products found</p>
              <p className="text-sm text-forest/70">Try clearing your search or switching category.</p>
              <Button variant="green" onClick={resetFilters}>
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      <TrustBenefits />
      <FeaturedBanner />
    </main>
  )
}
