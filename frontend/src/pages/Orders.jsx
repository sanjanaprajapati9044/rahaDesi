import { Link } from 'react-router-dom'
import { CheckCircle2, Package, ShoppingBag } from 'lucide-react'
import PageBanner from '../components/PageBanner.jsx'
import { formatPrice } from '../data/products.js'
import { useShop } from '../context/ShopContext.jsx'

export default function Orders() {
  const { orders } = useShop()

  return (
    <main id="main">
      <PageBanner
        eyebrow="Order Tracking"
        title="My Orders"
        subtitle="अपने सभी देसी गुड़ और राब के ऑर्डर की जानकारी यहाँ देखें।"
      />

      <section className="bg-ivory py-10 sm:py-14 lg:py-20">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 sm:px-6">
          {orders.length === 0 ? (
            <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] border border-gold/30 bg-cream/70 px-6 py-14 text-center">
              <span className="arch flex h-24 w-20 items-center justify-center border border-gold bg-ivory text-gold">
                <Package className="size-9" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-2xl text-forest">No orders placed yet</h2>
                <p className="mt-1 text-sm text-forest/70">
                  Add products to your cart and complete checkout to see your orders here.
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest"
              >
                <ShoppingBag className="size-4" /> Shop Products
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col gap-4 rounded-3xl border border-gold/30 bg-cream/65 p-5 shadow-xs sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-3">
                    <div>
                      <p className="font-serif text-xl text-forest">Order #{order.id}</p>
                      <p className="text-xs text-forest/65">
                        {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="size-3.5" /> {order.status}
                      </span>
                      <span className="font-serif text-2xl text-brand">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {order.items.map((item) => (
                      <div
                        key={`${order.id}-${item.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-gold/20 bg-ivory p-3 text-sm"
                      >
                        <img src={item.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-forest">{item.name}</p>
                          <p className="text-xs text-forest/65">
                            {item.weight} × {item.quantity} · {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-forest/75 sm:text-sm">
                    <span className="font-semibold text-forest">Deliver to:</span> {order.address}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  )
}
