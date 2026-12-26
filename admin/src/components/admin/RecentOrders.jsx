import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Search, X } from 'lucide-react'
import { RECENT_ORDERS_DEMO, formatINR } from '../../data/adminData.js'

const STATUS_BADGE = {
  'New Orders': 'bg-sky-50 text-sky-800 border-sky-200',
  Processing: 'bg-amber-50 text-amber-800 border-amber-200',
  Packed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Shipped: 'bg-emerald-50 text-brand border-emerald-200',
  Delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
}

const PAYMENT_BADGE = {
  Paid: 'bg-emerald-50 text-emerald-700',
  'COD Pending': 'bg-amber-50 text-amber-800',
  Refunded: 'bg-red-50 text-red-700',
}

const FILTER_OPTIONS = ['All', 'New Orders', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled']

export default function RecentOrders({ externalSearch = '', initialStatus = 'All' }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState(
    FILTER_OPTIONS.includes(initialStatus) ? initialStatus : 'All',
  )
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    if (FILTER_OPTIONS.includes(initialStatus)) {
      setStatusFilter(initialStatus)
    }
  }, [initialStatus])

  const query = (search || externalSearch).trim().toLowerCase()

  const filteredOrders = useMemo(() => {
    return RECENT_ORDERS_DEMO.filter((order) => {
      if (statusFilter !== 'All' && order.orderStatus !== statusFilter) return false
      if (!query) return true
      return `${order.id} ${order.customerName} ${order.product} ${order.city}`
        .toLowerCase()
        .includes(query)
    })
  }, [query, statusFilter])

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-forest">Recent Orders</h2>
            <span className="rounded-full border border-gold/35 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
              Demo Data
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink/60">Latest customer orders across India</p>
        </div>

        <Link
          to="/admin/orders"
          className="text-xs font-bold text-brand transition hover:text-forest hover:underline sm:text-sm"
        >
          View All Orders →
        </Link>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[210px] flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer, product..."
            className="w-full rounded-full border border-gold/30 bg-ivory py-1.5 pl-9 pr-4 text-xs text-ink focus:border-brand focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="rounded-full border border-gold/30 bg-ivory px-3.5 py-1.5 text-xs font-semibold text-forest focus:border-brand focus:outline-none sm:text-sm"
        >
          {FILTER_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              Status: {opt}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gold/25 text-xs uppercase tracking-wider text-ink/55">
              <th className="py-3 pr-3">Order ID</th>
              <th className="px-3 py-3">Customer Name</th>
              <th className="px-3 py-3">Product</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Amount</th>
              <th className="px-3 py-3">Payment Status</th>
              <th className="px-3 py-3">Order Status</th>
              <th className="py-3 pl-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-ink/55">
                  No matching demo orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-ivory">
                  <td className="py-3.5 pr-3 font-semibold text-forest">#{order.id}</td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-ink">{order.customerName}</p>
                    <p className="text-[11px] text-ink/55">{order.city}</p>
                  </td>
                  <td className="px-3 py-3.5 text-xs text-ink/80">
                    {order.product} × {order.quantity}
                  </td>
                  <td className="px-3 py-3.5 text-xs text-ink/65">{order.date}</td>
                  <td className="px-3 py-3.5 font-serif font-semibold text-brand">{formatINR(order.amount)}</td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        PAYMENT_BADGE[order.paymentStatus] || 'bg-cream text-forest'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[order.orderStatus] || 'bg-cream text-forest'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1 rounded-full border border-brand/25 px-3 py-1 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
                    >
                      <Eye className="size-3.5" /> View Order Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Order Cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {filteredOrders.length === 0 ? (
          <li className="py-8 text-center text-sm text-ink/55">No matching demo orders found.</li>
        ) : (
          filteredOrders.map((order) => (
            <li key={order.id} className="flex flex-col gap-2.5 rounded-2xl border border-gold/25 bg-ivory p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-forest">#{order.id}</span>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_BADGE[order.orderStatus] || 'bg-cream text-forest'
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">{order.customerName}</p>
                <p className="text-xs text-ink/70">
                  {order.product} × {order.quantity}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-gold/15 pt-2 text-xs">
                <div>
                  <span className="font-serif text-base font-semibold text-brand">{formatINR(order.amount)}</span>
                  <span className="ml-2 text-ink/55">· {order.paymentStatus}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 font-semibold text-white"
                >
                  <Eye className="size-3.5" /> Details
                </button>
              </div>
            </li>
          ))
        )}
      </ul>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            className="w-full max-w-md rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gold/20 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">Demo Order Preview</p>
                <h3 id="order-detail-title" className="font-serif text-xl font-semibold text-forest">
                  Order #{selectedOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="rounded-full p-1.5 text-ink/60 hover:bg-ivory"
              >
                <X className="size-5" />
              </button>
            </div>

            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-ink/60">Customer</dt>
                <dd className="font-semibold text-ink">{selectedOrder.customerName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink/60">Contact &amp; City</dt>
                <dd className="text-right text-ink">
                  {selectedOrder.phone} · {selectedOrder.city}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink/60">Item</dt>
                <dd className="text-right font-medium text-ink">
                  {selectedOrder.product} × {selectedOrder.quantity}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink/60">Order Date</dt>
                <dd className="text-ink">{selectedOrder.date}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink/60">Payment</dt>
                <dd className="font-medium text-ink">
                  {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-gold/20 pt-3">
                <dt className="font-semibold text-forest">Total Amount</dt>
                <dd className="font-serif text-xl font-semibold text-brand">{formatINR(selectedOrder.amount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  )
}
