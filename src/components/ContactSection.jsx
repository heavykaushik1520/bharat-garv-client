import { useState } from 'react'
import { submitContactMessage } from '../api/client'
import { ButtonBusy } from './Loader'
import { useLanguage } from '../context/LanguageContext'

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  subject: '',
  subjectOther: '',
  message: '',
}

const fieldClass =
  'mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-brand/50 focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-70'

function ContactSection({ withNavbarOffset = false }) {
  const { t } = useLanguage()
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const subjectOptions = t.subjectOptions || []
  const isOtherSubject = form.subject === 'other'

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'subject' && value !== 'other' ? { subjectOther: '' } : null),
    }))
    if (error) setError('')
    if (submitted) setSubmitted(false)
  }

  const resolveSubject = () => {
    if (form.subject === 'other') {
      return form.subjectOther.trim()
    }
    const selected = subjectOptions.find((option) => option.value === form.subject)
    return selected?.label?.trim() || ''
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const subject = resolveSubject()
    if (!subject) {
      setError(t.contactErrorBody)
      return
    }

    setSubmitting(true)
    setError('')
    setSubmitted(false)

    try {
      await submitContactMessage({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        subject: subject.slice(0, 160),
        message: form.message.trim(),
      })
      setSubmitted(true)
      setForm(INITIAL_FORM)
    } catch (err) {
      setError(err.message || t.contactErrorBody)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden border-t border-line bg-[linear-gradient(180deg,#f8fafc_0%,#ffffff_55%,#ffffff_100%)] text-ink"
    >
      <div
        className={[
          'relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8',
          withNavbarOffset
            ? 'pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24'
            : 'py-16 sm:py-20 lg:py-24',
        ].join(' ')}
      >
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand">{t.contactEyebrow}</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {t.contactTitle}
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            {t.contactBody}
          </p>

          <div className="mt-10 space-y-5 border-t border-line pt-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                {t.email}
              </p>
              <a
                href="mailto:info@bharatgarv.com"
                className="mt-1 inline-block text-lg font-medium text-brand transition hover:text-brand-deep"
              >
                info@bharatgarv.com
              </a>
            </div>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t.firstName}
              name="firstName"
              value={form.firstName}
              onChange={onChange}
              required
              disabled={submitting}
            />
            <Field
              label={t.lastName}
              name="lastName"
              value={form.lastName}
              onChange={onChange}
              required
              disabled={submitting}
            />
          </div>

          <div className="mt-4 grid gap-4">
            <Field
              label={t.email}
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
              disabled={submitting}
            />

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t.subject}
              </span>
              <div className="relative">
                <select
                  name="subject"
                  value={form.subject}
                  onChange={onChange}
                  required
                  disabled={submitting}
                  className={`${fieldClass} appearance-none pr-10`}
                >
                  <option value="" disabled>
                    {t.subjectPlaceholder}
                  </option>
                  {subjectOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                >
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </label>

            {isOtherSubject ? (
              <Field
                label={t.subjectOtherLabel}
                name="subjectOther"
                value={form.subjectOther}
                onChange={onChange}
                required
                disabled={submitting}
                placeholder={t.subjectOtherPlaceholder}
              />
            ) : null}

            <Field
              label={t.message}
              name="message"
              value={form.message}
              onChange={onChange}
              as="textarea"
              required
              disabled={submitting}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[140px] items-center justify-center rounded-md bg-brand px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? <ButtonBusy label={t.contactSending} /> : t.submit}
            </button>
            {submitted && !error ? (
              <p className="text-sm font-medium text-muted">{t.contactThanks}</p>
            ) : null}
            {error ? (
              <p className="text-sm font-medium text-red-600" role="alert">
                {error}
              </p>
            ) : null}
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
  type = 'text',
  as = 'input',
  required = false,
  disabled = false,
  placeholder,
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      {as === 'textarea' ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          rows={5}
          className={`${fieldClass} resize-y min-h-[120px]`}
          placeholder={placeholder || label}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={fieldClass}
          placeholder={placeholder || label}
        />
      )}
    </label>
  )
}

export default ContactSection
