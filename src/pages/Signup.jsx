import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signupUser } from '../api/client'
import { ButtonBusy } from '../components/Loader'
import SchoolCombobox from '../components/SchoolCombobox'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { CONTENT_LANGUAGES } from '../constants/languages'
import { STANDARDS } from '../constants/standards'
import { safeAuthRedirect } from '../utils/authRedirect'

const LANGUAGE_OPTIONS = CONTENT_LANGUAGES.map((lang) => ({
  value: lang.code,
  label: lang.label,
}))

const INITIAL_FORM = {
  email: '',
  password: '',
  phone: '',
  firstName: '',
  lastName: '',
  schoolId: '',
  schoolName: '',
  schoolWard: '',
  schoolMedium: '',
  standard: '',
  division: '',
  rollNumber: '',
  preferredLanguage: 'en',
}

function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const { acceptAuthPayload, isAuthenticated, booting } = useAuth()
  const { t } = useLanguage()
  const { showSuccess, showError } = useToast()
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const redirectTo = safeAuthRedirect(location.state?.from, '/')

  useEffect(() => {
    if (!booting && isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [booting, isAuthenticated, navigate, redirectTo])

  const onChange = (event) => {
    const { name, value } = event.target
    let nextValue = value
    if (name === 'phone' || name === 'rollNumber') {
      nextValue = value.replace(/\D/g, '')
    } else if (name === 'division') {
      nextValue = value
        .replace(/[^A-Za-z]/g, '')
        .toUpperCase()
        .slice(0, 1)
    }
    setForm((current) => ({ ...current, [name]: nextValue }))
    setFieldErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const validateClient = () => {
    const errors = {}

    if (!form.email.trim()) errors.email = 'Email is required'
    if (!form.password) {
      errors.password = 'Password is required'
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters'
    } else if (form.password.length > 15) {
      errors.password = 'Password must be at most 15 characters'
    } else if (/\s/.test(form.password)) {
      errors.password = 'Password must not contain spaces'
    } else if (!/[A-Z]/.test(form.password)) {
      errors.password = 'Password must include an uppercase letter'
    } else if (!/[a-z]/.test(form.password)) {
      errors.password = 'Password must include a lowercase letter'
    } else if (!/[0-9]/.test(form.password)) {
      errors.password = 'Password must include a number'
    } else if (!/[^A-Za-z0-9]/.test(form.password)) {
      errors.password = 'Password must include a special character'
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      errors.phone = 'Enter a valid 10-digit mobile number'
    }
    if (form.firstName.trim().length < 2) errors.firstName = 'First name is required'
    if (form.lastName.trim().length < 2) errors.lastName = 'Last name is required'
    if (!form.schoolId) errors.schoolId = 'Please select a school'
    if (!form.standard) errors.standard = 'Please select a standard'
    if (!/^[A-Z]$/.test(form.division.trim())) {
      errors.division = 'Division must be a single uppercase letter (A–Z)'
    }
    if (!/^\d{1,10}$/.test(form.rollNumber.trim())) {
      errors.rollNumber = 'Roll number must be digits only'
    }
    if (!form.preferredLanguage) errors.preferredLanguage = 'Please choose a language'

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!validateClient() || submitting) return

    setSubmitting(true)
    try {
      const response = await signupUser({
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        schoolId: Number(form.schoolId),
        standard: Number(form.standard),
        division: form.division.trim(),
        rollNumber: form.rollNumber.trim(),
        preferredLanguage: form.preferredLanguage,
      })

      if (response?.data?.token && response?.data?.user) {
        acceptAuthPayload(response.data)
      }
      showSuccess('Signup successful', response.message || 'Your account has been created.')
      setForm(INITIAL_FORM)
      setFieldErrors({})
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const apiErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          if (item.field) apiErrors[item.field] = item.message
        })
      }
      setFieldErrors(apiErrors)
      showError('Signup failed', error.message || 'Please check your details and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
      <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
          {t.signupTitle}
        </h1>

        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t.firstName}
              name="firstName"
              value={form.firstName}
              onChange={onChange}
              error={fieldErrors.firstName}
              autoComplete="given-name"
              required
            />
            <Field
              label={t.lastName}
              name="lastName"
              value={form.lastName}
              onChange={onChange}
              error={fieldErrors.lastName}
              autoComplete="family-name"
              required
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label={t.email}
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              error={fieldErrors.email}
              autoComplete="email"
              required
            />
            <PasswordField
              label={t.password}
              name="password"
              value={form.password}
              onChange={onChange}
              error={fieldErrors.password}
              autoComplete="new-password"
              maxLength={15}
              hint={t.passwordHint}
              required
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t.phone}
              </span>
              <div className="mt-1.5 flex overflow-hidden rounded-md border border-line focus-within:border-brand/50">
                <span className="inline-flex items-center bg-surface px-3 text-sm font-semibold text-ink">
                  +91
                </span>
                <input
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={onChange}
                  placeholder="10-digit number"
                  className="w-full border-0 bg-white px-3.5 py-2.5 text-sm text-ink outline-none"
                  required
                />
              </div>
              {fieldErrors.phone && (
                <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.phone}</p>
              )}
            </label>

            <SelectField
              label={t.languageChoice}
              name="preferredLanguage"
              value={form.preferredLanguage}
              onChange={onChange}
              error={fieldErrors.preferredLanguage}
              hint={t.languageChoiceHint}
              required
              options={LANGUAGE_OPTIONS}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SchoolCombobox
              label={t.schoolName}
              value={form.schoolId}
              selectedLabel={form.schoolName}
              selectedWard={form.schoolWard}
              selectedMedium={form.schoolMedium}
              error={fieldErrors.schoolId}
              required
              onChange={({ id, name, ward, medium }) => {
                setForm((current) => ({
                  ...current,
                  schoolId: id,
                  schoolName: name,
                  schoolWard: ward || '',
                  schoolMedium: medium || '',
                }))
                setFieldErrors((current) => {
                  if (!current.schoolId) return current
                  const next = { ...current }
                  delete next.schoolId
                  return next
                })
              }}
            />
            <SelectField
              label={t.standard}
              name="standard"
              value={form.standard}
              onChange={onChange}
              error={fieldErrors.standard}
              required
              options={[
                { value: '', label: t.selectStandard },
                ...STANDARDS.map((standard) => ({
                  value: String(standard),
                  label: `${t.standard} ${standard}`,
                })),
              ]}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label={t.division}
              name="division"
              value={form.division}
              onChange={onChange}
              error={fieldErrors.division}
              placeholder="A"
              maxLength={1}
              autoCapitalize="characters"
              required
            />
            <Field
              label={t.rollNumber}
              name="rollNumber"
              value={form.rollNumber}
              onChange={onChange}
              error={fieldErrors.rollNumber}
              placeholder="e.g. 24"
              inputMode="numeric"
              maxLength={10}
              required
            />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <ButtonBusy label={t.creatingAccount} /> : t.createAccount}
            </button>
            <p className="text-sm text-muted">
              {t.alreadyHaveAccount}{' '}
              <Link
                to="/signin"
                state={{ from: redirectTo }}
                className="font-semibold text-brand transition hover:text-brand-deep"
              >
                {t.signIn}
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = 'text',
  hint,
  required = false,
  ...rest
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={[
          'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
          error ? 'border-rose-300 focus:border-rose-400' : 'border-line focus:border-brand/50',
        ].join(' ')}
        {...rest}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </label>
  )
}

function PasswordField({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  required = false,
  ...rest
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <div
        className={[
          'relative mt-1.5 rounded-md border bg-white transition focus-within:border-brand/50',
          error ? 'border-rose-300 focus-within:border-rose-400' : 'border-line',
        ].join(' ')}
      >
        <input
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full rounded-md border-0 bg-transparent py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none"
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </div>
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

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  error,
  hint,
  required = false,
  disabled = false,
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={[
          'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition',
          error ? 'border-rose-300 focus:border-rose-400' : 'border-line focus:border-brand/50',
          disabled ? 'cursor-not-allowed opacity-70' : '',
        ].join(' ')}
      >
        {options.map((option) => (
          <option key={`${option.value}-${option.label}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </label>
  )
}

export default Signup
