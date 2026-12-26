import { CreditCard } from 'lucide-react'
import { RECENT_ORDERS_DEMO, formatINR } from '../../data/adminData.js'

export default function Payments() {
  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <CreditCard className="size-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">Payments &amp; Settlements</h2>
              <p className="text-sm text-ink/65">UPI, Card, and Cash on Delivery transaction overview.</p>
            </div>
          </div>
          <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 text-xs font-semibold text-brand">
            Demo Placeholder Module
          </span>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gold/25 text-xs uppercase tracking-wider text-ink/55">
                <th className="py-3 pr-3">Order ID</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Method</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Amount</th>
                <th className="py-3 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {RECENT_ORDERS_DEMO.map((row) => (
                <tr key={row.id} className="hover:bg-ivory">
                  <td className="py-3 pr-3 font-semibold text-forest">#{row.id}</td>
                  <td className="px-3 py-3">{row.customerName}</td>
                  <td className="px-3 py-3 text-xs font-medium">{row.paymentMethod}</td>
                  <td className="px-3 py-3 text-xs text-ink/65">{row.date}</td>
                  <td className="px-3 py-3 font-serif font-semibold text-brand">{formatINR(row.amount)}</td>
                  <td className="py-3 pl-3 text-right">
                    <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs font-semibold text-forest">
                      {row.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
