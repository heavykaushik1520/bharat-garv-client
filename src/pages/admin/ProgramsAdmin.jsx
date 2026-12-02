import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createAdminProgram,
  deleteAdminProgram,
  getAdminPrograms,
  updateAdminProgram,
} from '../../api/client'
import { InlineLoader } from '../../components/Loader'
import { useToast } from '../../context/ToastContext'
import {
  dateInputToApi,
  defaultProgramWindow,
  formatScheduleRange,
  scheduleStatusLabel,
  toDateInputValue,
} from '../../utils/programSchedule'

const PAGE_SIZE = 10

const EMPTY_FORM = {
  headingEn: '',
  headingHi: '',
  headingMr: '',
  slug: '',
  startsAt: '',
  endsAt: '',
}

const EMPTY_ERRORS = {
  headingEn: '',
  headingHi: '',
  headingMr: '',
  slug: '',
  startsAt: '',
  endsAt: '',
}

const SLUG_PATTERN = /^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/

function ProgramsAdmin() {
  const { showSuccess, showError } = useToast()
  const [programs, setPrograms] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  })
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editor, setEditor] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState(EMPTY_ERRORS)

  const loadPrograms = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getAdminPrograms({ search, page, limit: PAGE_SIZE })
      setPrograms(response.data || [])
      setPagination(
        response.pagination || {
          page: 1,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        }
      )
    } catch (error) {
      showError('Could not load programs', error.message || 'Please try again.')
    } finally {
      setLoading(false)
    }
  }, [page, search, showError])

  useEffect(() => {
    loadPrograms()
  }, [loadPrograms])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const rangeLabel = useMemo(() => {
    if (!pagination.total) return 'No programs yet'
    const start = (pagination.page - 1) * pagination.limit + 1
    const end = Math.min(pagination.page * pagination.limit, pagination.total)
    return `Showing ${start}–${end} of ${pagination.total}`
  }, [pagination])

  const openCreate = () => {
    setEditor({ mode: 'create' })
    setForm({ ...EMPTY_FORM, ...defaultProgramWindow() })
    setFieldErrors(EMPTY_ERRORS)
  }

  const openEdit = (program) => {
    setEditor({ mode: 'edit', program })
    setForm({
      headingEn: program.headingEn || '',
      headingHi: program.headingHi || '',
      headingMr: program.headingMr || '',
      slug: program.slug || '',
      startsAt: toDateInputValue(program.startsOn || program.startsAt),
      endsAt: toDateInputValue(program.endsOn || program.endsAt),
    })
    setFieldErrors(EMPTY_ERRORS)
  }

  const closeEditor = ({ force = false } = {}) => {
    if (saving && !force) return
    setEditor(null)
    setForm(EMPTY_FORM)
    setFieldErrors(EMPTY_ERRORS)
  }

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (fieldErrors[key]) {
      setFieldErrors((current) => ({ ...current, [key]: '' }))
    }
  }

  const validateForm = () => {
    const nextErrors = { ...EMPTY_ERRORS }
    let valid = true

    ;[
      ['headingEn', 'English heading'],
      ['headingHi', 'Hindi heading'],
      ['headingMr', 'Marathi heading'],
    ].forEach(([key, label]) => {
      const value = form[key].trim()
      if (value.length < 2) {
        nextErrors[key] = `Enter ${label.toLowerCase()} (at least 2 characters)`
        valid = false
      } else if (value.length > 220) {
        nextErrors[key] = `${label} must be at most 220 characters`
        valid = false
      }
    })

    const slug = form.slug.trim()
    if (slug) {
      if (slug.length > 180) {
        nextErrors.slug = 'Slug must be at most 180 characters'
        valid = false
      } else if (!SLUG_PATTERN.test(slug)) {
        nextErrors.slug = 'Use letters, numbers, and hyphens only'
        valid = false
      }
    } else if (editor?.mode === 'edit') {
      nextErrors.slug = 'Slug is required'
      valid = false
    }

    if (!form.startsAt) {
      nextErrors.startsAt = 'Start date is required'
      valid = false
    }
    if (!form.endsAt) {
      nextErrors.endsAt = 'End date is required'
      valid = false
    }
    if (form.startsAt && form.endsAt && form.endsAt < form.startsAt) {
      nextErrors.endsAt = 'End date must be on or after start date'
      valid = false
    }

    setFieldErrors(nextErrors)
    if (!valid) return null

    const payload = {
      headingEn: form.headingEn.trim(),
      headingHi: form.headingHi.trim(),
      headingMr: form.headingMr.trim(),
      startsAt: dateInputToApi(form.startsAt),
      endsAt: dateInputToApi(form.endsAt),
    }
    if (slug) payload.slug = slug.toLowerCase()
    return payload
  }

  const applyServerFieldErrors = (errors = []) => {
    if (!Array.isArray(errors) || !errors.length) return
    setFieldErrors((current) => {
      const next = { ...current }
      errors.forEach((item) => {
        const field = String(item.field || '')
          .replace(/^body\./, '')
          .trim()
        if (field in next && item.message) {
          next[field] = item.message
        }
      })
      return next
    })
  }

  const onSave = async (event) => {
    event.preventDefault()
    const payload = validateForm()
    if (!payload || saving) return

    setSaving(true)
    try {
      if (editor?.mode === 'edit') {
        const response = await updateAdminProgram(editor.program.id, payload)
        showSuccess('Program updated', response.message || 'Changes saved.')
      } else {
        const response = await createAdminProgram(payload)
        showSuccess('Program saved', response.message || 'Program added successfully.')
        setPage(1)
      }
      closeEditor({ force: true })
      await loadPrograms()
    } catch (error) {
      applyServerFieldErrors(error.errors)
      showError('Could not save program', error.message || 'Please check the headings and try again.')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget || saving) return
    setSaving(true)
    try {
      const response = await deleteAdminProgram(deleteTarget.id)
      showSuccess('Program removed', response.message || 'Program removed from the list.')
      setDeleteTarget(null)
      if (programs.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await loadPrograms()
      }
    } catch (error) {
      showError('Could not remove program', error.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Programs
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Manage program headings, then open Manage to add sections, videos, and MCQs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
        >
          Add program
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5">
        <label className="block max-w-md">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Search
          </span>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search heading in any language"
            className="mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand/50"
          />
        </label>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.12em] text-muted">
                <th className="px-2 py-3 font-semibold">English</th>
                <th className="px-2 py-3 font-semibold">Slug</th>
                <th className="px-2 py-3 font-semibold">Schedule</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-2 py-3 font-semibold">Updated</th>
                <th className="px-2 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-2 py-12">
                    <InlineLoader label="Loading programs…" className="mx-auto justify-center" />
                  </td>
                </tr>
              )}
              {!loading && programs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-2 py-10 text-center text-muted">
                    {search
                      ? 'No programs match your search.'
                      : 'No programs yet. Add the first program heading to get started.'}
                  </td>
                </tr>
              )}
              {!loading &&
                programs.map((program) => (
                  <tr key={program.id} className="border-b border-line/80 last:border-0">
                    <td className="max-w-[14rem] px-2 py-3.5 font-medium text-ink">
                      <span className="line-clamp-2">{program.headingEn}</span>
                      <span className="mt-1 block text-xs font-normal text-muted line-clamp-1">
                        {program.headingHi}
                      </span>
                    </td>
                    <td className="max-w-[10rem] px-2 py-3.5 font-mono text-xs text-muted">
                      <span className="line-clamp-2">{program.slug || '—'}</span>
                    </td>
                    <td className="min-w-[12rem] px-2 py-3.5 text-xs text-muted">
                      {formatScheduleRange(
                        program.startsOn || program.startsAt,
                        program.endsOn || program.endsAt,
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3.5">
                      <span
                        className={[
                          'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                          program.scheduleStatus === 'open'
                            ? 'bg-emerald-50 text-emerald-700'
                            : program.scheduleStatus === 'upcoming'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-neutral-100 text-muted',
                        ].join(' ')}
                      >
                        {scheduleStatusLabel(program.scheduleStatus)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3.5 text-muted">
                      {formatDate(program.updatedAt || program.createdAt)}
                    </td>
                    <td className="px-2 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/programs/${program.slug || program.id}`}
                          className="rounded-full border border-brand/30 bg-brand/5 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand/10"
                        >
                          Manage
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(program)}
                          className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(program)}
                          className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">{rangeLabel}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!pagination.hasPrev || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="min-w-[5.5rem] text-center text-sm text-muted">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNext || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {editor && (
        <Modal
          title={editor.mode === 'edit' ? 'Edit program' : 'Add program'}
          onClose={() => closeEditor()}
        >
          <form onSubmit={onSave} className="space-y-4">
            <HeadingField
              autoFocus
              label="English heading"
              value={form.headingEn}
              error={fieldErrors.headingEn}
              onChange={(value) => updateField('headingEn', value)}
              placeholder="e.g. National Quiz Championship"
            />
            <HeadingField
              label="Hindi heading"
              value={form.headingHi}
              error={fieldErrors.headingHi}
              onChange={(value) => updateField('headingHi', value)}
              placeholder="उदा. राष्ट्रीय क्विज़ चैंपियनशिप"
            />
            <HeadingField
              label="Marathi heading"
              value={form.headingMr}
              error={fieldErrors.headingMr}
              onChange={(value) => updateField('headingMr', value)}
              placeholder="उदा. राष्ट्रीय क्विझ चॅम्पियनशिप"
            />
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                URL slug {editor.mode === 'create' ? '(optional)' : ''}
              </span>
              <input
                value={form.slug}
                onChange={(event) =>
                  updateField('slug', event.target.value.toLowerCase().replace(/\s+/g, '-'))
                }
                maxLength={180}
                placeholder="e.g. national-quiz-championship"
                className={[
                  'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 font-mono text-sm outline-none transition',
                  fieldErrors.slug
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-line focus:border-brand/50',
                ].join(' ')}
              />
              <p className="mt-1.5 text-xs text-muted">
                Used for the participate link (/programs/your-slug). Leave blank on create to
                auto-generate from the English heading.
              </p>
              {fieldErrors.slug && (
                <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.slug}</p>
              )}
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Start date
                </span>
                <input
                  type="date"
                  value={form.startsAt}
                  onChange={(event) => updateField('startsAt', event.target.value)}
                  className={[
                    'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
                    fieldErrors.startsAt
                      ? 'border-rose-300 focus:border-rose-400'
                      : 'border-line focus:border-brand/50',
                  ].join(' ')}
                />
                {fieldErrors.startsAt && (
                  <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.startsAt}</p>
                )}
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  End date
                </span>
                <input
                  type="date"
                  value={form.endsAt}
                  onChange={(event) => updateField('endsAt', event.target.value)}
                  className={[
                    'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
                    fieldErrors.endsAt
                      ? 'border-rose-300 focus:border-rose-400'
                      : 'border-line focus:border-brand/50',
                  ].join(' ')}
                />
                {fieldErrors.endsAt && (
                  <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.endsAt}</p>
                )}
              </label>
            </div>
            <p className="text-xs text-muted">
              Students can participate on any day from the start date through the end date.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
              >
                {saving ? 'Saving…' : editor.mode === 'edit' ? 'Save changes' : 'Add program'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal
          title="Delete program?"
          onClose={() => {
            if (!saving) setDeleteTarget(null)
          }}
        >
          <p className="text-sm leading-relaxed text-muted">
            Remove{' '}
            <span className="font-semibold text-ink">{deleteTarget.headingEn}</span> from the
            program list? This soft-deletes the entry and hides it from the CMS list.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDeleteTarget(null)}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onDelete}
              className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {saving ? 'Removing…' : 'Delete program'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function HeadingField({ label, value, error, onChange, placeholder, autoFocus = false }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <input
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={220}
        placeholder={placeholder}
        className={[
          'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
          error ? 'border-rose-300 focus:border-rose-400' : 'border-line focus:border-brand/50',
        ].join(' ')}
      />
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </label>
  )
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[81] w-full max-w-lg rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(17,24,39,0.2)] animate-panel sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2 py-1 text-lg leading-none text-muted hover:bg-neutral-100 hover:text-ink"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default ProgramsAdmin
