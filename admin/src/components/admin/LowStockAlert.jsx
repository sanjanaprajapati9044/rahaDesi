import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight } from 'lucide-react'
import { LOW_STOCK_ALERTS_DEMO } from '../../data/adminData.js'

export default function LowStockAlert({ liveProducts = [] }) {
  const navigate = useNavigate()

  const liveLowStock = liveProducts
    .filter((p) => typeof p.stockCount === 'number' && p.stockCount <= 15)
    .map((p) => ({
      slug: p.slug,
      name: `${p.name} (${p.weight})`,
      currentStock: p.stockCount,
      severity: p.stockCount <= 5 ? 'critical' : 'warning',
      warning:
        p.stockCount <= 5
          ? `Critical: Only ${p.stockCount} units left`
          : `Low inventory: ${p.stockCount} units remaining`,
    }))

  const alerts = liveLowStock.length ? liveLowStock : LOW_STOCK_ALERTS_DEMO

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertTriangle className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-forest">Low Stock Alerts</h2>
            <p className="text-xs text-ink/60">Items requiring restock attention</p>
          </div>
        </div>
        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">
          {alerts.length} Alerts
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {alerts.map((item) => {
          const isCritical = item.severity === 'critical'
          return (
            <li
              key={item.slug}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                isCritical ? 'border-red-200 bg-red-50/50' : 'border-amber-200 bg-amber-50/40'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                <p className={`text-xs font-medium ${isCritical ? 'text-red-700' : 'text-amber-800'}`}>
                  {item.warning} · Current stock: <strong>{item.currentStock}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/admin/products?edit=${encodeURIComponent(item.slug)}`)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-semibold text-gold-light transition hover:bg-brand"
              >
                Update Stock <ArrowUpRight className="size-3.5" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
