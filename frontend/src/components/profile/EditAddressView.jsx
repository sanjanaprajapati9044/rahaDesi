import { useEffect, useState } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import Button from '../Button.jsx'
import { useShop } from '../../context/ShopContext.jsx'

export default function EditAddressView({ profile, onSave, onBack, compact = false }) {
  const { t } = useShop()
  const [form, setForm] = useState({
    address: profile?.address || '',
    landmark: profile?.landmark || '',
    city: profile?.city || '',
    state: profile?.state || '',
    pincode: profile?.pincode || '',
    deliveryNotes: profile?.deliveryNotes || '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm({
      address: profile?.address || '',
      landmark: profile?.landmark || '',
      city: profile?.city || '',
      state: profile?.state || '',
      pincode: profile?.pincode || '',
      deliveryNotes: profile?.deliveryNotes || '',
    })
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.address.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      return setError('Please complete your full delivery address and PIN code.')
    }

    try {
      setSaving(true)
      await onSave({
        address: form.address.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        deliveryNotes: form.deliveryNotes.trim(),
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save delivery address.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={compact ? 'flex flex-col gap-3' : 'rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-8'}>
      {!compact && (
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
            <h2 className="font-serif text-2xl text-forest">{t.settings.addressTitle}</h2>
            <p className="text-xs text-forest/65 sm:text-sm">{t.settings.addressSub}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className={`flex flex-col ${compact ? 'gap-3' : 'gap-5 lg:mt-6'}`}>
        {error && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 sm:text-sm">
            {error}
          </div>
        )}

        <div className={`grid ${compact ? 'gap-2.5 sm:grid-cols-2' : 'gap-4 sm:grid-cols-2'}`}>
          <label className="flex flex-col gap-1 text-xs sm:col-span-2 sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.address}</span>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.landmark}</span>
            <input
              type="text"
              value={form.landmark}
              onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.pincode}</span>
            <input
              type="text"
              required
              value={form.pincode}
              onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.city}</span>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.state}</span>
            <input
              type="text"
              required
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs sm:col-span-2 sm:text-sm">
            <span className="font-semibold text-forest">{t.settings.deliveryNotes}</span>
            <input
              type="text"
              value={form.deliveryNotes}
              onChange={(e) => setForm((p) => ({ ...p, deliveryNotes: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-forest"
            />
          </label>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-gold/25 pt-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline-dark" className={compact ? 'py-2 text-xs' : ''} onClick={onBack} disabled={saving}>
            {t.settings.cancel}
          </Button>
          <Button type="submit" variant="green" className={`gap-2 ${compact ? 'py-2 text-xs' : ''}`} disabled={saving}>
            <Save className="size-4" /> {t.settings.saveAddress}
          </Button>
        </div>
      </form>
    </div>
  )
}
