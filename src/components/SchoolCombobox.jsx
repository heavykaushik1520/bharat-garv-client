import { useEffect, useId, useRef, useState } from 'react'
import { getSchool, searchSchools } from '../api/client'
import { InlineLoader } from './Loader'
import { formatSchoolMeta } from '../utils/schoolLabel'

async function defaultSearch({ search, limit }) {
  return searchSchools({ search, limit })
}

async function defaultResolve(id) {
  const response = await getSchool(id)
  return response.data || null
}

function SchoolCombobox({
  label = 'School Name',
  value,
  selectedLabel = '',
  selectedWard = '',
  selectedMedium = '',
  onChange,
  error,
  required = false,
  disabled = false,
  placeholder = 'Type to search school',
  emptyHint = 'Type at least 2 characters',
  searchFn = defaultSearch,
  resolveFn = defaultResolve,
  resultLimit = 20,
}) {
  const listId = useId()
  const rootRef = useRef(null)
  const hydratedIdRef = useRef('')
  const [query, setQuery] = useState(selectedLabel || '')
  const [meta, setMeta] = useState(
    formatSchoolMeta({ ward: selectedWard, medium: selectedMedium })
  )
  const [options, setOptions] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [truncated, setTruncated] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const selectedId = value ? String(value) : ''

  useEffect(() => {
    if (selectedLabel) setQuery(selectedLabel)
  }, [selectedLabel])

  useEffect(() => {
    setMeta(formatSchoolMeta({ ward: selectedWard, medium: selectedMedium }))
  }, [selectedWard, selectedMedium])

  useEffect(() => {
    if (!selectedId) {
      hydratedIdRef.current = ''
      return undefined
    }

    // Parent already provided ward/medium — no need to refetch.
    if (selectedWard || selectedMedium) {
      hydratedIdRef.current = selectedId
      return undefined
    }

    if (hydratedIdRef.current === selectedId) return undefined

    let alive = true

    async function hydrateSelected() {
      try {
        const school = await resolveFn(selectedId)
        if (!alive || !school) return
        hydratedIdRef.current = selectedId
        if (!selectedLabel) setQuery(String(school.name || '').trim())
        setMeta(formatSchoolMeta(school))
      } catch {
        // Keep empty label if school cannot be loaded
      }
    }

    hydrateSelected()
    return () => {
      alive = false
    }
  }, [resolveFn, selectedId, selectedLabel, selectedMedium, selectedWard])

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  useEffect(() => {
    const trimmed = query.trim()

    if (selectedId && trimmed === selectedLabel) {
      setOptions([])
      setTruncated(false)
      return undefined
    }

    if (trimmed.length < 2) {
      setOptions([])
      setTruncated(false)
      setLoading(false)
      return undefined
    }

    let alive = true
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const response = await searchFn({ search: trimmed, limit: resultLimit })
        if (!alive) return
        const rows = response.data || []
        setOptions(rows)
        const total = Number(response.pagination?.total ?? response.meta?.total ?? rows.length)
        setTruncated(
          Boolean(response.meta?.truncated) || (Number.isFinite(total) && total > rows.length)
        )
        setActiveIndex(-1)
      } catch {
        if (!alive) return
        setOptions([])
        setTruncated(false)
      } finally {
        if (alive) setLoading(false)
      }
    }, 300)

    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query, resultLimit, searchFn, selectedId, selectedLabel])

  const emitChange = (payload) => {
    onChange({
      id: payload.id || '',
      name: payload.name || '',
      ward: payload.ward || '',
      medium: payload.medium || '',
    })
  }

  const selectSchool = (school) => {
    const name = String(school.name || '').trim()
    const nextMeta = formatSchoolMeta(school)
    emitChange({
      id: String(school.id),
      name,
      ward: school.ward || '',
      medium: school.medium || '',
    })
    setQuery(name)
    setMeta(nextMeta)
    setOpen(false)
    setOptions([])
    setActiveIndex(-1)
  }

  const clearSelection = () => {
    emitChange({ id: '', name: '', ward: '', medium: '' })
    setQuery('')
    setMeta('')
    setOptions([])
    setOpen(false)
    setActiveIndex(-1)
  }

  const onInputChange = (event) => {
    const next = event.target.value
    setQuery(next)
    setOpen(true)
    if (selectedId) {
      emitChange({ id: '', name: '', ward: '', medium: '' })
      setMeta('')
    }
  }

  const onKeyDown = (event) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      setOpen(true)
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, options.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter' && activeIndex >= 0 && options[activeIndex]) {
      event.preventDefault()
      selectSchool(options[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  const hint =
    query.trim().length > 0 && query.trim().length < 2
      ? emptyHint
      : loading
        ? 'Searching…'
        : open && query.trim().length >= 2 && !options.length
          ? 'No schools found'
          : truncated
            ? 'Showing top matches — refine your search'
            : ''

  return (
    <div className="block" ref={rootRef}>
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <div className="relative mt-1.5">
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-required={required}
          disabled={disabled}
          value={query}
          onChange={onInputChange}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={[
            'w-full rounded-md border bg-white py-2.5 pl-3.5 pr-10 text-sm text-ink outline-none transition',
            error ? 'border-rose-300 focus:border-rose-400' : 'border-line focus:border-brand/50',
            disabled ? 'cursor-not-allowed opacity-70' : '',
          ].join(' ')}
        />
        {query && !disabled && (
          <button
            type="button"
            onClick={clearSelection}
            className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center text-muted hover:text-ink"
            aria-label="Clear school"
          >
            ×
          </button>
        )}

        {open && (query.trim().length >= 2 || loading) && (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border border-line bg-white py-1 shadow-[0_12px_28px_rgba(17,24,39,0.12)]"
          >
            {loading && (
              <li className="px-3 py-3">
                <InlineLoader label="Searching…" className="justify-start text-muted" />
              </li>
            )}
            {!loading &&
              options.map((school, index) => {
                const optionMeta = formatSchoolMeta(school)
                return (
                  <li key={school.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={activeIndex === index}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectSchool(school)}
                      className={[
                        'block w-full px-3 py-2.5 text-left text-sm transition',
                        activeIndex === index
                          ? 'bg-brand/10 text-brand-deep'
                          : 'text-ink hover:bg-surface',
                      ].join(' ')}
                    >
                      <span className="block font-medium leading-snug text-ink">
                        {school.name}
                      </span>
                      {optionMeta ? (
                        <span className="mt-0.5 block text-xs leading-snug text-muted">
                          {optionMeta}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            {!loading && !options.length && (
              <li className="px-3 py-2 text-sm text-muted">No schools found</li>
            )}
          </ul>
        )}
      </div>
      {selectedId && meta ? (
        <p className="mt-1.5 text-xs leading-snug text-muted">{meta}</p>
      ) : null}
      {hint && !error && !(selectedId && meta) && (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </div>
  )
}

export default SchoolCombobox
