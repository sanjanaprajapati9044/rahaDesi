import { Link } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  CreditCard,
  Globe,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
} from 'lucide-react'
import EditProfileView from '../components/profile/EditProfileView.jsx'
import LanguageSettingsView from '../components/profile/LanguageSettingsView.jsx'
import NotificationSettingsView from '../components/profile/NotificationSettingsView.jsx'
import PaymentSettingsView from '../components/profile/PaymentSettingsView.jsx'
import HelpCenterView from '../components/profile/HelpCenterView.jsx'
import AboutUsView from '../components/profile/AboutUsView.jsx'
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

function SettingRow({ icon: Icon, title, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-gold/20 bg-ivory px-4 py-3.5 text-left transition hover:border-gold hover:bg-cream/60"
    >
      <span className="flex min-w-0 items-center gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="truncate text-sm font-semibold text-forest">{title}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-forest/45" aria-hidden="true" />
    </button>
  )
}

export default function Profile() {
  const { profile, updateProfile, orders, notify, profileSection: activeSection, setProfileSection: setActiveSection } =
    useShop()

  const updateSetting = (key, value, message) => {
    updateProfile({ [key]: value })
    if (message) notify(message)
  }

  return (
    <main id="main" className="bg-ivory">
      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 sm:px-6">
          <div className="hidden flex-col gap-1 lg:flex">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">My Account</p>
            <h1 className="font-serif text-3xl text-forest sm:text-4xl">Your Profile</h1>
          </div>

          {activeSection === 'edit' && (
            <EditProfileView
              profile={profile}
              onSave={(values) => {
                updateProfile(values)
                setActiveSection(null)
              }}
              onBack={() => setActiveSection(null)}
            />
          )}

          {activeSection === 'language' && (
            <LanguageSettingsView
              value={profile.preferredLanguage}
              onSelect={(lang, msg) => updateSetting('preferredLanguage', lang, msg)}
              onBack={() => setActiveSection(null)}
            />
          )}

          {activeSection === 'notifications' && (
            <NotificationSettingsView
              profile={profile}
              onToggle={(key, val, msg) => updateSetting(key, val, msg)}
              onBack={() => setActiveSection(null)}
            />
          )}

          {activeSection === 'payment' && (
            <PaymentSettingsView
              value={profile.preferredPayment}
              onSelect={(mode, msg) => updateSetting('preferredPayment', mode, msg)}
              onBack={() => setActiveSection(null)}
            />
          )}

          {activeSection === 'help' && <HelpCenterView onBack={() => setActiveSection(null)} />}

          {activeSection === 'about' && <AboutUsView onBack={() => setActiveSection(null)} />}

          {activeSection === null && (
            <>
              {/* Compact User Summary Card (Important Info + small side Edit button) */}
              <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-forest font-serif text-lg text-gold-light sm:size-16 sm:text-xl">
                      {getInitials(profile.fullName)}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <h2 className="truncate font-serif text-xl text-forest sm:text-2xl">{profile.fullName}</h2>
                      <p className="inline-flex items-center gap-1.5 text-xs text-forest/80 sm:text-sm">
                        <Phone className="size-3.5 shrink-0 text-gold" /> {profile.phone}
                      </p>
                      <p className="inline-flex items-center gap-1.5 truncate text-xs text-forest/70 sm:text-sm">
                        <Mail className="size-3.5 shrink-0 text-gold" /> {profile.email}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs text-forest/70">
                        <MapPin className="size-3.5 shrink-0 text-gold" />
                        {profile.city}, {profile.state} – {profile.pincode}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSection('edit')}
                    aria-label="Edit profile"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/25 bg-ivory px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-ivory"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>

              {/* My Orders & About Us Shortcuts */}
              <div className="flex flex-col gap-3">
                <Link
                  to="/orders"
                  className="flex items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-cream/70 px-5 py-4 transition hover:border-gold"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-gold-light">
                      <Package className="size-5" />
                    </span>
                    <p className="text-sm font-semibold text-forest">My Orders ({orders.length})</p>
                  </div>
                  <ChevronRight className="size-5 text-forest/45" />
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveSection('about')}
                  className="flex w-full items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-cream/70 px-5 py-4 text-left transition hover:border-gold"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-gold-light">
                      <Info className="size-5" />
                    </span>
                    <p className="text-sm font-semibold text-forest">About Us</p>
                  </div>
                  <ChevronRight className="size-5 text-forest/45" />
                </button>
              </div>

              {/* Account Settings Menu Card (Clickable rows opening dedicated components) */}
              <div className="flex flex-col gap-3 rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-6">
                <h2 className="px-1 pb-1 font-serif text-xl text-forest">Account Settings</h2>

                <SettingRow icon={Globe} title="Choose Language" onClick={() => setActiveSection('language')} />

                <SettingRow
                  icon={Bell}
                  title="Notification Settings"
                  onClick={() => setActiveSection('notifications')}
                />

                <SettingRow
                  icon={CreditCard}
                  title="Default Payment Method"
                  onClick={() => setActiveSection('payment')}
                />

                <SettingRow icon={HelpCircle} title="Help Center" onClick={() => setActiveSection('help')} />
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
