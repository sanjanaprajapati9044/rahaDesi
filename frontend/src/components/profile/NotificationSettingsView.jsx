import { ArrowLeft } from 'lucide-react'
import { useShop } from '../../context/ShopContext.jsx'

export default function NotificationSettingsView({ profile, onToggle, onBack }) {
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
          <h2 className="font-serif text-2xl text-forest">{t.settings.notificationsTitle}</h2>
          <p className="text-xs text-forest/65 sm:text-sm">{t.settings.notificationsSub}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:mt-5">
        {t.settings.notifItems.map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-ivory px-4 py-3.5"
          >
            <div>
              <p className="text-sm font-semibold text-forest">{item.label}</p>
              <p className="text-xs text-forest/65">{item.description}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(profile[item.key])}
              onChange={(e) => onToggle(item.key, e.target.checked, item.label)}
              className="size-5 shrink-0 accent-brand"
            />
          </label>
        ))}
      </div>
    </div>
  )
}
