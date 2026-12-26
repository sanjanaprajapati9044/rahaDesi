import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { formatPrice } from '../data/products.js'
import { getLocalizedProduct } from '../data/translations.js'
import { useShop } from '../context/ShopContext.jsx'
import { useDialog } from '../hooks/useDialog.js'

export default function SearchOverlay() {
  const { isSearchOpen, setSearchOpen, openQuickView, products, language, t } = useShop()
  const [query, setQuery] = useState('')
  const close = useCallback(() => {
    setSearchOpen(false)
    setQuery('')
  }, [setSearchOpen])
  const ref = useDialog(isSearchOpen, close)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => `${p.name} ${p.hindiName || ''} ${p.description || ''}`.toLowerCase().includes(q))
  }, [products, query])

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex justify-center px-4 pt-20">
          <motion.div
            className="absolute inset-0 bg-forest/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="relative h-fit w-full max-w-xl overflow-hidden rounded-3xl bg-ivory shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-gold/30 px-5">
              <Search className="size-5 text-gold" aria-hidden="true" />
              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>
              <input
                id="product-search"
                data-autofocus
                type="search"
                placeholder={t.search.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-16 flex-1 bg-transparent text-forest placeholder:text-forest/40 focus:outline-none"
              />
              <button type="button" onClick={close} aria-label="Close search" className="rounded-full p-2 hover:bg-cream">
                <X className="size-5" />
              </button>
            </div>
            <ul className="flex max-h-[60vh] flex-col overflow-y-auto p-2" aria-live="polite">
              {results.length === 0 && <li className="p-6 text-center text-forest/60">{t.search.noResults}</li>}
              {results.map((product) => {
                const localized = getLocalizedProduct(product, language)
                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        close()
                        openQuickView(product.id)
                      }}
                      className="flex w-full items-center gap-4 rounded-2xl p-3 text-left hover:bg-cream"
                    >
                      <img src={product.image} alt="" width={56} height={56} className="size-14 rounded-xl object-cover" />
                      <span className="flex flex-1 flex-col">
                        <span className="font-semibold text-forest">{localized.displayName}</span>
                        <span className="text-sm text-forest/60">{product.weight}</span>
                      </span>
                      <span className="font-serif text-lg text-brand">{formatPrice(product.price)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
