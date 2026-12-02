import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { changePassword, updateProfile } from '../api/client'
import SchoolCombobox from '../components/SchoolCombobox'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { CONTENT_LANGUAGES } from '../constants/languages'
import { STANDARDS } from '../constants/standards'

const LANGUAGE_OPTIONS = CONTENT_LANGUAGES.map((lang) => ({
  value: lang.code,
  label: lang.label,
}))

function buildProfileForm(user) {
  return {
    email: user?.email || '',
    phone: user?.phone || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    schoolId: user?.schoolId ? String(user.schoolId) : '',
    schoolName: user?.schoolNameRaw || user?.schoolName || '',
    schoolWard: user?.schoolWard || '',
    schoolMedium: user?.schoolMedium || '',
    standard: user?.standard ? String(user.standard) : '',
    division: user?.division || '',
    rollNumber: user?.rollNumber || '',
    preferredLanguage: user?.preferredLanguage || 'en',
  }
}

function ProfileSettings() {
  const { user, acceptAuthPayload } = useAuth()
  const { t } = useLanguage()
  const { showSuccess, showError } = useToast()

  const [profileForm, setProfileForm] = useState(() => buildProfileForm(user))
  const [profileErrors, setProfileErrors] = useState({})
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [savingPassword, setSavingPassword] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)

  useEffect(() => {
    setProfileForm(buildProfileForm(user))
  }, [user])

  const profileDirty = useMemo(() => {
    const baseline = buildProfileForm(user)
    return Object.keys(baseline).some((key) => profileForm[key] !== baseline[key])
  }, [profileForm, user])

  const onProfileChange = (event) => {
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
    setProfileForm((current) => ({ ...current, [name]: nextValue }))
    setProfileErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const onPasswordChange = (event) => {
    const { name, value } = event.target
    setPasswordForm((current) => ({ ...current, [name]: value }))
    setPasswordErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const validateProfile = () => {
    const errors = {}
    if (!profileForm.firstName.trim() || profileForm.firstName.trim().length < 2) {
      errors.firstName = 'First name is required'
    }
    if (!profileForm.lastName.trim() || profileForm.lastName.trim().length < 2) {
      errors.lastName = 'Last name is required'
    }
    if (!profileForm.email.trim()) errors.email = 'Email is required'
    if (!/^[6-9]\d{9}$/.test(profileForm.phone.trim())) {
      errors.phone = 'Enter a valid 10-digit mobile number'
    }
    if (!profileForm.schoolId) errors.schoolId = 'Please select a school'
    if (!profileForm.standard) errors.standard = 'Please select a standard'
    if (!/^[A-Z]$/.test(profileForm.division.trim())) {
      errors.division = 'Division must be a single uppercase letter (A–Z)'
    }
    if (!/^\d{1,10}$/.test(profileForm.rollNumber.trim())) {
      errors.rollNumber = 'Roll number must be digits only'
    }
    if (!profileForm.preferredLanguage) errors.preferredLanguage = 'Please choose a language'
    setProfileErrors(errors)
    return Object.keys(errors).length === 0
  }

  const validatePassword = () => {
    const errors = {}
    if (!passwordForm.currentPassword) errors.currentPassword = 'Current password is required'
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters'
    } else if (passwordForm.newPassword.length > 15) {
      errors.newPassword = 'Password must be at most 15 characters'
    } else if (/\s/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Password must not contain spaces'
    } else if (!/[A-Z]/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Include an uppercase letter'
    } else if (!/[a-z]/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Include a lowercase letter'
    } else if (!/[0-9]/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Include a number'
    } else if (!/[^A-Za-z0-9]/.test(passwordForm.newPassword)) {
      errors.newPassword = 'Include a special character'
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }
    if (
      passwordForm.currentPassword &&
      passwordForm.newPassword &&
      passwordForm.currentPassword === passwordForm.newPassword
    ) {
      errors.newPassword = 'New password must be different from current password'
    }
    setPasswordErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSaveProfile = async (event) => {
    event.preventDefault()
    if (!validateProfile() || savingProfile || !profileDirty) return

    setSavingProfile(true)
    try {
      const response = await updateProfile({
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        schoolId: Number(profileForm.schoolId),
        standard: Number(profileForm.standard),
        division: profileForm.division.trim(),
        rollNumber: profileForm.rollNumber.trim(),
        preferredLanguage: profileForm.preferredLanguage,
      })

      acceptAuthPayload(response.data)

      showSuccess('Profile updated', response.message || 'Your details were saved.')
      setProfileErrors({})
    } catch (error) {
      const apiErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          if (item.field) apiErrors[item.field] = item.message
        })
      }
      setProfileErrors(apiErrors)
      showError('Could not update profile', error.message || 'Please check your details.')
    } finally {
      setSavingProfile(false)
    }
  }

  const onChangePassword = async (event) => {
    event.preventDefault()
    if (!validatePassword() || savingPassword) return

    setSavingPassword(true)
    try {
      const response = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      showSuccess('Password changed', response.message || 'Use your new password next time.')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordErrors({})
    } catch (error) {
      const apiErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          if (item.field) apiErrors[item.field] = item.message
        })
      }
      setPasswordErrors(apiErrors)
      showError('Could not change password', error.message || 'Please try again.')
    } finally {
      setSavingPassword(false)
    }
  }

  const resetProfile = () => {
    setProfileForm(buildProfileForm(user))
    setProfileErrors({})
  }

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
      <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
          {t.profileTitle}
        </h1>

        <form
          onSubmit={onSaveProfile}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t.firstName}
              name="firstName"
              value={profileForm.firstName}
              onChange={onProfileChange}
              error={profileErrors.firstName}
              required
            />
            <Field
              label={t.lastName}
              name="lastName"
              value={profileForm.lastName}
              onChange={onProfileChange}
              error={profileErrors.lastName}
              required
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              label={t.email}
              name="email"
              type="email"
              value={profileForm.email}
              onChange={onProfileChange}
              error={profileErrors.email}
              required
            />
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
                  value={profileForm.phone}
                  onChange={onProfileChange}
                  placeholder="10-digit number"
                  className="w-full border-0 bg-white px-3.5 py-2.5 text-sm text-ink outline-none"
                  required
                />
              </div>
              {profileErrors.phone && (
                <p className="mt-1.5 text-sm text-rose-600">{profileErrors.phone}</p>
              )}
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SchoolCombobox
              label={t.schoolName}
              value={profileForm.schoolId}
              selectedLabel={profileForm.schoolName}
              selectedWard={profileForm.schoolWard}
              selectedMedium={profileForm.schoolMedium}
              error={profileErrors.schoolId}
              required
              onChange={({ id, name, ward, medium }) => {
                setProfileForm((current) => ({
                  ...current,
                  schoolId: id,
                  schoolName: name,
                  schoolWard: ward || '',
                  schoolMedium: medium || '',
                }))
                setProfileErrors((current) => {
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
              value={profileForm.standard}
              onChange={onProfileChange}
              error={profileErrors.standard}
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
              value={profileForm.division}
              onChange={onProfileChange}
              error={profileErrors.division}
              placeholder="A"
              maxLength={1}
              autoCapitalize="characters"
              required
            />
            <Field
              label={t.rollNumber}
              name="rollNumber"
              value={profileForm.rollNumber}
              onChange={onProfileChange}
              error={profileErrors.rollNumber}
              inputMode="numeric"
              maxLength={10}
              required
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t.languageChoice}
              name="preferredLanguage"
              value={profileForm.preferredLanguage}
              onChange={onProfileChange}
              error={profileErrors.preferredLanguage}
              hint={t.languageChoiceHint}
              required
              options={LANGUAGE_OPTIONS}
            />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingProfile || !profileDirty}
              className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProfile ? t.saving : t.saveChanges}
            </button>
            <button
              type="button"
              onClick={resetProfile}
              disabled={savingProfile || !profileDirty}
              className="rounded-full border border-line px-5 py-3 text-sm font-medium text-muted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t.reset}
            </button>
            <Link to="/" className="text-sm font-medium text-muted transition hover:text-brand">
              {t.backToHome}
            </Link>
          </div>
        </form>

        <form
          onSubmit={onChangePassword}
          className="mt-6 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7"
          noValidate
        >
          <h2 className="font-display text-xl font-semibold text-brand-deep">{t.changePassword}</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <PasswordField
              label={t.currentPassword}
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={onPasswordChange}
              error={passwordErrors.currentPassword}
              visible={showCurrent}
              onToggle={() => setShowCurrent((current) => !current)}
              autoComplete="current-password"
            />
            <PasswordField
              label={t.newPassword}
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={onPasswordChange}
              error={passwordErrors.newPassword}
              visible={showNew}
              onToggle={() => setShowNew((current) => !current)}
              autoComplete="new-password"
              maxLength={15}
            />
          </div>

          <div className="mt-4 max-w-md">
            <Field
              label={t.confirmPassword}
              name="confirmPassword"
              type={showNew ? 'text' : 'password'}
              value={passwordForm.confirmPassword}
              onChange={onPasswordChange}
              error={passwordErrors.confirmPassword}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="mt-7">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex min-w-[180px] items-center justify-center rounded-full bg-brand-deep px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingPassword ? t.updating : t.updatePassword}
            </button>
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
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </label>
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

function PasswordField({ label, name, value, onChange, error, visible, onToggle, ...rest }) {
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
          required
          className="w-full rounded-md border-0 bg-transparent py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none"
          {...rest}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </div>
  )
}

export default ProfileSettings
