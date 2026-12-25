import { useState } from 'react'
import { downloadAdminStudentListExport } from '../api/client'
import { useToast } from '../context/ToastContext'

const LIST_OPTIONS = [
  {
    value: 'registered',
    label: 'Registered students',
    hint: 'Student name, school name, and ward for every active registration.',
  },
  {
    value: 'participated',
    label: 'Participated students',
    hint: 'Student name, school name, and ward for students who submitted at least one quiz section.',
  },
]

const FORMAT_OPTIONS = [
  {
    value: 'xlsx',
    label: 'Excel',
    hint: 'Designed .xlsx report',
  },
  {
    value: 'csv',
    label: 'CSV',
    hint: 'Plain spreadsheet file',
  },
]

function StudentListExportModal({ open, onClose }) {
  const { showSuccess, showError } = useToast()
  const [list, setList] = useState('registered')
  const [format, setFormat] = useState('xlsx')
  const [exporting, setExporting] = useState(false)

  if (!open) return null

  const closeIfIdle = () => {
    if (!exporting) onClose()
  }

  const confirmDownload = async () => {
    if (exporting) return
    setExporting(true)
    try {
      const result = await downloadAdminStudentListExport({ list, format })
      const countLabel =
        result.rowCount != null
          ? `${result.rowCount.toLocaleString('en-IN')} student${result.rowCount === 1 ? '' : 's'}`
          : 'students'
      showSuccess(
        'Download started',
        `${result.filename} · ${countLabel} exported as ${result.format.toUpperCase()}.`
      )
      onClose()
    } catch (error) {
      showError('Export failed', error.message || 'Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/40"
        onClick={closeIfIdle}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-list-export-title"
        className="relative z-[81] max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(17,24,39,0.2)] sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="student-list-export-title" className="font-display text-lg font-semibold text-ink">
            Download student lists
          </h2>
          <button
            type="button"
            onClick={closeIfIdle}
            className="rounded-full px-2 py-1 text-lg leading-none text-muted hover:bg-neutral-100 hover:text-ink"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <p className="text-sm leading-relaxed text-muted">
          Registered and participated students are exported as separate files. Each file includes
          student name, school name, and ward.
        </p>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Student list
          </p>
          <div className="mt-2 grid gap-2">
            {LIST_OPTIONS.map((option) => {
              const selected = list === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={exporting}
                  onClick={() => setList(option.value)}
                  aria-pressed={selected}
                  className={[
                    'rounded-xl border px-3.5 py-3 text-left transition',
                    selected
                      ? 'border-brand/45 bg-brand/5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]'
                      : 'border-line bg-white hover:border-brand/25',
                    exporting ? 'opacity-60' : '',
                  ].join(' ')}
                >
                  <span className="text-sm font-semibold text-ink">{option.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">{option.hint}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            File format
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {FORMAT_OPTIONS.map((option) => {
              const selected = format === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={exporting}
                  onClick={() => setFormat(option.value)}
                  aria-pressed={selected}
                  className={[
                    'rounded-xl border px-3.5 py-3 text-left transition',
                    selected
                      ? 'border-brand/45 bg-brand/5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]'
                      : 'border-line bg-white hover:border-brand/25',
                    exporting ? 'opacity-60' : '',
                  ].join(' ')}
                >
                  <span className="text-sm font-semibold text-ink">{option.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">{option.hint}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            disabled={exporting}
            onClick={closeIfIdle}
            className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:text-ink disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={confirmDownload}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting ? 'Preparing…' : `Download ${format === 'xlsx' ? 'Excel' : 'CSV'}`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default StudentListExportModal
