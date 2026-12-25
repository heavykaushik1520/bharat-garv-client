import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  downloadAdminStudentsExport,
  getAdminSchool,
  getAdminStudent,
  getAdminStudents,
  searchAdminSchools,
  updateAdminStudentStatus,
} from '../../api/client'
import { InlineLoader, PageLoader } from '../../components/Loader'
import SchoolCombobox from '../../components/SchoolCombobox'
import StudentListExportModal from '../../components/StudentListExportModal'
import { STANDARDS } from '../../constants/standards'
import { useToast } from '../../context/ToastContext'

const PAGE_SIZES = [10, 25, 50, 100]
const LANGUAGE_LABELS = { en: 'English', hi: 'Hindi', mr: 'Marathi' }
const EXPORT_FORMATS = [
  {
    value: 'csv',
    label: 'CSV',
    hint: 'Lightweight spreadsheet · opens in Excel & Sheets',
  },
  {
    value: 'xlsx',
    label: 'Excel',
    hint: 'Native .xlsx workbook · best for formatting',
  },
]

const INITIAL_FILTERS = {
  schoolId: '',
  standard: '',
  preferredLanguage: '',
  status: 'all',
  sort: 'newest',
}

function StudentsAdmin() {
  const { showSuccess, showError } = useToast()
  const [students, setStudents] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  })
  const [summary, setSummary] = useState({ active: 0, inactive: 0 })
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [schoolLabel, setSchoolLabel] = useState('')
  const [schoolWard, setSchoolWard] = useState('')
  const [schoolMedium, setSchoolMedium] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [statusTarget, setStatusTarget] = useState(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState('csv')
  const [exporting, setExporting] = useState(false)
  const [listExportOpen, setListExportOpen] = useState(false)

  const searchSchoolsForFilter = useCallback(
    ({ search: schoolSearch, limit: schoolLimit }) =>
      searchAdminSchools({ search: schoolSearch, limit: schoolLimit }),
    []
  )

  const resolveSchoolForFilter = useCallback(async (id) => {
    const response = await getAdminSchool(id)
    return response.data || null
  }, [])

  const loadStudents = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getAdminStudents({
        search,
        page,
        limit,
        schoolId: filters.schoolId,
        standard: filters.standard,
        preferredLanguage: filters.preferredLanguage,
        status: filters.status,
        sort: filters.sort,
      })
      setStudents(response.data || [])
      setPagination(
        response.pagination || {
          page: 1,
          limit,
          total: 0,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        }
      )
      setSummary(response.summary || { active: 0, inactive: 0 })
    } catch (error) {
      showError('Could not load students', error.message || 'Please try again.')
    } finally {
      setLoading(false)
    }
  }, [filters, limit, page, search, showError])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const rangeLabel = useMemo(() => {
    if (!pagination.total) return 'No students found'
    const start = (pagination.page - 1) * pagination.limit + 1
    const end = Math.min(pagination.page * pagination.limit, pagination.total)
    return `Showing ${start}–${end} of ${pagination.total}`
  }, [pagination])

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        search ||
          filters.schoolId ||
          filters.standard ||
          filters.preferredLanguage ||
          filters.status !== 'all' ||
          filters.sort !== 'newest'
      ),
    [filters, search]
  )

  const onFilterChange = (event) => {
    const { name, value } = event.target
    setPage(1)
    setFilters((current) => ({ ...current, [name]: value }))
  }

  const onSchoolFilterChange = ({ id, name, ward, medium }) => {
    setPage(1)
    setSchoolLabel(name || '')
    setSchoolWard(ward || '')
    setSchoolMedium(medium || '')
    setFilters((current) => ({ ...current, schoolId: id || '' }))
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearch('')
    setFilters(INITIAL_FILTERS)
    setSchoolLabel('')
    setSchoolWard('')
    setSchoolMedium('')
    setPage(1)
    setLimit(10)
  }

  const openDetail = async (studentId) => {
    setDetailLoading(true)
    setDetail({ loading: true })
    try {
      const response = await getAdminStudent(studentId)
      setDetail(response.data)
    } catch (error) {
      setDetail(null)
      showError('Could not open student', error.message || 'Please try again.')
    } finally {
      setDetailLoading(false)
    }
  }

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value)
      showSuccess('Copied', `${label} copied to clipboard.`)
    } catch {
      showError('Copy failed', 'Your browser blocked clipboard access.')
    }
  }

  const confirmStatusChange = async () => {
    if (!statusTarget || busyId) return
    setBusyId(statusTarget.id)
    try {
      const response = await updateAdminStudentStatus(statusTarget.id, {
        isActive: statusTarget.nextActive,
      })
      showSuccess(
        statusTarget.nextActive ? 'Student activated' : 'Student deactivated',
        response.message
      )
      setStatusTarget(null)
      if (detail?.id === statusTarget.id) {
        setDetail(response.data)
      }
      await loadStudents()
    } catch (error) {
      showError('Status update failed', error.message || 'Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  const openExportModal = () => {
    setExportFormat('csv')
    setExportOpen(true)
  }

  const confirmExport = async () => {
    if (exporting) return
    if (!pagination.total) {
      showError('Nothing to export', 'No students match the current filters.')
      return
    }

    setExporting(true)
    try {
      const result = await downloadAdminStudentsExport({
        search,
        schoolId: filters.schoolId,
        standard: filters.standard,
        preferredLanguage: filters.preferredLanguage,
        status: filters.status,
        sort: filters.sort,
        format: exportFormat,
      })
      const countLabel =
        result.rowCount != null
          ? `${result.rowCount.toLocaleString('en-IN')} student${result.rowCount === 1 ? '' : 's'}`
          : 'students'
      showSuccess(
        'Download started',
        `${result.filename} · ${countLabel} exported as ${result.format.toUpperCase()}.`
      )
      setExportOpen(false)
    } catch (error) {
      showError('Export failed', error.message || 'Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Students
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Search and review registered students. Passwords are never shown here.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700">
            Active {summary.active}
          </span>
          <span className="rounded-full bg-neutral-100 px-3 py-1.5 font-medium text-muted">
            Inactive {summary.inactive}
          </span>
          <button
            type="button"
            onClick={() => setListExportOpen(true)}
            disabled={loading || exporting}
            title="Download registered or participated students as Excel or CSV"
            className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/5 px-4 py-2 font-semibold text-brand-deep shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition hover:border-brand/50 hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <DownloadIcon />
            Student lists
          </button>
          <button
            type="button"
            onClick={openExportModal}
            disabled={loading || exporting || !pagination.total}
            title={
              !loading && !pagination.total
                ? 'No students available to download'
                : 'Download filtered students as CSV or Excel'
            }
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 font-semibold text-ink shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition hover:border-brand/35 hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <DownloadIcon />
            Download
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1.3fr_1.4fr_repeat(3,minmax(0,0.9fr))]">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Search
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, email, phone, roll"
              className="mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand/50"
            />
          </label>

          <SchoolCombobox
            label="School"
            value={filters.schoolId}
            selectedLabel={schoolLabel}
            selectedWard={schoolWard}
            selectedMedium={schoolMedium}
            onChange={onSchoolFilterChange}
            searchFn={searchSchoolsForFilter}
            resolveFn={resolveSchoolForFilter}
            placeholder="Search school to filter"
            emptyHint="Type 2+ letters to find a school"
            resultLimit={20}
          />
          <FilterSelect
            label="Standard"
            name="standard"
            value={filters.standard}
            onChange={onFilterChange}
            options={[
              { value: '', label: 'All' },
              ...STANDARDS.map((standard) => ({
                value: String(standard),
                label: `Std ${standard}`,
              })),
            ]}
          />
          <FilterSelect
            label="Language"
            name="preferredLanguage"
            value={filters.preferredLanguage}
            onChange={onFilterChange}
            options={[
              { value: '', label: 'All' },
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'Hindi' },
              { value: 'mr', label: 'Marathi' },
            ]}
          />
          <FilterSelect
            label="Status"
            name="status"
            value={filters.status}
            onChange={onFilterChange}
            options={[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>

        <div className="mt-4 rounded-xl border border-line/80 bg-[linear-gradient(180deg,#fbfafc_0%,#f7f5fa_100%)] p-3 sm:p-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Sort by
                </p>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center text-brand">
                    <SortIcon />
                  </span>
                  <select
                    name="sort"
                    value={filters.sort}
                    onChange={onFilterChange}
                    className="w-full appearance-none rounded-full border border-line bg-white py-2.5 pl-10 pr-10 text-sm font-medium text-ink shadow-[0_1px_2px_rgba(17,24,39,0.04)] outline-none transition hover:border-brand/30 focus:border-brand/50 sm:min-w-[11.5rem]"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="name_asc">Name A–Z</option>
                    <option value="name_desc">Name Z–A</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 inline-flex items-center text-muted">
                    <ChevronIcon />
                  </span>
                </div>
              </div>

              <div className="hidden h-10 w-px bg-line sm:block" aria-hidden="true" />

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Rows per page
                </p>
                <div
                  role="group"
                  aria-label="Rows per page"
                  className="mt-1.5 inline-flex rounded-full border border-line bg-white p-1 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
                >
                  {PAGE_SIZES.map((size) => {
                    const selected = limit === size
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setPage(1)
                          setLimit(size)
                        }}
                        aria-pressed={selected}
                        className={[
                          'min-w-[2.75rem] rounded-full px-3 py-1.5 text-sm font-semibold transition',
                          selected
                            ? 'bg-brand text-white shadow-sm'
                            : 'text-muted hover:bg-surface hover:text-ink',
                        ].join(' ')}
                      >
                        {size}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center lg:justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-muted shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition hover:border-brand/30 hover:text-brand"
                >
                  <ResetIcon />
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.12em] text-muted">
                <th className="px-2 py-3 font-semibold">Student</th>
                <th className="px-2 py-3 font-semibold">School / Class</th>
                <th className="px-2 py-3 font-semibold">Contact</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-2 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="px-2 py-12">
                    <InlineLoader label="Loading students…" className="mx-auto justify-center" />
                  </td>
                </tr>
              )}
              {!loading && students.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-2 py-10 text-center text-muted">
                    {hasActiveFilters
                      ? 'No students match your search or filters.'
                      : 'No students registered yet.'}
                  </td>
                </tr>
              )}
              {!loading &&
                students.map((student) => (
                  <tr key={student.id} className="border-b border-line/80 last:border-0">
                    <td className="px-2 py-3.5 align-top">
                      <p className="font-medium text-ink">{student.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        Roll {student.rollNumber} · {LANGUAGE_LABELS[student.preferredLanguage] || student.preferredLanguage}
                      </p>
                    </td>
                    <td className="px-2 py-3.5 align-top">
                      <p className="text-ink">{student.schoolName}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        Std {student.standard}-{student.division}
                      </p>
                    </td>
                    <td className="px-2 py-3.5 align-top">
                      <p className="text-ink">{student.email}</p>
                      <p className="mt-0.5 text-xs text-muted">{student.phoneDisplay}</p>
                    </td>
                    <td className="px-2 py-3.5 align-top">
                      <StatusPill active={student.isActive} />
                    </td>
                    <td className="px-2 py-3.5 align-top">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetail(student.id)}
                          className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setStatusTarget({
                              id: student.id,
                              name: student.fullName,
                              nextActive: !student.isActive,
                            })
                          }
                          className={[
                            'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                            student.isActive
                              ? 'border-amber-200 text-amber-800 hover:bg-amber-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
                          ].join(' ')}
                        >
                          {student.isActive ? 'Deactivate' : 'Activate'}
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

      {(detail || detailLoading) && (
        <Modal
          title="Student details"
          onClose={() => {
            if (!detailLoading) setDetail(null)
          }}
        >
          {detailLoading || detail?.loading ? (
            <PageLoader label="Loading details…" className="py-8" />
          ) : (
            <div className="space-y-4">
              <div>
                <p className="font-display text-xl font-semibold text-ink">{detail.fullName}</p>
                <div className="mt-2">
                  <StatusPill active={detail.isActive} />
                </div>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <DetailItem label="Email" value={detail.email} onCopy={() => copyText('Email', detail.email)} />
                <DetailItem
                  label="Phone"
                  value={detail.phoneDisplay}
                  onCopy={() => copyText('Phone', detail.phoneDisplay)}
                />
                <DetailItem label="School" value={detail.schoolName} />
                <DetailItem label="Class" value={`Std ${detail.standard}-${detail.division}`} />
                <DetailItem label="Roll number" value={detail.rollNumber} />
                <DetailItem
                  label="Language"
                  value={LANGUAGE_LABELS[detail.preferredLanguage] || detail.preferredLanguage}
                />
                <DetailItem label="Joined" value={formatDateTime(detail.createdAt)} />
                <DetailItem label="Updated" value={formatDateTime(detail.updatedAt)} />
              </dl>

              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStatusTarget({
                      id: detail.id,
                      name: detail.fullName,
                      nextActive: !detail.isActive,
                    })
                  }
                  className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep"
                >
                  {detail.isActive ? 'Deactivate student' : 'Activate student'}
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {statusTarget && (
        <Modal title={statusTarget.nextActive ? 'Activate student?' : 'Deactivate student?'} onClose={() => !busyId && setStatusTarget(null)}>
          <p className="text-sm leading-relaxed text-muted">
            {statusTarget.nextActive ? (
              <>
                Activate <span className="font-semibold text-ink">{statusTarget.name}</span>? They will
                be treated as an active student again.
              </>
            ) : (
              <>
                Deactivate <span className="font-semibold text-ink">{statusTarget.name}</span>? Their
                record stays saved, but they can be marked inactive for admin use.
              </>
            )}
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={Boolean(busyId)}
              onClick={() => setStatusTarget(null)}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={Boolean(busyId)}
              onClick={confirmStatusChange}
              className={[
                'rounded-full px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60',
                statusTarget.nextActive
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-amber-600 hover:bg-amber-700',
              ].join(' ')}
            >
              {busyId ? 'Updating…' : statusTarget.nextActive ? 'Activate' : 'Deactivate'}
            </button>
          </div>
        </Modal>
      )}

      {exportOpen && (
        <Modal title="Download students" onClose={() => !exporting && setExportOpen(false)}>
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              Export the current filtered student list
              {pagination.total > 0 ? (
                <>
                  {' '}
                  (
                  <span className="font-semibold text-ink">
                    {pagination.total.toLocaleString('en-IN')}
                  </span>{' '}
                  {pagination.total === 1 ? 'row' : 'rows'})
                </>
              ) : null}
              . Passwords are never included.
            </p>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                File format
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {EXPORT_FORMATS.map((option) => {
                  const selected = exportFormat === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={exporting}
                      onClick={() => setExportFormat(option.value)}
                      aria-pressed={selected}
                      className={[
                        'rounded-xl border px-3.5 py-3 text-left transition',
                        selected
                          ? 'border-brand/45 bg-brand/5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]'
                          : 'border-line bg-white hover:border-brand/25',
                        exporting ? 'opacity-60' : '',
                      ].join(' ')}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{option.label}</span>
                        <span
                          className={[
                            'inline-flex h-4 w-4 items-center justify-center rounded-full border',
                            selected ? 'border-brand bg-brand text-white' : 'border-line bg-white',
                          ].join(' ')}
                          aria-hidden="true"
                        >
                          {selected ? (
                            <span className="block h-1.5 w-1.5 rounded-full bg-white" />
                          ) : null}
                        </span>
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted">
                        {option.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {(hasActiveFilters || search) && (
              <div className="rounded-xl border border-line bg-surface/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                Current search, school, standard, language, status, and sort are applied to this
                file.
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                disabled={exporting}
                onClick={() => setExportOpen(false)}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={exporting || !pagination.total}
                onClick={confirmExport}
                className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
              >
                <DownloadIcon />
                {exporting ? 'Preparing…' : `Download ${exportFormat === 'xlsx' ? 'Excel' : 'CSV'}`}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <StudentListExportModal open={listExportOpen} onClose={() => setListExportOpen(false)} />
    </div>
  )
}

function FilterSelect({ label, name, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand/50"
      >
        {options.map((option) => (
          <option key={`${name}-${option.value}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function SortIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h10M4 12h7M4 17h4M16 6l4 4M20 6l-4 4M16 14l4 4M20 14l-4 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ResetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12a8 8 0 1 1 2.3 5.6M4 12V7m0 5h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 4v10m0 0l-4-4m4 4l4-4M5 18h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function StatusPill({ active }) {
  return (
    <span
      className={[
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-muted',
      ].join(' ')}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function DetailItem({ label, value, onCopy }) {
  return (
    <div className="rounded-xl border border-line bg-surface/70 px-3 py-2.5">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="mt-1 flex items-start justify-between gap-2 text-sm text-ink">
        <span className="break-all">{value || '—'}</span>
        {onCopy && value && (
          <button
            type="button"
            onClick={onCopy}
            className="shrink-0 text-xs font-semibold text-brand hover:text-brand-deep"
          >
            Copy
          </button>
        )}
      </dd>
    </div>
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
      <button type="button" aria-label="Close dialog" className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[81] max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(17,24,39,0.2)] animate-panel sm:p-6"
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

function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default StudentsAdmin
