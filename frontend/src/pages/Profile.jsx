import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Save,
  User,
  X,
} from 'lucide-react'
import PageBanner from '../components/PageBanner.jsx'
import Button from '../components/Button.jsx'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'

function getInitials(name) {
  const parts = String(name || 'RD')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'RD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function Profile() {
  const { profile, updateProfile, orders, notify } = useShop()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'orders' ? 'orders' : 'details'

  const [activeTab, setActiveTab] = useState(initialTab)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(profile)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(profile)
  }, [profile])

  useEffect(() => {
    if (searchParams.get('tab') === 'orders') {
      setActiveTab('orders')
    }
  }, [searchParams])

  const switchTab = (tab) => {
    setActiveTab(tab)
    setSearchParams(tab === 'orders' ? { tab: 'orders' } : {}, { replace: true })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim()) return setError('Full name is required.')
    if (!form.phone.trim()) return setError('Phone number is required.')
    if (!form.email.trim() || !form.email.includes('@')) return setError('Valid email address is required.')
    if (!form.address.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      return setError('Please complete your full delivery address and PIN code.')
    }

    updateProfile({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      altPhone: form.altPhone.trim(),
      address: form.address.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      deliveryNotes: form.deliveryNotes.trim(),
    })
    setEditing(false)
  }

  const handleCancel = () => {
    setForm(profile)
    setError('')
    setEditing(false)
  }

  const handlePreferenceChange = (key, value) => {
    updateProfile({ [key]: value })
  }

  return (
    <main id="main">
      <PageBanner
        eyebrow="My Account"
        title="Your Profile"
        subtitle="अपनी व्यक्तिगत जानकारी, डिलीवरी पता और ऑर्डर विवरण यहाँ से आसानी से अपडेट करें।"
      />

      <section className="bg-ivory py-10 sm:py-14 lg:py-20">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 sm:px-6">
          <div className="flex w-full gap-2 overflow-x-auto rounded-full border border-gold/30 bg-cream p-1.5 sm:w-fit">
            <button
              type="button"
              onClick={() => switchTab('details')}
              className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
                activeTab === 'details' ? 'bg-forest text-ivory' : 'text-forest/75 hover:text-forest'
              }`}
            >
              Profile &amp; Address
            </button>
            <button
              type="button"
              onClick={() => switchTab('orders')}
              className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
                activeTab === 'orders' ? 'bg-forest text-ivory' : 'text-forest/75 hover:text-forest'
              }`}
            >
              My Orders ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => switchTab('preferences')}
              className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
                activeTab === 'preferences' ? 'bg-forest text-ivory' : 'text-forest/75 hover:text-forest'
              }`}
            >
              Preferences
            </button>
          </div>

          {activeTab === 'details' && (
            <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-8">
              <div className="flex flex-col gap-4 border-b border-gold/25 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-forest font-serif text-xl text-gold-light sm:size-16">
                    {getInitials(profile.fullName)}
                  </span>
                  <div>
                    <h2 className="font-serif text-2xl text-forest sm:text-3xl">{profile.fullName}</h2>
                    <p className="text-xs text-forest/65 sm:text-sm">
                      {editing ? 'Editing mode enabled — update your details below' : 'Your personal & delivery details'}
                    </p>
                  </div>
                </div>

                {!editing && (
                  <Button variant="green" className="w-full gap-2 sm:w-auto" onClick={() => setEditing(true)}>
                    <Pencil className="size-4" /> Edit Profile
                  </Button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSave} className="mt-6 flex flex-col gap-6">
                  {error && (
                    <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Full Name *</span>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Email Address *</span>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Mobile Number *</span>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Alternate Phone (optional)</span>
                      <input
                        type="tel"
                        value={form.altPhone}
                        onChange={(e) => setForm((p) => ({ ...p, altPhone: e.target.value }))}
                        placeholder="+91..."
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Date of Birth (optional)</span>
                      <input
                        type="date"
                        value={form.dob}
                        onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">PIN Code *</span>
                      <input
                        type="text"
                        required
                        value={form.pincode}
                        onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                      <span className="font-semibold text-forest">House / Street Address *</span>
                      <input
                        type="text"
                        required
                        value={form.address}
                        onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Landmark</span>
                      <input
                        type="text"
                        value={form.landmark}
                        onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">City *</span>
                      <input
                        type="text"
                        required
                        value={form.city}
                        onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">State *</span>
                      <input
                        type="text"
                        required
                        value={form.state}
                        onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-semibold text-forest">Delivery Instructions</span>
                      <input
                        type="text"
                        value={form.deliveryNotes}
                        onChange={(e) => setForm((p) => ({ ...p, deliveryNotes: e.target.value }))}
                        className="rounded-xl border border-gold/40 bg-ivory px-4 py-2.5 text-forest"
                      />
                    </label>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-gold/25 pt-4 sm:flex-row sm:justify-end">
                    <Button type="button" variant="outline-dark" className="gap-2" onClick={handleCancel}>
                      <X className="size-4" /> Cancel
                    </Button>
                    <Button type="submit" variant="green" className="gap-2">
                      <Save className="size-4" /> Save Profile
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="flex flex-col gap-4 rounded-2xl border border-gold/20 bg-ivory p-5">
                    <h3 className="flex items-center gap-2 font-serif text-xl text-forest">
                      <User className="size-5 text-gold" /> Personal Information
                    </h3>
                    <dl className="grid gap-3 text-sm">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">Full Name</dt>
                        <dd className="mt-0.5 font-medium text-forest">{profile.fullName}</dd>
                      </div>
                      <div>
                        <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/55">
                          <Mail className="size-3.5 text-gold" /> Email
                        </dt>
                        <dd className="mt-0.5 font-medium text-forest">{profile.email}</dd>
                      </div>
                      <div>
                        <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/55">
                          <Phone className="size-3.5 text-gold" /> Mobile Number
                        </dt>
                        <dd className="mt-0.5 font-medium text-forest">{profile.phone}</dd>
                      </div>
                      {profile.altPhone && (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">
                            Alternate Phone
                          </dt>
                          <dd className="mt-0.5 font-medium text-forest">{profile.altPhone}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">Date of Birth</dt>
                        <dd className="mt-0.5 font-medium text-forest">{profile.dob || 'Not added yet'}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-4 rounded-2xl border border-gold/20 bg-ivory p-5">
                    <h3 className="flex items-center gap-2 font-serif text-xl text-forest">
                      <MapPin className="size-5 text-gold" /> Saved Delivery Address
                    </h3>
                    <dl className="grid gap-3 text-sm">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">Street Address</dt>
                        <dd className="mt-0.5 font-medium text-forest">{profile.address}</dd>
                      </div>
                      {profile.landmark && (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">Landmark</dt>
                          <dd className="mt-0.5 font-medium text-forest">{profile.landmark}</dd>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">City</dt>
                          <dd className="mt-0.5 font-medium text-forest">{profile.city}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">State</dt>
                          <dd className="mt-0.5 font-medium text-forest">{profile.state}</dd>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">PIN Code</dt>
                          <dd className="mt-0.5 font-medium text-forest">{profile.pincode}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">
                            Payment Mode
                          </dt>
                          <dd className="mt-0.5 font-medium text-brand">{profile.preferredPayment}</dd>
                        </div>
                      </div>
                      {profile.deliveryNotes && (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-forest/55">
                            Delivery Note
                          </dt>
                          <dd className="mt-0.5 font-medium text-forest/80">{profile.deliveryNotes}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-col gap-4 rounded-[2rem] border border-gold/30 bg-cream/70 p-5 sm:p-8">
              <h3 className="font-serif text-2xl text-forest">Order History</h3>
              {orders.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-gold/20 bg-ivory py-14 text-center">
                  <Package className="size-10 text-gold" />
                  <div>
                    <p className="font-serif text-xl text-forest">No orders placed yet</p>
                    <p className="mt-1 text-sm text-forest/65">
                      Add items to your cart and place an order to track it here.
                    </p>
                  </div>
                  <Link
                    to="/products"
                    className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-forest"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-ivory p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-3">
                        <div>
                          <p className="font-serif text-lg text-forest">Order #{order.id}</p>
                          <p className="text-xs text-forest/60">
                            {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="size-3.5" /> {order.status}
                          </span>
                          <span className="font-serif text-xl text-brand">{formatPrice(order.total)}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.id}`}
                            className="flex items-center gap-3 rounded-xl border border-gold/20 bg-cream/60 px-3 py-2 text-xs"
                          >
                            <img src={item.image} alt="" className="size-10 rounded-lg object-cover" />
                            <div>
                              <p className="font-semibold text-forest">{item.name}</p>
                              <p className="text-forest/65">
                                {item.weight} × {item.quantity} · {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-forest/70">
                        <span className="font-semibold text-forest">Ship to:</span> {order.address}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="grid gap-6 rounded-[2rem] border border-gold/30 bg-cream/70 p-5 sm:p-8 md:grid-cols-2">
              <div className="flex flex-col gap-4 rounded-2xl border border-gold/20 bg-ivory p-5">
                <h3 className="flex items-center gap-2 font-serif text-xl text-forest">
                  <CreditCard className="size-5 text-gold" /> Preferred Payment Method
                </h3>
                <div className="flex flex-col gap-2.5">
                  {['Cash on Delivery (COD)', 'UPI (GPay / PhonePe / Paytm)', 'Debit / Credit Card'].map((mode) => (
                    <label
                      key={mode}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                        profile.preferredPayment === mode
                          ? 'border-brand bg-brand/5 text-brand'
                          : 'border-gold/25 bg-cream/40 text-forest'
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferredPayment"
                        checked={profile.preferredPayment === mode}
                        onChange={() => handlePreferenceChange('preferredPayment', mode)}
                        className="size-4 accent-brand"
                      />
                      {mode}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-5 rounded-2xl border border-gold/20 bg-ivory p-5">
                <h3 className="font-serif text-xl text-forest">Communication &amp; Language</h3>
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-semibold text-forest">Preferred Language</span>
                  <select
                    value={profile.preferredLanguage}
                    onChange={(e) => handlePreferenceChange('preferredLanguage', e.target.value)}
                    className="rounded-xl border border-gold/40 bg-cream/50 px-4 py-2.5 text-forest"
                  >
                    <option value="Hindi + English">Hindi + English</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="English">English</option>
                  </select>
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gold/25 bg-cream/50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-forest">WhatsApp Order Updates</p>
                    <p className="text-xs text-forest/65">Receive dispatch &amp; delivery alerts on WhatsApp</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(profile.whatsappUpdates)}
                    onChange={(e) => {
                      handlePreferenceChange('whatsappUpdates', e.target.checked)
                      notify(e.target.checked ? 'WhatsApp updates enabled' : 'WhatsApp updates paused')
                    }}
                    className="size-5 accent-brand"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
