import { ArrowLeft, Check } from 'lucide-react'
import { useShop } from '../../context/ShopContext.jsx'

export default function PaymentSettingsView({ value, onSelect, onBack }) {
  const { t } = useShop()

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
          <h2 className="font-serif text-2xl text-forest">{t.settings.paymentTitle}</h2>
          <p className="text-xs text-forest/65 sm:text-sm">{t.settings.paymentSub}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:mt-5">
        {t.settings.paymentModes.map((mode) => {
          const selected = value === mode.id
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelect(mode.id, mode.label)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                selected
                  ? 'border-forest bg-forest text-ivory shadow-xs'
                  : 'border-gold/30 bg-ivory text-forest hover:border-gold'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">{mode.label}</p>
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
