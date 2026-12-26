import { useOutletContext, useSearchParams } from 'react-router-dom'
import RecentOrders from '../../components/admin/RecentOrders.jsx'
import { ORDER_STATUS_OVERVIEW } from '../../data/adminData.js'

export default function Orders() {
  const outlet = useOutletContext() || {}
  const headerSearch = outlet.headerSearch || ''
  const [searchParams, setSearchParams] = useSearchParams()
  const activeStatus = searchParams.get('status') || 'All'

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">Orders Pipeline</h2>
            <p className="text-sm text-ink/65">
              Click any status card to filter orders (Demo placeholder module ready for MongoDB API).
            </p>
          </div>
          <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 text-xs font-semibold text-brand">
            Demo Placeholder Module
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ORDER_STATUS_OVERVIEW.map((item) => {
            const isSelected = activeStatus === item.label
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSearchParams(isSelected ? {} : { status: item.label }, { replace: true })}
                className={`rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-forest bg-forest text-ivory shadow-xs'
                    : 'border-gold/20 bg-ivory text-ink hover:border-gold'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className={`size-2 rounded-full ${item.dotClass}`} />
                  <span className={isSelected ? 'text-gold-light' : 'text-ink/70'}>{item.label}</span>
                </div>
                <p className={`mt-2 font-serif text-2xl font-semibold ${isSelected ? 'text-ivory' : 'text-forest'}`}>
                  {item.count}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      <RecentOrders externalSearch={headerSearch} initialStatus={activeStatus} />
    </div>
  )
}
