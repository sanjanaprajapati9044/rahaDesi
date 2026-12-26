import { useEffect, useState } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import Button from '../Button.jsx'
import { useShop } from '../../context/ShopContext.jsx'

export default function EditProfileView({ profile, onSave, onBack }) {
  const { t } = useShop()
  const [form, setForm] = useState({
    fullName: profile?.fullName || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    altPhone: profile?.altPhone || '',
    dob: profile?.dob || '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm({
      fullName: profile?.fullName || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      altPhone: profile?.altPhone || '',
      dob: profile?.dob || '',
    })
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim()) return setError('Full name is required.')
    if (!form.phone.trim()) return setError('Phone number is required.')
    if (!form.email.trim() || !form.email.includes('@')) return setError('Valid email address is required.')

    try {
      setSaving(true)
      await onSave({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        altPhone: form.altPhone.trim(),
        dob: form.dob,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save profile details.')
    } finally {
      setSaving(false)
    }
  }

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
          <h2 className="font-serif text-2xl text-forest">{t.settings.editTitle}</h2>
          <p className="text-xs text-forest/65 sm:text-sm">{t.settings.editSub}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 lg:mt-6">
        {error && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="font-semibold text-forest">{t.settings.fullName}</span>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">{t.settings.email}</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">{t.settings.phone}</span>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">{t.settings.altPhone}</span>
            <input
              type="tel"
              value={form.altPhone}
              onChange={(e) => setForm((p) => ({ ...p, altPhone: e.target.value }))}
              placeholder="+91..."
              className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">{t.settings.dob}</span>
            <input
              type="date"
              value={form.dob}
              onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
              className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
            />
          </label>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gold/25 pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline-dark" onClick={onBack} disabled={saving}>
            {t.settings.cancel}
          </Button>
          <Button type="submit" variant="green" className="gap-2" disabled={saving}>
            <Save className="size-4" /> {t.settings.saveChanges}
          </Button>
        </div>
      </form>
    </div>
  )
}
