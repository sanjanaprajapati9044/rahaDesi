import { Link } from 'react-router-dom'
import { BEST_SELLING_PRODUCTS_DEMO, formatINR } from '../../data/adminData.js'

export default function BestSellingProducts({ liveProducts = [] }) {
  const items = BEST_SELLING_PRODUCTS_DEMO.map((demoItem) => {
    const liveMatch = liveProducts.find((p) => p.slug === demoItem.slug)
    return {
      ...demoItem,
      price: liveMatch?.price ?? demoItem.price,
      weight: liveMatch?.weight ?? demoItem.weight,
      image: liveMatch?.image ?? demoItem.image,
      stockRemaining: liveMatch?.stockCount ?? demoItem.stockRemaining,
    }
  })

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-forest">Best Selling Products</h2>
            <span className="rounded-full border border-gold/35 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
              Demo Metrics
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink/60">Top performing RAHA DESI items</p>
        </div>
        <Link to="/admin/products" className="text-xs font-bold text-brand hover:underline">
          Manage Catalog →
        </Link>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.slug}
            className="flex flex-col gap-3 rounded-2xl border border-gold/20 bg-ivory p-4 transition hover:border-gold/50"
          >
            <div className="flex items-center gap-3.5">
              <img
                src={item.image}
                alt={item.name}
                className="size-16 shrink-0 rounded-xl border border-gold/25 bg-white object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-base font-semibold text-forest">{item.name}</p>
                <p className="text-xs text-ink/65">
                  {item.weight} · <span className="font-semibold text-brand">{formatINR(item.price)}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-gold/15 pt-3 text-center">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink/55">Units Sold</p>
                <p className="font-serif text-base font-semibold text-forest">{item.unitsSold}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink/55">Revenue</p>
                <p className="font-serif text-base font-semibold text-brand">{formatINR(item.revenue)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink/55">Stock Left</p>
                <p
                  className={`font-serif text-base font-semibold ${
                    item.stockRemaining <= 10 ? 'text-red-600' : 'text-forest'
                  }`}
                >
                  {item.stockRemaining}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
