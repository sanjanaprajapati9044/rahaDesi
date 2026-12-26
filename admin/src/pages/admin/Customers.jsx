import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Mail, Trash2, Users } from 'lucide-react'
import { deleteSubscriber, getSubscribers } from '../../services/api.js'

export default function Customers() {
  const outlet = useOutletContext() || {}
  const notify = outlet.notify || (() => {})
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      setLoading(true)
      const list = await getSubscribers()
      setSubscribers(Array.isArray(list) ? list : [])
    } catch {
      setSubscribers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleRemove = async (sub) => {
    try {
      await deleteSubscriber(sub._id)
      notify(`Removed ${sub.email}`)
      load()
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to remove subscriber.', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Users className="size-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">Customers &amp; Subscribers</h2>
              <p className="text-sm text-ink/65">
                Customer directory &amp; live newsletter subscribers from MongoDB.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-gold/35 bg-ivory px-3 py-1 text-xs font-semibold text-brand">
            Demo + Live Subscribers
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gold/20 bg-ivory p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">Total Customers (Demo)</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-forest">186</p>
          </div>
          <div className="rounded-2xl border border-gold/20 bg-ivory p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">Repeat Buyers (Demo)</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-brand">64</p>
          </div>
          <div className="rounded-2xl border border-gold/20 bg-ivory p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">Newsletter Subscribers</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-forest">{subscribers.length}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Mail className="size-5 text-gold" />
          <h3 className="font-serif text-lg font-semibold text-forest">Newsletter Subscribers</h3>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-ink/60">Loading subscribers...</p>
        ) : subscribers.length === 0 ? (
          <p className="rounded-2xl border border-gold/20 bg-ivory py-10 text-center text-sm text-ink/65">
            No MongoDB newsletter subscribers found yet.
          </p>
        ) : (
          <ul className="divide-y divide-gold/15">
            {subscribers.map((sub) => (
              <li key={sub._id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-forest">{sub.email}</p>
                  <p className="text-xs text-ink/55">
                    Joined {new Date(sub.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(sub)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 className="size-3.5" /> Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
