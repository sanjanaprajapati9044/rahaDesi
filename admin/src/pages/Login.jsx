import { useEffect, useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { getHealth } from '../services/api.js'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('admin@rahadesi.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [health, setHealth] = useState(null)

  useEffect(() => {
    getHealth()
      .then((res) => setHealth(res))
      .catch(() => setHealth({ status: 'offline' }))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      setSubmitting(true)
      await login(email, password)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check backend connection.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-gold/40 bg-ivory shadow-2xl">
        <div className="border-b border-gold/25 bg-brand px-8 py-7 text-center text-ivory">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full border-2 border-gold bg-forest font-serif text-xl text-gold-light">
            RD
          </div>
          <h1 className="text-2xl tracking-[0.15em]">RAHA DESI</h1>
          <p className="mt-1 font-serif text-sm text-gold-light">राहा देशी · Admin Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-8">
          {error && (
            <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">Admin Email</span>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rahadesi.com"
                className="w-full rounded-xl border border-gold/40 bg-white py-2.5 pl-10 pr-4 text-forest"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold text-forest">Password</span>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-gold/40 bg-white py-2.5 pl-10 pr-11 text-forest"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 text-forest/50 hover:text-forest"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-bold text-forest shadow-md transition hover:bg-gold-light disabled:opacity-60"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>

          <div className="rounded-2xl border border-gold/25 bg-cream px-4 py-3 text-xs text-forest/75">
            <p className="font-semibold text-forest">Local Default Credentials:</p>
            <p className="mt-0.5">
              Email: <code className="font-semibold">admin@rahadesi.com</code> · Password:{' '}
              <code className="font-semibold">admin123</code>
            </p>
            <p className="mt-1 text-[11px] text-forest/60">
              Configure <code>ADMIN_EMAIL</code> &amp; <code>ADMIN_PASSWORD</code> in <code>backend/.env</code>.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-forest/65">
            <span
              className={`size-2 rounded-full ${
                health?.status === 'ok' ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            />
            {health === null
              ? 'Checking backend...'
              : health.status === 'ok'
                ? `Backend Online (${health.database === 'connected' ? 'MongoDB Connected' : 'Local Fallback Store'})`
                : 'Backend Offline – start backend on :5000'}
          </div>
        </form>
      </div>
    </div>
  )
}
