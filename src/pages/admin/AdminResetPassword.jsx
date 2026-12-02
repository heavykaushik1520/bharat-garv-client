import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { adminResetPassword } from '../../api/client'
import { ButtonBusy, PageLoader } from '../../components/Loader'
import { useAdminAuth } from '../../context/AdminAuthContext'
import { useToast } from '../../context/ToastContext'

const PASSWORD_HINT =
  '8–15 characters with uppercase, lowercase, number, and special character. No spaces.'

function AdminResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isAuthenticated, booting } = useAdminAuth()
  const { showSuccess, showError } = useToast()
  const token = useMemo(() => String(searchParams.get('token') || '').trim(), [searchParams])

  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate('/admin/analytics', { replace: true })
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
    if (!token) errors.token = 'This reset link is invalid or incomplete.'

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
      const response = await adminResetPassword({
        token,
        newPassword: form.newPassword,
      })
      showSuccess(
        'Password updated',
        response.message || 'You can now sign in with your new password.'
      )
      navigate('/admin/signin', { replace: true })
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
    return (
      <section className="flex min-h-dvh items-center justify-center bg-surface">
        <PageLoader fill label="Checking admin session…" />
      </section>
    )
  }

  return (
    <section className="relative flex min-h-dvh w-full items-center overflow-hidden bg-[linear-gradient(165deg,#6B204D_0%,#6B204D_55%,#C49C23_145%)]">
      <div className="relative mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C49C23]">Admin</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Reset password
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">{PASSWORD_HINT}</p>

        <form
          onSubmit={onSubmit}
          className="mt-8 rounded-2xl border border-white/15 bg-white/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-7"
          noValidate
        >
          {fieldErrors.token ? (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {fieldErrors.token}
            </div>
          ) : null}

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              New password
            </span>
            <div
              className={[
                'relative mt-1.5 rounded-md border bg-white transition focus-within:border-brand/50',
                fieldErrors.newPassword
                  ? 'border-rose-300 focus-within:border-rose-400'
                  : 'border-line',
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
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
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

          <button
            type="submit"
            disabled={submitting || !token}
            className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <ButtonBusy label="Updating…" /> : 'Update password'}
          </button>

          <p className="mt-5 text-center text-sm text-muted">
            <Link to="/admin/signin" className="font-semibold text-brand hover:text-brand-deep">
              Back to admin sign in
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default AdminResetPassword
