import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/client'
import { ButtonBusy, PageLoader } from '../components/Loader'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const PASSWORD_HINT =
  '8–15 characters with uppercase, lowercase, number, and special character. No spaces.'

function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isAuthenticated, booting } = useAuth()
  const { showSuccess, showError } = useToast()
  const token = useMemo(() => String(searchParams.get('token') || '').trim(), [searchParams])

  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate('/profile', { replace: true })
    }
  }, [booting, isAuthenticated, navigate])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => {
      if (!current[name] && !(name === 'newPassword' && current.confirmPassword)) return current
      const next = { ...current }
      delete next[name]
      if (name === 'newPassword') delete next.confirmPassword
      return next
    })
  }

  const validateClient = () => {
    const errors = {}
    if (!token) {
      errors.token = 'This reset link is invalid or incomplete.'
    }
    const password = form.newPassword
    if (!password) errors.newPassword = 'New password is required'
    else if (password.length < 8 || password.length > 15) {
      errors.newPassword = 'Password must be 8–15 characters'
    } else if (/\s/.test(password)) {
      errors.newPassword = 'Password must not contain spaces'
    } else if (!/[A-Z]/.test(password)) {
      errors.newPassword = 'Include an uppercase letter'
    } else if (!/[a-z]/.test(password)) {
      errors.newPassword = 'Include a lowercase letter'
    } else if (!/[0-9]/.test(password)) {
      errors.newPassword = 'Include a number'
    } else if (!/[^A-Za-z0-9]/.test(password)) {
      errors.newPassword = 'Include a special character'
    }

    if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your new password'
    else if (form.confirmPassword !== form.newPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!validateClient() || submitting) return

    setSubmitting(true)
    try {
      const response = await resetPassword({
        token,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      })
      showSuccess('Password updated', response.message || 'You can now sign in with your new password.')
      navigate('/signin', { replace: true })
    } catch (error) {
      const apiErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          const field = String(item.field || '')
            .replace(/^body\./, '')
            .trim()
          if (field) apiErrors[field] = item.message
        })
      }
      setFieldErrors(apiErrors)
      showError('Reset failed', error.message || 'This reset link may be invalid or expired.')
    } finally {
      setSubmitting(false)
    }
  }

  if (booting) {
    return <PageLoader fill label="Checking your session…" />
  }

  if (!token) {
    return (
      <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
        <div className="relative mx-auto max-w-md px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-brand-deep">
            Invalid reset link
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This password reset link is missing or incomplete. Request a new link from the forgot
            password page.
          </p>
          <Link
            to="/forgot-password"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            Request a new link
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
      <div className="relative mx-auto max-w-md px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
        <p className="text-sm font-semibold tracking-[0.16em] text-brand">ACCOUNT</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
          Set a new password
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Choose a strong password for your Bharat Garv account, then sign in again.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              New password
            </span>
            <div
              className={[
                'relative mt-1.5 rounded-md border bg-white transition',
                fieldErrors.newPassword
                  ? 'border-rose-300 focus-within:border-rose-400'
                  : 'border-line focus-within:border-brand/50',
              ].join(' ')}
            >
              <input
                type={showPassword ? 'text' : 'password'}
                name="newPassword"
                value={form.newPassword}
                onChange={onChange}
                autoComplete="new-password"
                required
                className="w-full rounded-md border-0 bg-transparent py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{PASSWORD_HINT}</p>
            {fieldErrors.newPassword ? (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.newPassword}</p>
            ) : null}
          </label>

          <label className="mt-4 block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Confirm password
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={onChange}
              autoComplete="new-password"
              required
              className={[
                'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
                fieldErrors.confirmPassword
                  ? 'border-rose-300 focus:border-rose-400'
                  : 'border-line focus:border-brand/50',
              ].join(' ')}
            />
            {fieldErrors.confirmPassword ? (
              <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.confirmPassword}</p>
            ) : null}
          </label>

          {fieldErrors.token ? (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              {fieldErrors.token}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <ButtonBusy label="Updating…" /> : 'Update password'}
          </button>

          <p className="mt-5 text-center text-sm text-muted">
            <Link to="/signin" className="font-semibold text-brand hover:text-brand-deep">
              Back to sign in
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default ResetPassword
