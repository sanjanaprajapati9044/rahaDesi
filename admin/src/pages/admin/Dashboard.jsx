import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  Download,
  FileEdit,
  Plus,
  ShoppingBag,
  TicketPercent,
} from 'lucide-react'
import StatCard from '../../components/admin/StatCard.jsx'
import SalesChart from '../../components/admin/SalesChart.jsx'
import RecentOrders from '../../components/admin/RecentOrders.jsx'
import BestSellingProducts from '../../components/admin/BestSellingProducts.jsx'
import LowStockAlert from '../../components/admin/LowStockAlert.jsx'
import {
  DATE_RANGES,
  DEMO_STAT_CARDS,
  ORDER_STATUS_OVERVIEW,
  QUICK_ACTIONS,
  SALES_ANALYTICS_BY_RANGE,
} from '../../data/adminData.js'
import { getAdminProducts, getStats } from '../../services/api.js'

const QUICK_ACTION_ICONS = {
  'Add New Product': Plus,
  'Manage Orders': ShoppingBag,
  'Add Coupon': TicketPercent,
  'Edit Homepage Slider': FileEdit,
  'View Reports': BarChart3,
}

export default function Dashboard() {
  const navigate = useNavigate()
  const outlet = useOutletContext() || {}
  const headerSearch = outlet.headerSearch || ''
  const notify = outlet.notify || (() => {})

  const [range, setRange] = useState('30d')
  const [customDates, setCustomDates] = useState({ from: '2026-12-01', to: '2026-12-26' })
  const [liveStats, setLiveStats] = useState(null)
  const [liveProducts, setLiveProducts] = useState([])

  useEffect(() => {
    Promise.allSettled([getStats(), getAdminProducts()]).then(([statsRes, prodsRes]) => {
      if (statsRes.status === 'fulfilled') setLiveStats(statsRes.value)
      if (prodsRes.status === 'fulfilled' && Array.isArray(prodsRes.value)) {
        setLiveProducts(prodsRes.value)
      }
    })
  }, [])

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    [],
  )

  const statCards = useMemo(() => {
    const lowStockLive = liveProducts.filter((p) => typeof p.stockCount === 'number' && p.stockCount <= 15).length
    return DEMO_STAT_CARDS.map((card) => {
      if (card.id === 'products' && liveStats?.totalProducts !== undefined) {
        return {
          ...card,
          value: String(liveStats.totalProducts),
          subtitle: liveStats.database === 'connected' ? 'Live MongoDB catalog' : 'Active catalog SKUs',
        }
      }
      if (card.id === 'lowStock' && liveProducts.length > 0 && lowStockLive > 0) {
        return {
          ...card,
          value: String(lowStockLive),
          subtitle: 'Live catalog threshold ≤ 15',
        }
      }
      return card
    })
  }, [liveProducts, liveStats])

  const handleDownloadReport = () => {
    const rows = SALES_ANALYTICS_BY_RANGE[range] || SALES_ANALYTICS_BY_RANGE['30d']
    const csv = [
      'Period,Revenue (INR),Orders (Demo)',
      ...rows.map((r) => `${r.label},${r.revenue},${r.orders}`),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `raha-desi-demo-report-${range}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify(`Downloaded demo report (${DATE_RANGES.find((d) => d.id === range)?.label || range})`)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* A. Welcome Section */}
      <section className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-2xl font-semibold text-forest sm:text-3xl">Welcome Back, Admin!</h2>
            <span className="rounded-full border border-gold/40 bg-ivory px-3 py-0.5 text-[11px] font-semibold text-brand">
              Demo Placeholder Metrics · API Ready
            </span>
          </div>
          <p className="mt-1 text-sm text-ink/65">Here is what&apos;s happening with RAHA DESI today.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-semibold text-forest">
            <Calendar className="size-3.5 text-gold" aria-hidden="true" />
            {todayFormatted}
          </span>

          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Select date range"
            className="rounded-full border border-gold/35 bg-ivory px-3.5 py-2 text-xs font-semibold text-forest focus:border-brand focus:outline-none"
          >
            {DATE_RANGES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>

          {range === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customDates.from}
                onChange={(e) => setCustomDates((p) => ({ ...p, from: e.target.value }))}
                aria-label="Start date"
                className="rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-xs text-forest"
              />
              <span className="text-xs text-ink/50">to</span>
              <input
                type="date"
                value={customDates.to}
                onChange={(e) => setCustomDates((p) => ({ ...p, to: e.target.value }))}
                aria-label="End date"
                className="rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-xs text-forest"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-ivory shadow-xs transition hover:bg-forest"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download Report
          </button>
        </div>
      </section>

      {/* B. Order Status Overview Cards (Top Quick-Action Pipeline) */}
      <section aria-label="Order status overview" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-lg font-semibold text-forest sm:text-xl">Order Status Overview</h2>
            <span className="rounded-full border border-gold/35 bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
              Demo
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
            className="text-xs font-bold text-brand transition hover:text-forest hover:underline"
          >
            Manage All Orders →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {ORDER_STATUS_OVERVIEW.map((status) => (
            <button
              key={status.id}
              type="button"
              onClick={() => navigate(`/admin/orders?status=${encodeURIComponent(status.label)}`)}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-gold/25 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-ink/75">
                  <span className={`size-2.5 shrink-0 rounded-full ${status.dotClass}`} aria-hidden="true" />
                  <span className="truncate">{status.label}</span>
                </span>
                <ArrowUpRight className="size-3.5 shrink-0 text-ink/35 transition group-hover:text-brand" aria-hidden="true" />
              </div>

              <div className="flex items-end justify-between gap-2">
                <span className="font-serif text-2xl font-semibold text-forest sm:text-3xl">{status.count}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${status.badgeClass}`}>
                  View
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* C. 6 Statistics Cards (3-col desktop, 2-col tablet, 1-col mobile) */}
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((stat, index) => (
          <StatCard key={stat.id} stat={stat} index={index} />
        ))}
      </section>

      {/* D. Sales Analytics Chart */}
      <SalesChart range={range} onRangeChange={setRange} />
    </div>
  )
}
