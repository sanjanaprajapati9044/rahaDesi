import { TicketPercent } from 'lucide-react'

const DEMO_COUPONS = [
  { code: 'DESI10', discount: '10% OFF', minOrder: '₹499', status: 'Active (Demo)' },
  { code: 'RAAB50', discount: '₹50 OFF', minOrder: '₹399', status: 'Active (Demo)' },
  { code: 'FESTIVE15', discount: '15% OFF', minOrder: '₹999', status: 'Scheduled (Demo)' },
]

export default function Coupons() {
  return (
    <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <TicketPercent className="size-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">Coupons &amp; Offers</h2>
            <p className="text-sm text-ink/65">Promotional discount codes ready for future Express API integration.</p>
          </div>
        </div>
        <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 text-xs font-semibold text-brand">
          Demo Placeholder Module
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {DEMO_COUPONS.map((coupon) => (
          <div key={coupon.code} className="rounded-2xl border border-gold/30 bg-ivory p-4">
            <p className="font-serif text-xl font-semibold tracking-wider text-forest">{coupon.code}</p>
            <p className="mt-1 text-sm font-bold text-brand">{coupon.discount}</p>
            <p className="mt-1 text-xs text-ink/65">Min. Order: {coupon.minOrder}</p>
            <span className="mt-3 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-forest ring-1 ring-gold/30">
              {coupon.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
