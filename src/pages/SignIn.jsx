import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ButtonBusy, PageLoader } from '../components/Loader'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { safeAuthRedirect } from '../utils/authRedirect'
import { sanitizeEmailInput, sanitizePasswordInput } from '../utils/credentials'

function SignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, booting } = useAuth()
  const { t } = useLanguage()
  const { showSuccess, showError } = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [visible, setVisible] = useState(false)

  const redirectTo = safeAuthRedirect(location.state?.from, '/')
  const fromPrograms = redirectTo === '/programs' || redirectTo.startsWith('/programs/')

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [booting, isAuthenticated, navigate, redirectTo])

  const onChange = (event) => {
    const { name, value } = event.target
    let nextValue = value
    if (name === 'email') nextValue = sanitizeEmailInput(value)
    if (name === 'password') nextValue = sanitizePasswordInput(value)

    setForm((current) => ({ ...current, [name]: nextValue }))
    setFieldErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const validateClient = (emailValue, passwordValue) => {
    const email = sanitizeEmailInput(emailValue)
    const password = sanitizePasswordInput(passwordValue)
    const errors = {}
    if (!email) errors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address'
    }
    if (!password) errors.password = 'Password is required'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const email = sanitizeEmailInput(form.email)
    const password = sanitizePasswordInput(form.password)
    setForm({ email, password })
    if (!validateClient(email, password) || submitting) return

    setSubmitting(true)
    try {
      const response = await login({ email, password })
      showSuccess('Welcome back', response.message || 'Signed in successfully.')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const apiErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          if (item.field) apiErrors[item.field] = item.message
        })
      }
      setFieldErrors(apiErrors)
      showError('Sign in failed', error.message || 'Check your email and password.')
    } finally {
      setSubmitting(false)
    }
  }

  if (booting) {
    return <PageLoader fill label="Checking your session…" />
  }

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
      <div className="relative mx-auto max-w-md px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
          {t.signinTitle}
        </h1>
        {fromPrograms && (
          <p className="mt-3 text-sm leading-relaxed text-muted">{t.signinProgramsGate}</p>
        )}

        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {t.email}
            </span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              autoComplete="email"
              required
              className={[
                'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
                fieldErrors.email
                  ? 'border-rose-300 focus:border-rose-400'
                  : 'border-line focus:border-brand/50',
              ].join(' ')}
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.email}</p>
            )}
          </label>

          <div className="mt-4">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {t.password}
            </span>
            <div
              className={[
                'relative mt-1.5 rounded-md border bg-white transition focus-within:border-brand/50',
                fieldErrors.password
                  ? 'border-rose-300 focus-within:border-rose-400'
                  : 'border-line',
              ].join(' ')}
            >
              <input
                type={visible ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={onChange}
                autoComplete="current-password"
                required
                className="w-full rounded-md border-0 bg-transparent py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none"
              />
              <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition hover:text-ink"
                aria-label={visible ? 'Hide password' : 'Show password'}
              >
                {visible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.password}</p>
            )}
          </div>

          <div className="mt-3 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-brand transition hover:text-brand-deep"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <ButtonBusy label={t.signingIn} /> : t.signIn}
          </button>

          <p className="mt-5 text-center text-sm text-muted">
            {t.newHere}{' '}
            <Link
              to="/signup"
              state={{ from: redirectTo }}
              className="font-semibold text-brand hover:text-brand-deep"
            >
              {t.createAnAccount}
            </Link>
          </p>
          <p className="mt-2 text-center">
            <Link to="/" className="text-sm font-medium text-muted transition hover:text-brand">
              {t.backToHome}
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 3l18 18M10.7 10.7a3.2 3.2 0 0 0 4.5 4.5M9.5 5.3A10.4 10.4 0 0 1 12 5c6 0 9.5 7 9.5 7a16.6 16.6 0 0 1-3.2 3.8M6.2 6.2C4.1 7.7 2.5 12 2.5 12s3.5 7 9.5 7c1.4 0 2.7-.3 3.9-.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default SignIn
