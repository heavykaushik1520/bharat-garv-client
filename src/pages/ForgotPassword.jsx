import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword } from '../api/client'
import { ButtonBusy, PageLoader } from '../components/Loader'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

function ForgotPassword() {
  const navigate = useNavigate()
  const { isAuthenticated, booting } = useAuth()
  const { showSuccess, showError } = useToast()
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate('/profile', { replace: true })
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
      const response = await forgotPassword({ email: email.trim().toLowerCase() })
      setSent(true)
      showSuccess(
        'Check your email',
        response.message ||
          'If an account exists for that email, a password reset link has been sent.'
      )
    } catch (error) {
      showError('Could not send reset link', error.message || 'Please try again in a moment.')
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
        <p className="text-sm font-semibold tracking-[0.16em] text-brand">ACCOUNT</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
          Forgot password
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Enter the email used for your Bharat Garv account. We will send a secure link to reset your
          password.
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-relaxed text-emerald-950">
              If an account exists for <strong>{email.trim().toLowerCase()}</strong>, a reset link is
              on its way. The link expires in 60 minutes and can be used once.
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
                autoComplete="email"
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
            <Link to="/signin" className="font-semibold text-brand hover:text-brand-deep">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

export default ForgotPassword
