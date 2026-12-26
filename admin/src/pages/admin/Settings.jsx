import { useEffect, useState } from 'react'
import { Database, Settings as SettingsIcon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getHealth } from '../../services/api.js'

export default function Settings() {
  const { admin } = useAuth()
  const [health, setHealth] = useState(null)

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline', database: 'offline' }))
  }, [])

  return (
    <section className="rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <SettingsIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">Admin &amp; Store Settings</h2>
            <p className="text-sm text-ink/65">Brand configuration, admin account, and backend connection status.</p>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gold/20 bg-ivory p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink/55">Brand Identity</dt>
          <dd className="mt-1 font-serif text-lg font-semibold text-forest">RAHA DESI</dd>
          <dd className="font-serif text-sm text-gold">सेहत आपका संकल्प हमारा</dd>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-ivory p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink/55">Signed In Admin</dt>
          <dd className="mt-1 text-sm font-bold text-forest">Owner Admin</dd>
          <dd className="text-xs text-ink/70">{admin?.email || 'admin@rahadesi.com'}</dd>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-ivory p-4 sm:col-span-2">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink/55">
            <Database className="size-4 text-brand" /> Express + MongoDB Backend Status
          </dt>
          <dd className="mt-2 text-sm font-semibold text-forest">
            API: {health?.status === 'ok' ? 'Online' : 'Offline'} · Database:{' '}
            {health?.database === 'connected' ? 'MongoDB Connected' : 'Local Fallback Store'}
          </dd>
        </div>
      </dl>
    </section>
  )
}
