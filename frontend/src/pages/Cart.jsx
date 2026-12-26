import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react'
import Button from '../components/Button.jsx'
import EditAddressView from '../components/profile/EditAddressView.jsx'
import { formatPrice } from '../data/products.js'
import { getLocalizedProduct } from '../data/translations.js'
import { useShop } from '../context/ShopContext.jsx'

export default function Cart() {
  const navigate = useNavigate()
  const {
    cartItems,
    cartCount,
    subtotal,
    deliveryFee,
    totalAmount,
    updateQuantity,
    clearCart,
    user,
    isAuthenticated,
    profile,
    updateProfile,
    placeOrder,
    notify,
    language,
    t,
  } = useShop()

  const [editingAddress, setEditingAddress] = useState(false)

  const freeDeliveryRemaining = Math.max(0, 499 - subtotal)
  const progressPercent = Math.min(100, Math.round((subtotal / 499) * 100))

  const hasSavedAddress = Boolean(user?.address?.trim() && user?.city?.trim() && user?.state?.trim() && user?.pincode?.trim())

  const handleCheckout = () => {
    if (!isAuthenticated) {
      notify(t.cart.loginFirstToast)
      navigate('/login')
      return
    }
    if (!hasSavedAddress) {
      notify(t.cart.completeAddressToast)
      setEditingAddress(true)
      return
    }
    const order = placeOrder()
    if (order) {
      navigate('/orders')
    }
  }

  return (
    <main id="main" className="bg-ivory">
      <section className="py-6 sm:py-10 lg:py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6">
          {cartItems.length > 0 && (
            <div className="hidden flex-col gap-1 lg:flex">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{t.cart.eyebrow}</p>
              <h1 className="font-serif text-3xl text-forest sm:text-4xl">{t.cart.title}</h1>
              <p className="text-sm text-forest/70">{t.cart.subtitleItems(cartCount)}</p>
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center gap-5 rounded-[2rem] border border-gold/30 bg-cream/70 px-6 py-14 text-center">
              <span className="arch flex h-24 w-20 items-center justify-center border border-gold bg-ivory text-gold">
                <ShoppingBag className="size-9" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h2 className="font-serif text-2xl text-forest sm:text-3xl">{t.cart.emptyTitle}</h2>
                <p className="text-sm text-forest/70 sm:text-base">{t.cart.emptyText}</p>
              </div>
              <Button variant="green" onClick={() => navigate('/products')}>
                {t.cart.exploreBtn}
              </Button>
            </div>
          ) : (
            <div className="grid items-start gap-8 lg:grid-cols-3">
              <div className="flex flex-col gap-4 lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-cream/70 px-4 py-3 sm:px-5">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
                  >
                    <ArrowLeft className="size-4" /> {t.cart.continueShopping}
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-forest/65 hover:text-red-700 sm:text-sm"
                  >
                    {t.cart.clearCart}
                  </button>
                </div>

                <ul className="flex flex-col gap-4">
                  {cartItems.map((item) => {
                    const localized = getLocalizedProduct(item, language)
                    return (
                      <li
                        key={item.id}
                        className="flex flex-col gap-4 rounded-3xl border border-gold/25 bg-cream/55 p-4 sm:flex-row sm:items-center sm:p-5"
                      >
                        <div className="flex items-center gap-4 sm:flex-1">
                          <img
                            src={item.image}
                            alt={localized.displayName}
                            width={96}
                            height={96}
                            className="size-20 shrink-0 rounded-2xl border border-gold/20 bg-ivory object-cover sm:size-24"
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <h3 className="truncate font-serif text-lg text-forest sm:text-xl">
                              {localized.displayName}
                            </h3>
                            {localized.secondaryName && (
                              <p className="font-serif text-sm text-gold">{localized.secondaryName}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 text-xs text-forest/70">
                              <span className="rounded-full bg-ivory px-2.5 py-0.5 font-semibold text-brand">
                                {item.weight}
                              </span>
                              <span>
                                {formatPrice(item.price)} {t.cart.each}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-gold/15 pt-3 sm:border-t-0 sm:pt-0">
                          <div className="flex items-center rounded-full border border-gold/45 bg-ivory">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={`Decrease ${localized.displayName} quantity`}
                              className="flex size-10 items-center justify-center text-forest"
                            >
                              <Minus className="size-4" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={`Increase ${localized.displayName} quantity`}
                              className="flex size-10 items-center justify-center text-forest"
                            >
                              <Plus className="size-4" />
                            </button>
                          </div>

                          <p className="min-w-[4.5rem] text-right font-serif text-xl text-brand sm:text-2xl">
                            {formatPrice(item.price * item.quantity)}
                          </p>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 0)}
                            aria-label={`Remove ${localized.displayName}`}
                            className="flex size-10 items-center justify-center rounded-full text-forest/55 hover:bg-ivory hover:text-red-700"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <aside className="flex flex-col gap-5 rounded-[2rem] border border-gold/30 bg-cream p-5 shadow-xs sm:p-7 lg:sticky lg:top-24">
                <h2 className="font-serif text-2xl text-forest">{t.cart.orderSummary}</h2>

                <div className="rounded-2xl border border-gold/25 bg-ivory p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand sm:text-sm">
                    <Truck className="size-4 shrink-0 text-gold" />
                    {freeDeliveryRemaining === 0
                      ? t.cart.freeUnlocked
                      : t.cart.addMoreForFree(formatPrice(freeDeliveryRemaining))}
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-b border-gold/25 pb-4 text-sm">
                  <div className="flex items-center justify-between text-forest/80">
                    <span>{t.cart.subtotal(cartCount)}</span>
                    <span className="font-semibold text-forest">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-forest/80">
                    <span>{t.cart.deliveryFee}</span>
                    <span className="font-semibold text-brand">
                      {deliveryFee === 0 ? t.cart.free : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-semibold text-forest">{t.cart.totalPayable}</span>
                  <span className="font-serif text-3xl text-brand">{formatPrice(totalAmount)}</span>
                </div>

                <div className="rounded-2xl border border-gold/25 bg-ivory p-4 text-xs text-forest/80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold text-forest">
                      <MapPin className="size-3.5 text-gold" /> {t.cart.deliveringTo}
                    </span>
                    {isAuthenticated ? (
                      !editingAddress && (
                        <button
                          type="button"
                          onClick={() => setEditingAddress(true)}
                          className="font-semibold text-brand hover:underline"
                        >
                          {hasSavedAddress ? t.cart.changeAddress : t.cart.addAddress}
                        </button>
                      )
                    ) : (
                      <Link to="/login" className="font-semibold text-brand hover:underline">
                        {t.cart.signIn}
                      </Link>
                    )}
                  </div>

                  {isAuthenticated ? (
                    editingAddress ? (
                      <div className="mt-3 border-t border-gold/20 pt-3">
                        <EditAddressView
                          compact
                          profile={profile}
                          onSave={async (values) => {
                            await updateProfile(values)
                            setEditingAddress(false)
                          }}
                          onBack={() => setEditingAddress(false)}
                        />
                      </div>
                    ) : (
                      <>
                        <p className="mt-1.5 font-medium text-forest">{user.fullName}</p>
                        <p className="mt-0.5 text-forest/70">
                          {hasSavedAddress
                            ? `${user.address}, ${user.city}, ${user.state} – ${user.pincode}`
                            : t.cart.noAddress}
                        </p>
                      </>
                    )
                  ) : (
                    <p className="mt-1.5 text-forest/70">{t.cart.signInAddressHint}</p>
                  )}
                </div>

                <Button className="w-full" onClick={handleCheckout}>
                  {t.cart.placeOrder} · {formatPrice(totalAmount)}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-forest/65">
                  <ShieldCheck className="size-4 text-brand" /> {t.cart.purePacked}
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
