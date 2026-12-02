import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { adminForgotPassword } from '../../api/client'
import { ButtonBusy, PageLoader } from '../../components/Loader'
import { useAdminAuth } from '../../context/AdminAuthContext'
import { useToast } from '../../context/ToastContext'

function AdminForgotPassword() {
  const navigate = useNavigate()
  const { isAuthenticated, booting } = useAdminAuth()
  const { showSuccess, showError } = useToast()
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate('/admin/analytics', { replace: true })
    }
  }, [booting, isAuthenticated, navigate])

  const validate = () => {
    const value = email.trim()
    if (!value) {
      setFieldError('Email is required')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setFieldError('Enter a valid email address')
      return false
    }
    setFieldError('')
    return true
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!validate() || submitting) return

    setSubmitting(true)
    try {
      const response = await adminForgotPassword({ email: email.trim().toLowerCase() })
      setSent(true)
      showSuccess(
        'Check your email',
        response.message ||
          'If an admin account exists for that email, a password reset link has been sent.'
      )
    } catch (error) {
      showError('Could not send reset link', error.message || 'Please try again in a moment.')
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
          Forgot password
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">
          Enter your admin email. We will send a secure link to reset your password.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 rounded-2xl border border-white/15 bg-white/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-7"
          noValidate
        >
          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-relaxed text-emerald-950">
              If an admin account exists for <strong>{email.trim().toLowerCase()}</strong>, a reset
              link is on its way. The link expires in 60 minutes and can be used once.
            </div>
          ) : (
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Email
              </span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (fieldError) setFieldError('')
                }}
                autoComplete="username"
                required
                className={[
                  'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
                  fieldError
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-line focus:border-brand/50',
                ].join(' ')}
              />
              {fieldError ? <p className="mt-1.5 text-sm text-rose-600">{fieldError}</p> : null}
            </label>
          )}

          {!sent ? (
            <button
              type="submit"
              disabled={submitting}
              className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <ButtonBusy label="Sending link…" /> : 'Send reset link'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSent(false)
                setEmail('')
              }}
              className="mt-7 inline-flex w-full items-center justify-center rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
            >
              Use a different email
            </button>
          )}

          <p className="mt-5 text-center text-sm text-muted">
            Remembered your password?{' '}
            <Link to="/admin/signin" className="font-semibold text-brand hover:text-brand-deep">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default AdminForgotPassword
