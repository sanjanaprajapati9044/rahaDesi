import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from 'lucide-react'
import Button from '../Button.jsx'
import { getAuthConfig } from '../../services/api.js'
import { useShop } from '../../context/ShopContext.jsx'

function GoogleIcon() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  )
}

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')), {
        once: true,
      })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'))
    document.head.appendChild(script)
  })
}

export default function AuthCard({ mode = 'login' }) {
  const navigate = useNavigate()
  const { login, register, loginWithGoogle, t } = useShop()
  const isSignup = mode === 'signup'

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showSetupHint, setShowSetupHint] = useState(false)

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ fullName: '', phone: '', email: '', password: '' })

  const [googleClientId, setGoogleClientId] = useState((import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim())

  useEffect(() => {
    if (googleClientId) return
    getAuthConfig()
      .then((res) => {
        if (res?.googleClientId) setGoogleClientId(res.googleClientId.trim())
      })
      .catch(() => {})
  }, [googleClientId])

  const handleGoogleSignIn = async () => {
    setError('')
    setShowSetupHint(false)

    let clientId = googleClientId
    if (!clientId) {
      try {
        const cfg = await getAuthConfig()
        if (cfg?.googleClientId) {
          clientId = cfg.googleClientId.trim()
          setGoogleClientId(clientId)
        }
      } catch {
        // Ignore network errors and show setup message below
      }
    }

    if (!clientId) {
      setShowSetupHint(true)
      setError('Google Cloud Console Client ID is not configured yet.')
      return
    }

    try {
      setSubmitting(true)
      await loadGoogleIdentityScript()
      if (!window.google?.accounts?.oauth2) {
        throw new Error('Google Sign-In SDK did not initialize.')
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            setSubmitting(false)
            setError(tokenResponse.error_description || 'Google sign-in was cancelled or failed.')
            return
          }
          try {
            const session = await loginWithGoogle({ accessToken: tokenResponse.access_token })
            navigate(session?.isNewUser || isSignup ? '/' : '/profile', { replace: true })
          } catch (err) {
            setError(err.response?.data?.message || 'Google sign-in failed.')
          } finally {
            setSubmitting(false)
          }
        },
        error_callback: () => {
          setSubmitting(false)
          setError('Google sign-in popup was closed or blocked.')
        },
      })

      tokenClient.requestAccessToken({ prompt: 'select_account' })
    } catch (err) {
      setSubmitting(false)
      setError(err.message || 'Unable to start Google Sign-In.')
    }
  }

  const handleManualSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setShowSetupHint(false)
    try {
      setSubmitting(true)
      if (!isSignup) {
        await login(loginForm.identifier, loginForm.password)
        navigate('/profile', { replace: true })
      } else {
        await register(registerForm)
        navigate('/', { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your details.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-[2rem] border border-gold/30 bg-cream/70 p-5 shadow-xs sm:p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-full border-2 border-gold bg-forest font-serif text-lg text-gold-light">
          RD
        </span>
        <h1 className="font-serif text-2xl text-forest sm:text-3xl">
          {isSignup ? t.auth.createAccountTitle : t.auth.signInTitle}
        </h1>
        <p className="text-xs text-forest/70 sm:text-sm">
          {isSignup ? t.auth.createAccountSubtitle : t.auth.signInSubtitle}
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {showSetupHint && (
        <div className="mt-3 rounded-2xl border border-gold/40 bg-ivory p-4 text-xs text-forest/80">
          <p className="font-semibold text-forest">Google Cloud Console Setup:</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            <li>Open Google Cloud Console → APIs &amp; Services → Credentials → Create OAuth Client ID (Web application).</li>
            <li>
              Add Authorized JavaScript origin: <code>{window.location.origin}</code>
            </li>
            <li>
              Paste the Client ID into <code>backend/.env</code> (<code>GOOGLE_CLIENT_ID=...</code>) or{' '}
              <code>frontend/.env</code> (<code>VITE_GOOGLE_CLIENT_ID=...</code>) and restart the server.
            </li>
          </ol>
        </div>
      )}

      <div className="mt-5">
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleSignIn}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-gold/45 bg-ivory px-5 py-3 text-sm font-semibold text-forest shadow-2xs transition hover:border-gold hover:bg-white disabled:opacity-50"
        >
          <GoogleIcon />
          <span>{t.auth.continueGoogle}</span>
        </button>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-forest/50">
        <span className="h-px flex-1 bg-gold/30" />
        <span>{isSignup ? t.auth.orSignup : t.auth.orLogin}</span>
        <span className="h-px flex-1 bg-gold/30" />
      </div>

      <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
        {!isSignup ? (
          <>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.emailOrPhone}</span>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type="text"
                  required
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
                  placeholder={t.auth.emailOrPhonePlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-4 text-forest"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.password}</span>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-11 text-forest"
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
          </>
        ) : (
          <>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.fullName}</span>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type="text"
                  required
                  value={registerForm.fullName}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder={t.auth.fullNamePlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-4 text-forest"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.mobileNumber}</span>
              <div className="relative flex items-center">
                <Phone className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type="tel"
                  required
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder={t.auth.mobilePlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-4 text-forest"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.emailAddress}</span>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-4 text-forest"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-forest">{t.auth.createPassword}</span>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 size-4 text-forest/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder={t.auth.createPasswordPlaceholder}
                  className="w-full rounded-xl border border-gold/40 bg-ivory py-2.5 pl-10 pr-11 text-forest"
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
          </>
        )}

        <Button type="submit" variant="green" className="mt-1 w-full gap-2" disabled={submitting}>
          {submitting && <Loader2 className="size-4 animate-spin" />}
          {isSignup ? t.auth.createAccountBtn : t.auth.signInBtn}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-forest/75">
        {isSignup ? (
          <>
            {t.auth.haveAccount}{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              {t.auth.loginLink}
            </Link>
          </>
        ) : (
          <>
            {t.auth.noAccount}{' '}
            <Link to="/signup" className="font-semibold text-brand hover:underline">
              {t.auth.signUpLink}
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
