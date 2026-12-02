import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ButtonBusy, PageLoader } from '../../components/Loader'
import { useAdminAuth } from '../../context/AdminAuthContext'
import { useToast } from '../../context/ToastContext'
import { safeAdminAuthRedirect } from '../../utils/adminAuthRedirect'
import { sanitizeEmailInput, sanitizePasswordInput } from '../../utils/credentials'

function AdminSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, booting } = useAdminAuth()
  const { showSuccess, showError } = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [visible, setVisible] = useState(false)

  const redirectTo = safeAdminAuthRedirect(location.state?.from, '/admin/analytics')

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
    return (
      <section className="flex min-h-dvh items-center justify-center bg-surface">
        <PageLoader fill label="Checking admin session…" />
      </section>
    )
  }

  return (
    <section className="relative flex min-h-dvh w-full items-center overflow-hidden bg-[linear-gradient(165deg,#6B204D_0%,#6B204D_55%,#C49C23_145%)]">
      <div className="relative mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C49C23]">
          Bharat Garv
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Admin sign in
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">
          Sign in to manage programmes, schools, students and analytics.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 rounded-2xl border border-white/15 bg-white/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-7"
          noValidate
        >
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Email
            </span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              autoComplete="username"
              required
              className={[
                'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
                fieldErrors.email
                  ? 'border-rose-300 focus:border-rose-400'
                  : 'border-line focus:border-brand/50',
              ].join(' ')}
            />
            {fieldErrors.email ? (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.email}</p>
            ) : null}
          </label>

          <div className="mt-4">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Password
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
                {visible ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.password ? (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.password}</p>
            ) : null}
          </div>

          <div className="mt-3 flex justify-end">
            <Link
              to="/admin/forgot-password"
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
            {submitting ? <ButtonBusy label="Signing in…" /> : 'Sign in'}
          </button>

          <p className="mt-5 text-center">
            <Link to="/" className="text-sm font-medium text-muted transition hover:text-brand">
              ← Back to website
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default AdminSignIn
