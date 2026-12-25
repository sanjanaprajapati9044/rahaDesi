import { ArrowLeft, Check } from 'lucide-react'

const PAYMENT_MODES = [
  { id: 'Cash on Delivery (COD)', sub: 'Pay in cash or UPI when your order arrives' },
  { id: 'UPI (GPay / PhonePe)', sub: 'Fast and zero-fee instant UPI checkout' },
  { id: 'Debit / Credit Card', sub: 'Visa, Mastercard, RuPay supported' },
]

export default function PaymentSettingsView({ value, onSelect, onBack }) {
  return (
    <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-8">
      <div className="hidden items-center gap-3 border-b border-gold/25 pb-4 lg:flex">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to profile"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-ivory text-forest transition hover:bg-cream"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h2 className="font-serif text-2xl text-forest">Default Payment Method</h2>
          <p className="text-xs text-forest/65 sm:text-sm">Used automatically during quick checkout</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:mt-5">
        {PAYMENT_MODES.map((mode) => {
          const selected = value === mode.id
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelect(mode.id, `Default payment: ${mode.id}`)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                selected
                  ? 'border-forest bg-forest text-ivory shadow-xs'
                  : 'border-gold/30 bg-ivory text-forest hover:border-gold'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">{mode.id}</p>
                <p className={`text-xs ${selected ? 'text-gold-light' : 'text-forest/60'}`}>{mode.sub}</p>
              </div>
              {selected && (
                <span className="flex size-6 items-center justify-center rounded-full bg-gold text-forest">
                  <Check className="size-4" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
