import { useEffect, useMemo, useState } from 'react'
import { localized } from '../utils/i18nContent'

function isSectionComplete(section) {
  if (!section) return false
  if (!Array.isArray(section.questions) || section.questions.length === 0) return true
  return Boolean(section.submitted)
}

function isVideoDone(section) {
  return Boolean(section?.videoCompleted || section?.videoProgress?.isCompleted)
}

function LockIcon({ className = '' }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 11V8a5 5 0 0 1 10 0v3M6.5 11h11A1.5 1.5 0 0 1 19 12.5v7A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-7A1.5 1.5 0 0 1 6.5 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckIcon({ className = '' }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronIcon({ open, className = '' }) {
  return (
    <svg
      className={[className, 'transition-transform duration-200', open ? 'rotate-180' : ''].join(
        ' '
      )}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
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

function ProgramSectionsSidebar({
  sections,
  sectionIndex,
  contentLanguage,
  activeTab,
  t,
  onSelectSection,
  onSelectStep,
  onLockedAction,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedId, setExpandedId] = useState(null)

  const items = useMemo(() => {
    return (sections || []).map((section, index) => {
      const previousComplete = sections
        .slice(0, index)
        .every((item) => isSectionComplete(item))
      const unlocked = index === 0 || previousComplete
      const complete = isSectionComplete(section)
      const videoDone = isVideoDone(section)
      const quizUnlocked = unlocked && videoDone
      const title =
        localized(section, 'title', contentLanguage) ||
        `${t.programSectionLabel} ${index + 1}`

      return {
        section,
        index,
        title,
        unlocked,
        complete,
        videoDone,
        quizUnlocked,
      }
    })
  }, [contentLanguage, sections, t.programSectionLabel])

  useEffect(() => {
    const current = items[sectionIndex]
    if (current?.section?.id != null) {
      setExpandedId(current.section.id)
    }
  }, [items, sectionIndex])

  const currentItem = items[sectionIndex] || null
  const completedCount = items.filter((item) => item.complete).length

  const toggleExpand = (id, unlocked) => {
    if (!unlocked) {
      onLockedAction?.('section')
      return
    }
    setExpandedId((current) => (current === id ? null : id))
  }

  const selectSection = (item) => {
    if (!item.unlocked) {
      onLockedAction?.('section')
      return
    }
    onSelectSection(item.index)
    setExpandedId(item.section.id)
    setMobileOpen(false)
  }

  const selectStep = (item, step) => {
    if (!item.unlocked) {
      onLockedAction?.('section')
      return
    }
    if (step === 'quiz' && !item.quizUnlocked) {
      onLockedAction?.('quiz')
      onSelectSection(item.index)
      onSelectStep?.('video', item)
      setExpandedId(item.section.id)
      setMobileOpen(false)
      return
    }
    onSelectSection(item.index)
    onSelectStep?.(step, item)
    setExpandedId(item.section.id)
    setMobileOpen(false)
  }

  const renderSectionCard = (item, { compact = false } = {}) => {
    const isActive = item.index === sectionIndex
    const isExpanded = expandedId === item.section.id

    return (
      <div
        key={item.section.id}
        className={[
          'rounded-2xl border transition',
          isActive
            ? 'border-brand/30 bg-brand/[0.06] shadow-[0_8px_24px_rgba(107,32,77,0.06)]'
            : item.unlocked
              ? 'border-line bg-white hover:border-brand/25'
              : 'border-line/80 bg-neutral-50/80',
        ].join(' ')}
      >
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={() => selectSection(item)}
            className="min-w-0 flex-1 px-3.5 py-3 text-left sm:px-4"
            aria-current={isActive ? 'true' : undefined}
          >
            <div className="flex items-start gap-3">
              <span
                className={[
                  'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  item.complete
                    ? 'bg-emerald-500 text-white'
                    : isActive
                      ? 'bg-brand text-white'
                      : item.unlocked
                        ? 'bg-brand/10 text-brand-deep'
                        : 'bg-neutral-200 text-muted',
                ].join(' ')}
              >
                {item.complete ? <CheckIcon /> : item.index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span
                    className={[
                      'truncate text-sm font-semibold',
                      item.unlocked ? 'text-ink' : 'text-muted',
                    ].join(' ')}
                  >
                    {item.title}
                  </span>
                  {!item.unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                      <LockIcon className="opacity-80" />
                      {t.programTabLocked}
                    </span>
                  ) : item.complete ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                      {t.programSectionDone}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {t.programSectionLabel} {item.index + 1}
                  {item.videoDone ? ` · ${t.programVideoCompleted}` : ''}
                </span>
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleExpand(item.section.id, item.unlocked)}
            className="inline-flex w-11 shrink-0 items-center justify-center border-l border-line/70 text-muted transition hover:text-ink"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? t.programSectionsCollapse : t.programSectionsExpand}
          >
            <ChevronIcon open={isExpanded} />
          </button>
        </div>

        {isExpanded && item.unlocked ? (
          <div
            className={[
              'space-y-1.5 border-t border-line/70 px-3 py-3 sm:px-4',
              compact ? 'bg-white/70' : 'bg-white/50',
            ].join(' ')}
          >
            <StepButton
              label={t.programTabVideo}
              active={isActive && activeTab === 'video'}
              locked={false}
              done={item.videoDone}
              lockedLabel={t.programTabLocked}
              doneLabel={t.programSectionDone}
              onClick={() => selectStep(item, 'video')}
            />
            <StepButton
              label={t.programTabQuiz}
              active={isActive && activeTab === 'quiz'}
              locked={!item.quizUnlocked}
              done={item.complete}
              lockedLabel={t.programTabLocked}
              doneLabel={t.programSectionDone}
              onClick={() => selectStep(item, 'quiz')}
            />
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <>
      {/* Mobile / tablet: compact dropdown trigger + panel */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left shadow-[0_8px_24px_rgba(17,24,39,0.04)]"
          aria-expanded={mobileOpen}
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              {t.programSectionsNav}
            </span>
            <span className="mt-1 block truncate text-sm font-semibold text-ink">
              {currentItem?.title || t.programSectionLabel}
            </span>
            <span className="mt-0.5 block text-xs text-muted">
              {t.programSectionOf
                .replace('{current}', String(sectionIndex + 1))
                .replace('{total}', String(items.length))}
              {' · '}
              {completedCount}/{items.length} {t.programSectionsCompleteHint}
            </span>
          </span>
          <ChevronIcon open={mobileOpen} className="shrink-0 text-muted" />
        </button>

        {mobileOpen ? (
          <div className="mt-3 max-h-[min(60vh,28rem)] space-y-2 overflow-y-auto rounded-2xl border border-line bg-surface/80 p-2.5 shadow-[0_16px_40px_rgba(17,24,39,0.08)]">
            {items.map((item) => renderSectionCard(item, { compact: true }))}
          </div>
        ) : null}
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-28 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_16px_40px_rgba(17,24,39,0.05)]">
          <div className="border-b border-line bg-[linear-gradient(160deg,#ffffff_0%,rgba(107,32,77,0.05)_100%)] px-5 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              {t.programSectionsNav}
            </p>
            <p className="mt-2 font-display text-lg font-semibold text-ink">
              {t.programSectionsTitle}
            </p>
            <p className="mt-1 text-xs text-muted">
              {completedCount}/{items.length} {t.programSectionsCompleteHint}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/80">
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{
                  width: `${items.length ? (completedCount / items.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="max-h-[calc(100dvh-14rem)] space-y-2 overflow-y-auto p-3">
            {items.map((item) => renderSectionCard(item))}
          </div>
        </div>
      </aside>
    </>
  )
}

function StepButton({ label, active, locked, done, lockedLabel, doneLabel, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition',
        active
          ? 'bg-brand text-white'
          : locked
            ? 'bg-neutral-100 text-muted'
            : 'bg-white text-ink hover:bg-brand/5',
      ].join(' ')}
    >
      <span className="font-medium">{label}</span>
      {locked ? (
        <span
          className={[
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
            active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800',
          ].join(' ')}
        >
          <LockIcon />
          {lockedLabel}
        </span>
      ) : done ? (
        <span
          className={[
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
            active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800',
          ].join(' ')}
        >
          <CheckIcon />
          {doneLabel}
        </span>
      ) : null}
    </button>
  )
}

export default ProgramSectionsSidebar
export { isSectionComplete }
