import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createAdminSchool,
  deleteAdminSchool,
  downloadAdminSchoolsTemplate,
  getAdminSchools,
  importAdminSchools,
  updateAdminSchool,
} from '../../api/client'
import { InlineLoader } from '../../components/Loader'
import { useToast } from '../../context/ToastContext'
import { formatSchoolLabel } from '../../utils/schoolLabel'

const PAGE_SIZE = 10

function SchoolsAdmin() {
  const { showSuccess, showError } = useToast()
  const fileInputRef = useRef(null)
  const [schools, setSchools] = useState([])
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
  const [importing, setImporting] = useState(false)
  const [editor, setEditor] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [importResult, setImportResult] = useState(null)
  const [name, setName] = useState('')
  const [ward, setWard] = useState('')
  const [medium, setMedium] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const loadSchools = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getAdminSchools({ search, page, limit: PAGE_SIZE })
      setSchools(response.data || [])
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
      showError('Could not load schools', error.message || 'Please try again.')
    } finally {
      setLoading(false)
    }
  }, [page, search, showError])

  useEffect(() => {
    loadSchools()
  }, [loadSchools])

  const applySearch = (event) => {
    event?.preventDefault?.()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const clearSearch = () => {
    setSearchInput('')
    setPage(1)
    setSearch('')
  }

  const rangeLabel = useMemo(() => {
    if (!pagination.total) return 'No schools yet'
    const start = (pagination.page - 1) * pagination.limit + 1
    const end = Math.min(pagination.page * pagination.limit, pagination.total)
    return `Showing ${start}–${end} of ${pagination.total}`
  }, [pagination])

  const openCreate = () => {
    setEditor({ mode: 'create' })
    setName('')
    setWard('')
    setMedium('')
    setFieldErrors({})
  }

  const openEdit = (school) => {
    setEditor({ mode: 'edit', school })
    setName(school.name || '')
    setWard(school.ward || '')
    setMedium(school.medium || '')
    setFieldErrors({})
  }

  const closeEditor = ({ force = false } = {}) => {
    if (saving && !force) return
    setEditor(null)
    setName('')
    setWard('')
    setMedium('')
    setFieldErrors({})
  }

  const validateForm = () => {
    const nextName = name.trim()
    const nextWard = ward.trim()
    const nextMedium = medium.trim()
    const errors = {}

    if (nextName.length < 2) errors.name = 'Enter a school name (at least 2 characters)'
    else if (nextName.length > 180) errors.name = 'School name must be at most 180 characters'

    if (!nextWard) errors.ward = 'Ward is required'
    else if (nextWard.length > 120) errors.ward = 'Ward must be at most 120 characters'

    if (!nextMedium) errors.medium = 'Medium is required'
    else if (nextMedium.length > 80) errors.medium = 'Medium must be at most 80 characters'

    setFieldErrors(errors)
    if (Object.keys(errors).length) return null
    return { name: nextName, ward: nextWard, medium: nextMedium }
  }

  const onSave = async (event) => {
    event.preventDefault()
    const values = validateForm()
    if (!values || saving) return

    setSaving(true)
    try {
      if (editor?.mode === 'edit') {
        const response = await updateAdminSchool(editor.school.id, values)
        showSuccess('School updated', response.message || 'Changes saved.')
      } else {
        const response = await createAdminSchool(values)
        showSuccess('School saved', response.message || 'School added successfully.')
        setPage(1)
      }
      closeEditor({ force: true })
      await loadSchools()
    } catch (error) {
      const nextErrors = {}
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          if (item.field === 'name' || item.field === 'ward' || item.field === 'medium') {
            nextErrors[item.field] = item.message
          }
        })
      }
      setFieldErrors(nextErrors)
      showError('Could not save school', error.message || 'Please check the details and try again.')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!deleteTarget || saving) return
    setSaving(true)
    try {
      const response = await deleteAdminSchool(deleteTarget.id)
      showSuccess('School removed', response.message || 'School removed from the list.')
      setDeleteTarget(null)
      if (schools.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await loadSchools()
      }
    } catch (error) {
      showError('Could not remove school', error.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const onDownloadTemplate = async (format) => {
    try {
      await downloadAdminSchoolsTemplate(format)
      showSuccess('Template ready', `Downloaded ${format.toUpperCase()} template.`)
    } catch (error) {
      showError('Download failed', error.message || 'Could not download template.')
    }
  }

  const onPickImportFile = () => {
    if (importing) return
    fileInputRef.current?.click()
  }

  const onImportFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || importing) return

    const lower = file.name.toLowerCase()
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.csv')) {
      showError('Invalid file', 'Please upload an .xlsx or .csv file.')
      return
    }

    setImporting(true)
    try {
      const response = await importAdminSchools(file)
      setImportResult(response.data || null)
      const created = Number(response.data?.created || 0)
      const restored = Number(response.data?.restored || 0)
      if (created + restored > 0) {
        showSuccess('Import completed', response.message || 'Schools imported successfully.')
      } else {
        showError(
          'Import finished with no new schools',
          response.message || 'No new schools were added.'
        )
      }
      setPage(1)
      await loadSchools()
    } catch (error) {
      showError('Import failed', error.message || 'Could not import schools.')
      if (error.errors?.length) {
        setImportResult({
          created: 0,
          restored: 0,
          skippedExisting: 0,
          invalidCount: error.errors.length,
          errors: error.errors.map((item, index) => ({
            row: item.field?.replace('row.', '') || index + 1,
            message: item.message,
          })),
        })
      }
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Schools
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Manage school name, ward, and medium for signup. Bulk import from Excel or CSV.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/analytics"
            className="inline-flex items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
          >
            View analytics
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            Add school
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Bulk import</p>
            <p className="mt-1 text-sm text-muted">
              Download the template, fill <strong>school name</strong>, <strong>ward</strong>, and{' '}
              <strong>medium</strong>, then upload .xlsx or .csv.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onDownloadTemplate('xlsx')}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
            >
              Template (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => onDownloadTemplate('csv')}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
            >
              Template (.csv)
            </button>
            <button
              type="button"
              onClick={onPickImportFile}
              disabled={importing}
              className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {importing ? 'Importing…' : 'Upload file'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={onImportFile}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5">
        <form onSubmit={applySearch} className="flex max-w-xl flex-col gap-2 sm:flex-row sm:items-end">
          <label className="block min-w-0 flex-1">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Search
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="School name, ward, or medium"
              className="mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand/50"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
            >
              Search
            </button>
            {(search || searchInput) && (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-muted transition hover:text-ink"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.12em] text-muted">
                <th className="px-2 py-3 font-semibold">School name</th>
                <th className="px-2 py-3 font-semibold">Ward</th>
                <th className="px-2 py-3 font-semibold">Medium</th>
                <th className="px-2 py-3 font-semibold">Registered</th>
                <th className="px-2 py-3 font-semibold">Participants</th>
                <th className="px-2 py-3 font-semibold">Updated</th>
                <th className="px-2 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-2 py-12">
                    <InlineLoader label="Loading schools…" className="mx-auto justify-center" />
                  </td>
                </tr>
              )}
              {!loading && schools.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-2 py-10 text-center text-muted">
                    {search
                      ? 'No schools match your search.'
                      : 'No schools yet. Add one or import from Excel/CSV.'}
                  </td>
                </tr>
              )}
              {!loading &&
                schools.map((school) => (
                  <tr key={school.id} className="border-b border-line/80 last:border-0">
                    <td className="px-2 py-3.5 font-medium text-ink">{school.name}</td>
                    <td className="px-2 py-3.5 text-muted">{school.ward || '—'}</td>
                    <td className="px-2 py-3.5 text-muted">{school.medium || '—'}</td>
                    <td className="px-2 py-3.5 text-muted">
                      {Number(school.registeredStudents || 0)}
                    </td>
                    <td className="px-2 py-3.5 font-semibold text-brand-deep">
                      {Number(school.participantStudents || 0)}
                    </td>
                    <td className="px-2 py-3.5 text-muted">
                      {formatDate(school.updated_at || school.created_at)}
                    </td>
                    <td className="px-2 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(school)}
                          className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(school)}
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
          title={editor.mode === 'edit' ? 'Edit school' : 'Add school'}
          onClose={() => closeEditor()}
        >
          <form onSubmit={onSave} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                School name
              </span>
              <input
                autoFocus
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (fieldErrors.name) {
                    setFieldErrors((current) => {
                      const next = { ...current }
                      delete next.name
                      return next
                    })
                  }
                }}
                maxLength={180}
                placeholder="e.g. Don Bosco High School"
                className={[
                  'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
                  fieldErrors.name
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-line focus:border-brand/50',
                ].join(' ')}
              />
              {fieldErrors.name ? (
                <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.name}</p>
              ) : null}
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Ward
              </span>
              <input
                value={ward}
                onChange={(event) => {
                  setWard(event.target.value)
                  if (fieldErrors.ward) {
                    setFieldErrors((current) => {
                      const next = { ...current }
                      delete next.ward
                      return next
                    })
                  }
                }}
                maxLength={120}
                placeholder="e.g. Ward 12"
                className={[
                  'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
                  fieldErrors.ward
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-line focus:border-brand/50',
                ].join(' ')}
              />
              {fieldErrors.ward ? (
                <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.ward}</p>
              ) : null}
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Medium
              </span>
              <input
                value={medium}
                onChange={(event) => {
                  setMedium(event.target.value)
                  if (fieldErrors.medium) {
                    setFieldErrors((current) => {
                      const next = { ...current }
                      delete next.medium
                      return next
                    })
                  }
                }}
                maxLength={80}
                placeholder="e.g. English"
                className={[
                  'mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition',
                  fieldErrors.medium
                    ? 'border-rose-300 focus:border-rose-400'
                    : 'border-line focus:border-brand/50',
                ].join(' ')}
              />
              {fieldErrors.medium ? (
                <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.medium}</p>
              ) : null}
            </label>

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
                {saving ? 'Saving…' : editor.mode === 'edit' ? 'Save changes' : 'Add school'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal
          title="Delete school?"
          onClose={() => {
            if (!saving) setDeleteTarget(null)
          }}
        >
          <p className="text-sm leading-relaxed text-muted">
            Remove{' '}
            <span className="font-semibold text-ink">{formatSchoolLabel(deleteTarget)}</span>{' '}
            from the school list? Students already linked to this school will keep their records;
            the school will stop appearing in signup.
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
              {saving ? 'Removing…' : 'Delete school'}
            </button>
          </div>
        </Modal>
      )}

      {importResult && (
        <Modal title="Import summary" onClose={() => setImportResult(null)} wide>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label="Created" value={importResult.created} />
            <Stat label="Restored" value={importResult.restored} />
            <Stat label="Already existed" value={importResult.skippedExisting} />
            <Stat label="Invalid rows" value={importResult.invalidCount} />
          </div>

          {Array.isArray(importResult.errors) && importResult.errors.length > 0 ? (
            <div className="mt-4 max-h-56 overflow-y-auto rounded-xl border border-rose-200 bg-rose-50/70 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-700">
                Row errors
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-rose-900">
                {importResult.errors.map((item, index) => (
                  <li key={`${item.row}-${index}`}>
                    Row {item.row}: {item.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">No row-level errors reported.</p>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => setImportResult(null)}
              className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep"
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-surface/70 px-3 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-semibold text-ink">{Number(value || 0)}</p>
    </div>
  )
}

function Modal({ title, onClose, children, wide = false }) {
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
        className={[
          'relative z-[81] w-full rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(17,24,39,0.2)] animate-panel sm:p-6',
          wide ? 'max-w-lg' : 'max-w-md',
        ].join(' ')}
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

export default SchoolsAdmin
