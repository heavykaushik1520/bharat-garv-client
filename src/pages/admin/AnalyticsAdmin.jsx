import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  downloadAdminAnalyticsSchoolsExport,
  getAdminAnalyticsDashboard,
} from '../../api/client'
import { PageLoader } from '../../components/Loader'
import StudentListExportModal from '../../components/StudentListExportModal'
import { useToast } from '../../context/ToastContext'

const PAGE_SIZE = 10
const TOP_LIMIT = 5

function AnalyticsAdmin() {
  const { showSuccess, showError } = useToast()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [exportingExcel, setExportingExcel] = useState(false)
  const [listExportOpen, setListExportOpen] = useState(false)
  const [programId, setProgramId] = useState('')
  const [schoolSearchInput, setSchoolSearchInput] = useState('')
  const [schoolSearch, setSchoolSearch] = useState('')
  const [schoolPage, setSchoolPage] = useState(1)
  const [schoolSort, setSchoolSort] = useState('participants_desc')
  const [topperTab, setTopperTab] = useState('school')
  const [dashboard, setDashboard] = useState(null)

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true)
      else setLoading(true)

      try {
        const response = await getAdminAnalyticsDashboard({
          programId: programId || undefined,
          topLimit: TOP_LIMIT,
          schoolPage,
          schoolLimit: PAGE_SIZE,
          schoolSearch,
          schoolSort,
        })
        setDashboard(response.data || null)
        if (silent) {
          showSuccess('Analytics refreshed', 'Latest participation stats are ready.')
        }
      } catch (error) {
        showError('Could not load analytics', error.message || 'Please try again.')
        if (!silent) setDashboard(null)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [programId, schoolPage, schoolSearch, schoolSort, showError, showSuccess]
  )

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const summary = dashboard?.summary
  const classWise = dashboard?.classWise || []
  const schoolWise = dashboard?.schoolWise?.items || []
  const schoolPagination = dashboard?.schoolWise?.pagination || {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  }
  const programs = dashboard?.programs || []
  const toppers =
    topperTab === 'school'
      ? dashboard?.toppers?.schoolWise || []
      : dashboard?.toppers?.classWise || []

  const maxClassParticipants = useMemo(
    () => Math.max(1, ...classWise.map((row) => Number(row.studentParticipants || 0))),
    [classWise]
  )

  const groupedToppers = useMemo(() => {
    const groups = new Map()
    toppers.forEach((row) => {
      const key =
        topperTab === 'school'
          ? `${row.schoolId}-${row.schoolName}`
          : `class-${row.standard}`
      const title =
        topperTab === 'school' ? row.schoolName : `Class ${row.standard}`
      if (!groups.has(key)) groups.set(key, { key, title, rows: [] })
      groups.get(key).rows.push(row)
    })
    return [...groups.values()]
  }, [topperTab, toppers])

  const applySchoolSearch = (event) => {
    event?.preventDefault?.()
    setSchoolPage(1)
    setSchoolSearch(schoolSearchInput.trim())
  }

  const clearSchoolSearch = () => {
    setSchoolSearchInput('')
    setSchoolSearch('')
    setSchoolPage(1)
  }

  const handleDownloadSchoolsExcel = async () => {
    if (exportingExcel) return
    setExportingExcel(true)
    try {
      const result = await downloadAdminAnalyticsSchoolsExport({
        programId: programId || undefined,
        search: schoolSearch,
        sort: schoolSort,
      })
      showSuccess(
        'Excel downloaded',
        result.rowCount != null
          ? `Exported ${result.rowCount} participating schools.`
          : 'School participation report downloaded.'
      )
    } catch (error) {
      showError('Export failed', error.message || 'Could not download Excel report.')
    } finally {
      setExportingExcel(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Competition insights
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Participation Analytics
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Live counts for students and schools who submitted at least one quiz section. Filter by
            programme to scope every metric.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/schools"
            className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
          >
            Schools table
          </Link>
          <button
            type="button"
            onClick={() => setListExportOpen(true)}
            disabled={loading}
            title="Download registered or participated students as Excel or CSV"
            className="rounded-full border border-brand/30 bg-brand/5 px-4 py-2 text-sm font-semibold text-brand-deep transition hover:border-brand/50 hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Student lists
          </button>
          <button
            type="button"
            disabled={loading || refreshing}
            onClick={() => loadDashboard({ silent: true })}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-[0_10px_30px_rgba(17,24,39,0.04)] sm:p-5">
        <label className="block max-w-md">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Programme filter
          </span>
          <select
            value={programId}
            onChange={(event) => {
              setProgramId(event.target.value)
              setSchoolPage(1)
            }}
            className="mt-1.5 w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand/50"
          >
            <option value="">All programmes</option>
            {programs.map((program) => (
              <option key={program.id} value={String(program.id)}>
                {program.headingEn}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <PageLoader label="Loading analytics…" className="mt-4" />}

      {!loading && dashboard && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Student participants"
              value={summary?.totalStudentParticipants || 0}
              hint={`${summary?.registeredStudents || 0} registered students`}
            />
            <StatCard
              label="School participants"
              value={summary?.totalSchoolParticipants || 0}
              hint="Schools with ≥1 quiz submission"
            />
            <StatCard
              label="Correct answers"
              value={`${Number(summary?.correctAnswerPercentage || 0).toFixed(1)}%`}
              hint={`${summary?.correctAnswers || 0} / ${summary?.totalAnswers || 0} answers`}
              accent="gold"
            />
            <StatCard
              label="Section submissions"
              value={summary?.totalSubmissions || 0}
              hint="Total quiz sections submitted"
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_rgba(17,24,39,0.04)] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Class-wise participation
                  </h2>
                  <p className="mt-1 text-sm text-muted">Students by standard (5–9)</p>
                </div>
              </div>

              {classWise.length === 0 ? (
                <p className="mt-8 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  No class participation yet.
                </p>
              ) : (
                <ul className="mt-6 space-y-3">
                  {classWise.map((row) => {
                    const width = Math.max(
                      6,
                      Math.round((Number(row.studentParticipants) / maxClassParticipants) * 100)
                    )
                    return (
                      <li key={row.standard} className="rounded-xl border border-line/80 px-3.5 py-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <p className="font-semibold text-ink">Class {row.standard}</p>
                          <p className="text-muted">
                            {row.studentParticipants} students · {row.correctAnswerPercentage}%
                          </p>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-brand transition-all duration-500"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_rgba(17,24,39,0.04)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">Toppers</h2>
                  <p className="mt-1 text-sm text-muted">Top {TOP_LIMIT} by correct answers</p>
                </div>
                <div className="flex rounded-full border border-line bg-surface p-1">
                  {[
                    { id: 'school', label: 'School-wise' },
                    { id: 'class', label: 'Class-wise' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTopperTab(tab.id)}
                      className={[
                        'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                        topperTab === tab.id
                          ? 'bg-brand text-white'
                          : 'text-muted hover:text-ink',
                      ].join(' ')}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {groupedToppers.length === 0 ? (
                <p className="mt-8 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  No toppers yet. Submissions will appear here automatically.
                </p>
              ) : (
                <div className="mt-5 max-h-[28rem] space-y-4 overflow-y-auto pr-1">
                  {groupedToppers.map((group) => (
                    <div key={group.key} className="rounded-xl border border-line/80 bg-surface/40 p-3.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                        {group.title}
                      </p>
                      <ul className="mt-3 space-y-2">
                        {group.rows.map((row) => (
                          <li
                            key={`${group.key}-${row.userId}`}
                            className="flex items-start justify-between gap-3 rounded-lg bg-white px-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">
                                #{row.rank} {row.fullName}
                              </p>
                              <p className="mt-0.5 text-xs text-muted">
                                Class {row.standard}
                                {row.division ? `-${row.division}` : ''} · {row.sectionsSubmitted}{' '}
                                sections
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-sm font-semibold text-brand-deep">
                                {row.scorePercentage}%
                              </p>
                              <p className="text-xs text-muted">
                                {row.correctSum}/{row.totalSum}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_rgba(17,24,39,0.04)] sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  School-wise student participation
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Only schools with at least one quiz submission are listed here.
                </p>
              </div>
              <form
                onSubmit={applySchoolSearch}
                className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto"
              >
                <input
                  type="search"
                  value={schoolSearchInput}
                  onChange={(event) => setSchoolSearchInput(event.target.value)}
                  placeholder="Search school"
                  className="w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand/50 sm:min-w-[220px]"
                />
                <select
                  value={schoolSort}
                  onChange={(event) => {
                    setSchoolSort(event.target.value)
                    setSchoolPage(1)
                  }}
                  className="rounded-md border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand/50"
                >
                  <option value="participants_desc">Most participants</option>
                  <option value="participants_asc">Least participants</option>
                  <option value="accuracy_desc">Highest accuracy</option>
                  <option value="name_asc">Name A–Z</option>
                  <option value="name_desc">Name Z–A</option>
                </select>
                <button
                  type="submit"
                  className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
                >
                  Search
                </button>
                {(schoolSearch || schoolSearchInput) && (
                  <button
                    type="button"
                    onClick={clearSchoolSearch}
                    className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-muted transition hover:text-ink"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadSchoolsExcel}
                  disabled={exportingExcel || loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-brand/30 bg-brand/5 px-4 py-2.5 text-sm font-semibold text-brand-deep transition hover:border-brand/50 hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {exportingExcel ? 'Exporting…' : 'Download Excel'}
                </button>
              </form>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-[0.12em] text-muted">
                    <th className="px-2 py-3 font-semibold">School</th>
                    <th className="px-2 py-3 font-semibold">Total Students</th>
                    <th className="px-2 py-3 font-semibold">Registered</th>
                    <th className="px-2 py-3 font-semibold">Participants</th>
                    <th className="px-2 py-3 font-semibold">Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {schoolWise.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-2 py-10 text-center text-muted">
                        {schoolSearch
                          ? 'No participating schools match your search.'
                          : 'No school participation yet.'}
                      </td>
                    </tr>
                  )}
                  {schoolWise.map((row) => (
                    <tr key={row.schoolId} className="border-b border-line/80 last:border-0">
                      <td className="px-2 py-3.5 font-medium text-ink">{row.schoolName}</td>
                      <td className="px-2 py-3.5 text-muted">{row.totalStudents ?? 0}</td>
                      <td className="px-2 py-3.5 text-muted">{row.registeredStudents}</td>
                      <td className="px-2 py-3.5 font-semibold text-brand-deep">
                        {row.studentParticipants}
                      </td>
                      <td className="px-2 py-3.5 text-ink">{row.correctAnswerPercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                {schoolPagination.total
                  ? `Showing page ${schoolPagination.page} of ${schoolPagination.totalPages} (${schoolPagination.total} schools)`
                  : 'No schools to show'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!schoolPagination.hasPrev || loading}
                  onClick={() => setSchoolPage((current) => Math.max(1, current - 1))}
                  className="rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!schoolPagination.hasNext || loading}
                  onClick={() => setSchoolPage((current) => current + 1)}
                  className="rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      <StudentListExportModal open={listExportOpen} onClose={() => setListExportOpen(false)} />
    </div>
  )
}

function StatCard({ label, value, hint, accent = 'brand' }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_rgba(17,24,39,0.04)]">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p
        className={[
          'mt-3 font-display text-3xl font-semibold tracking-tight',
          accent === 'gold' ? 'text-gold' : 'text-brand-deep',
        ].join(' ')}
      >
        {value}
      </p>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
    </article>
  )
}

export default AnalyticsAdmin
