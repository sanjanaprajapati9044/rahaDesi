import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  CreditCard,
  Globe,
  HelpCircle,
  Info,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import EditProfileView from '../components/profile/EditProfileView.jsx'
import EditAddressView from '../components/profile/EditAddressView.jsx'
import LanguageSettingsView from '../components/profile/LanguageSettingsView.jsx'
import NotificationSettingsView from '../components/profile/NotificationSettingsView.jsx'
import PaymentSettingsView from '../components/profile/PaymentSettingsView.jsx'
import HelpCenterView from '../components/profile/HelpCenterView.jsx'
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
  const navigate = useNavigate()
  const {
    user,
    isAuthenticated,
    authLoading,
    logout,
    profile,
    updateProfile,
    orders,
    notify,
    profileSection: activeSection,
    setProfileSection: setActiveSection,
    t,
  } = useShop()

  const updateSetting = async (key, value, message) => {
    try {
      await updateProfile({ [key]: value }, { silent: true })
      if (message) notify(message)
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to save setting.')
    }
  }

  const locationSummary = [user?.city, user?.state, user?.pincode].filter(Boolean).join(', ')

  return (
    <main id="main" className="bg-ivory">
      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 sm:px-6">
          <div className="hidden flex-col gap-1 lg:flex">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{t.profile.eyebrow}</p>
            <h1 className="font-serif text-3xl text-forest sm:text-4xl">{t.profile.title}</h1>
          </div>

          {authLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-[2rem] border border-gold/30 bg-cream/70 py-14 text-sm text-forest/70">
              <Loader2 className="size-5 animate-spin text-gold" /> {t.profile.loading}
            </div>
          ) : (
            <>
              {isAuthenticated && activeSection === 'edit' && (
                <EditProfileView
                  profile={user}
                  onSave={async (values) => {
                    await updateProfile(values)
                    setActiveSection(null)
                  }}
                  onBack={() => setActiveSection(null)}
                />
              )}

              {isAuthenticated && activeSection === 'address' && (
                <EditAddressView
                  profile={user}
                  onSave={async (values) => {
                    await updateProfile(values)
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

              {isAuthenticated && activeSection === 'notifications' && (
                <NotificationSettingsView
                  profile={user}
                  onToggle={(key, val, msg) => updateSetting(key, val, msg)}
                  onBack={() => setActiveSection(null)}
                />
              )}

              {isAuthenticated && activeSection === 'payment' && (
                <PaymentSettingsView
                  value={user.preferredPayment}
                  onSelect={(mode, msg) => updateSetting('preferredPayment', mode, msg)}
                  onBack={() => setActiveSection(null)}
                />
              )}

              {activeSection === 'help' && <HelpCenterView onBack={() => setActiveSection(null)} />}

              {(activeSection === null || (!isAuthenticated && activeSection !== 'language' && activeSection !== 'help')) && (
                <>
                  {isAuthenticated ? (
                    <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.fullName}
                              className="size-12 shrink-0 rounded-full border-2 border-gold object-cover sm:size-16"
                            />
                          ) : (
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-forest font-serif text-lg text-gold-light sm:size-16 sm:text-xl">
                              {getInitials(user.fullName)}
                            </span>
                          )}
                          <div className="flex min-w-0 flex-col gap-1">
                            <h2 className="truncate font-serif text-xl text-forest sm:text-2xl">{user.fullName}</h2>
                            {user.phone && (
                              <p className="inline-flex items-center gap-1.5 text-xs text-forest/80 sm:text-sm">
                                <Phone className="size-3.5 shrink-0 text-gold" /> {user.phone}
                              </p>
                            )}
                            <p className="inline-flex items-center gap-1.5 truncate text-xs text-forest/70 sm:text-sm">
                              <Mail className="size-3.5 shrink-0 text-gold" /> {user.email}
                            </p>
                            {locationSummary && (
                              <p className="inline-flex items-center gap-1.5 text-xs text-forest/70">
                                <MapPin className="size-3.5 shrink-0 text-gold" />
                                {locationSummary}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveSection('edit')}
                          aria-label={t.profile.edit}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/25 bg-ivory px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-ivory"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>{t.profile.edit}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="green"
                      className="w-full gap-2 py-3.5 text-sm"
                      onClick={() => navigate('/login')}
                    >
                      <LogIn className="size-4" aria-hidden="true" />
                      <span>{t.profile.login}</span>
                    </Button>
                  )}

                  <div className="flex flex-col gap-3">
                    {isAuthenticated && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveSection('address')}
                          className="flex w-full items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-cream/70 px-5 py-4 text-left transition hover:border-gold"
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                              <MapPin className="size-5" />
                            </span>
                            <p className="text-sm font-semibold text-forest">{t.profile.deliveryAddress}</p>
                          </div>
                          <ChevronRight className="size-5 text-forest/45" />
                        </button>

                        <Link
                          to="/orders"
                          className="flex items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-cream/70 px-5 py-4 transition hover:border-gold"
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-gold-light">
                              <Package className="size-5" />
                            </span>
                            <p className="text-sm font-semibold text-forest">{t.profile.myOrders(orders.length)}</p>
                          </div>
                          <ChevronRight className="size-5 text-forest/45" />
                        </Link>
                      </>
                    )}

                    <Link
                      to="/about"
                      className="flex w-full items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-cream/70 px-5 py-4 text-left transition hover:border-gold"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-gold-light">
                          <Info className="size-5" />
                        </span>
                        <p className="text-sm font-semibold text-forest">{t.profile.aboutUs}</p>
                      </div>
                      <ChevronRight className="size-5 text-forest/45" />
                    </Link>
                  </div>

                  <div className="flex flex-col gap-3 rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-6">
                    <h2 className="px-1 pb-1 font-serif text-xl text-forest">{t.profile.accountSettings}</h2>

                    <SettingRow icon={Globe} title={t.profile.chooseLanguage} onClick={() => setActiveSection('language')} />

                    {isAuthenticated && (
                      <>
                        <SettingRow
                          icon={Bell}
                          title={t.profile.notificationSettings}
                          onClick={() => setActiveSection('notifications')}
                        />

                        <SettingRow
                          icon={CreditCard}
                          title={t.profile.defaultPayment}
                          onClick={() => setActiveSection('payment')}
                        />
                      </>
                    )}

                    <SettingRow icon={HelpCircle} title={t.profile.helpCenter} onClick={() => setActiveSection('help')} />

                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={logout}
                        className="mt-1 flex w-full items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 text-left text-red-700 transition hover:bg-red-100"
                      >
                        <span className="flex items-center gap-3.5">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
                            <LogOut className="size-5" aria-hidden="true" />
                          </span>
                          <span className="text-sm font-semibold">{t.profile.signOut}</span>
                        </span>
                        <ChevronRight className="size-5 shrink-0 opacity-60" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
