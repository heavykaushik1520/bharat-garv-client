import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ButtonBusy, PageLoader } from '../components/Loader'
import MandatoryYoutubePlayer from '../components/MandatoryYoutubePlayer'
import ParticipationCertificateCard from '../components/ParticipationCertificateCard'
import ProgramSectionsSidebar, {
  isSectionComplete,
} from '../components/ProgramSectionsSidebar'
import {
  getPublicProgram,
  reportProgramVideoProgress,
  resolveMediaUrl,
  submitProgramSection,
} from '../api/client'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { useContentLanguage } from '../hooks/useContentLanguage'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useRulesAcknowledgement } from '../hooks/useRulesAcknowledgement'
import { buildRulesPath } from '../utils/rulesAcknowledgement'
import { localized } from '../utils/i18nContent'

function ProgramPlayer() {
  const { programSlug } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { code: contentLanguage } = useContentLanguage()
  const { acknowledged: rulesAcknowledged } = useRulesAcknowledgement()
  const { showSuccess, showError } = useToast()

  const [program, setProgram] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sectionIndex, setSectionIndex] = useState(0)
  const [activeTab, setActiveTab] = useState('video')
  const [answers, setAnswers] = useState({})
  const [results, setResults] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [videoCompleted, setVideoCompleted] = useState(false)
  const [quizReadyVisible, setQuizReadyVisible] = useState(false)
  const [certificateNotice, setCertificateNotice] = useState(null)
  const requestedTabRef = useRef(null)

  const loadProgram = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true)
      try {
        const response = await getPublicProgram(programSlug)
        setProgram(response.data)
        setCertificateNotice(response.data?.certificate || null)
        if (response.data?.slug && response.data.slug !== programSlug) {
          navigate(`/programs/${response.data.slug}`, { replace: true })
        }
      } catch (error) {
        showError(t.programLoadErrorTitle, error.message || t.programLoadErrorBody)
        if (error.status === 401) {
          navigate('/signin', {
            replace: true,
            state: { from: `/programs/${programSlug}` },
          })
        } else if (error.status === 403) {
          navigate('/competition#participate', { replace: true })
        } else {
          navigate('/competition', { replace: true })
        }
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [navigate, programSlug, showError, t.programLoadErrorBody, t.programLoadErrorTitle]
  )

  useEffect(() => {
    if (rulesAcknowledged) return
    navigate(buildRulesPath(`/programs/${programSlug}`), { replace: true })
  }, [navigate, programSlug, rulesAcknowledged])

  useEffect(() => {
    setSectionIndex(0)
  }, [programSlug])

  useEffect(() => {
    if (!rulesAcknowledged) return
    loadProgram()
  }, [loadProgram, rulesAcknowledged])

  const sections = useMemo(() => program?.sections || [], [program])
  const section = sections[sectionIndex] || null

  useEffect(() => {
    if (!section) {
      setAnswers({})
      setResults({})
      setSubmitted(false)
      setVideoCompleted(false)
      setActiveTab('video')
      return
    }

    const questionIds = new Set((section.questions || []).map((question) => Number(question.id)))
    const nextAnswers = {}
    const nextResults = {}
    const submissionResults = section.submission?.results || []

    submissionResults.forEach((item) => {
      const questionId = Number(item.questionId)
      if (!questionIds.has(questionId)) return
      nextAnswers[questionId] = Number(item.optionId)
      nextResults[questionId] = Boolean(item.isCorrect)
    })

    const fullySubmitted =
      questionIds.size > 0 &&
      [...questionIds].every((questionId) =>
        Object.prototype.hasOwnProperty.call(nextResults, questionId)
      )

    const completed = Boolean(section.videoCompleted || section.videoProgress?.isCompleted)

    setAnswers(nextAnswers)
    setResults(nextResults)
    setSubmitted(fullySubmitted)
    setVideoCompleted(completed)
    setQuizReadyVisible(completed)

    const requestedTab = requestedTabRef.current
    requestedTabRef.current = null
    if (requestedTab === 'video') {
      setActiveTab('video')
    } else if (requestedTab === 'quiz' && completed) {
      setActiveTab('quiz')
    } else if (requestedTab === 'quiz' && !completed) {
      setActiveTab('video')
    } else {
      // Resume on quiz only if this section video was already finished earlier.
      setActiveTab(completed ? 'quiz' : 'video')
    }
  }, [
    section?.id,
    section?.submission?.submittedAt,
    section?.questions?.length,
    section?.videoCompleted,
    section?.videoProgress?.isCompleted,
  ])

  const heading = localized(program, 'heading', contentLanguage)
  const sectionTitle = localized(section, 'title', contentLanguage)
  const sectionSubtitle = localized(section, 'subtitle', contentLanguage)
  const sectionYoutubeUrl =
    localized(section, 'youtubeUrl', contentLanguage) ||
    localized(section, 'youtubeEmbedUrl', contentLanguage)

  const brandLabel = contentLanguage === 'hi' || contentLanguage === 'mr' ? 'भारत गर्व' : 'Bharat Garv'
  useDocumentTitle(
    heading ? `${heading} · ${brandLabel}` : `${t.pageTitleProgram} · ${brandLabel}`
  )

  const quizUnlocked = videoCompleted
  const questionLocked = submitted || submitting || !quizUnlocked

  const allAnswered = useMemo(() => {
    if (!section?.questions?.length) return false
    return section.questions.every((question) => Boolean(answers[Number(question.id)]))
  }, [answers, section])

  const videoLabels = useMemo(
    () => ({
      unavailable: t.programVideoUnavailable,
      watchRequired: t.programVideoWatchRequired,
      completed: t.programVideoCompleted,
      loading: t.programVideoLoading,
      unlocked: t.programVideoUnlocked,
      keepWatching: t.programVideoKeepWatching,
      signInToTrack: t.programVideoKeepWatching,
    }),
    [t]
  )

  const onSelectOption = (questionId, optionId) => {
    if (questionLocked) return
    setAnswers((current) => ({
      ...current,
      [Number(questionId)]: Number(optionId),
    }))
  }

  const reportVideoProgress = useCallback(
    async ({ currentTime, duration, ended }) => {
      if (!section?.id) return null
      const response = await reportProgramVideoProgress(programSlug, section.id, {
        currentTime,
        duration,
        ended: Boolean(ended),
      })
      if (response?.data?.isCompleted) {
        setVideoCompleted(true)
      }
      return response?.data || null
    },
    [programSlug, section?.id]
  )

  const onVideoCompleted = useCallback(() => {
    setVideoCompleted(true)
    setQuizReadyVisible(false)
  }, [])

  useEffect(() => {
    if (!videoCompleted || quizReadyVisible) return undefined
    // Pause briefly after the video ends so the next step feels calm, not rushed.
    const timer = window.setTimeout(() => setQuizReadyVisible(true), 1400)
    return () => window.clearTimeout(timer)
  }, [quizReadyVisible, videoCompleted])

  const openQuizTab = () => {
    if (!videoCompleted) {
      showError(t.programVideoRequiredTitle, t.programVideoRequiredBody)
      setActiveTab('video')
      return
    }
    setActiveTab('quiz')
    window.requestAnimationFrame(() => {
      document.getElementById('program-quiz-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }

  const onSubmit = async () => {
    if (!section || submitting) return

    if (!videoCompleted) {
      showError(t.programVideoRequiredTitle, t.programVideoRequiredBody)
      setActiveTab('video')
      return
    }

    if (!allAnswered) {
      showError(t.programAnswersRequiredTitle, t.programAnswersRequiredBody)
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        answers: section.questions.map((question) => ({
          questionId: Number(question.id),
          optionId: Number(answers[Number(question.id)]),
        })),
      }
      const response = await submitProgramSection(programSlug, section.id, payload)
      const mapped = {}
      ;(response.data?.results || []).forEach((item) => {
        mapped[Number(item.questionId)] = Boolean(item.isCorrect)
      })
      setResults(mapped)
      setSubmitted(true)
      if (response.data?.certificate) {
        setCertificateNotice(response.data.certificate)
      }
      if (response.data?.certificateNewlyIssued || response.data?.certificateEmailed) {
        if (response.data?.certificateEmailed) {
          showSuccess(t.programCertificateSuccessTitle, t.programCertificateSuccessBody)
        } else {
          showError(t.programCertificateErrorTitle, t.programCertificateEmailPendingBody)
        }
      } else {
        showSuccess(
          t.programSubmitSuccessTitle,
          `${response.data.correctCount}/${response.data.totalCount} ${t.programSubmitSuccessBody}`
        )
      }
      await loadProgram({ silent: true })
    } catch (error) {
      showError(t.programSubmitErrorTitle, error.message || t.programSubmitErrorBody)
    } finally {
      setSubmitting(false)
    }
  }

  const isSectionUnlocked = useCallback(
    (index) => {
      if (index <= 0) return true
      return sections.slice(0, index).every((item) => isSectionComplete(item))
    },
    [sections]
  )

  const goPrev = () => setSectionIndex((current) => Math.max(0, current - 1))
  const goNext = () => {
    if (!isSectionComplete(section) && section?.questions?.length) {
      showError(t.programSubmitBeforeNextTitle, t.programSubmitBeforeNextBody)
      return
    }
    const nextIndex = Math.min(sections.length - 1, sectionIndex + 1)
    if (!isSectionUnlocked(nextIndex)) {
      showError(t.programSectionLockedTitle, t.programSectionLockedBody)
      return
    }
    setSectionIndex(nextIndex)
  }

  const selectSection = (index) => {
    if (!isSectionUnlocked(index)) {
      showError(t.programSectionLockedTitle, t.programSectionLockedBody)
      return
    }
    if (index > sectionIndex && !isSectionComplete(section) && section?.questions?.length) {
      showError(t.programSubmitBeforeNextTitle, t.programSubmitBeforeNextBody)
      return
    }
    setSectionIndex(index)
  }

  const onSidebarLocked = (kind) => {
    if (kind === 'quiz') {
      showError(t.programVideoRequiredTitle, t.programVideoRequiredBody)
      return
    }
    showError(t.programSectionLockedTitle, t.programSectionLockedBody)
  }

  if (!rulesAcknowledged || loading) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-1 px-4 pb-16 pt-28 sm:px-6 sm:pt-32 sm:pb-20">
        <PageLoader
          fill
          label={rulesAcknowledged ? t.programLoading : 'Redirecting to rules…'}
        />
      </div>
    )
  }

  if (!program || !section) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-28 text-center sm:px-6 sm:pb-20 sm:pt-32">
        <h1 className="font-display text-2xl font-semibold text-ink">{t.programEmptyTitle}</h1>
        <p className="mt-2 text-sm text-muted">{t.programEmptyBody}</p>
        <Link
          to="/competition#participate"
          className="mt-6 inline-flex text-sm font-semibold text-brand"
        >
          {t.programBackToList}
        </Link>
      </div>
    )
  }

  const showQuizContent = activeTab === 'quiz' && quizUnlocked

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32">
      {certificateNotice ? (
        <ParticipationCertificateCard
          programId={program?.id || programSlug}
          certificate={certificateNotice}
        />
      ) : null}

      <div className="mb-6">
        <Link
          to="/competition#participate"
          className="text-sm font-medium text-muted transition hover:text-brand"
        >
          ← {t.programBackToList}
        </Link>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              {heading}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {t.programSectionOf
                .replace('{current}', String(sectionIndex + 1))
                .replace('{total}', String(sections.length))}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={sectionIndex === 0}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.programPrevious}
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={sectionIndex >= sections.length - 1}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.programNext}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
        <ProgramSectionsSidebar
          sections={sections}
          sectionIndex={sectionIndex}
          contentLanguage={contentLanguage}
          activeTab={activeTab}
          t={t}
          onSelectSection={selectSection}
          onSelectStep={(step, item) => {
            requestedTabRef.current = step
            if (step === 'video') {
              setActiveTab('video')
              return
            }
            if (item?.quizUnlocked || item?.videoDone) {
              setActiveTab('quiz')
              return
            }
            showError(t.programVideoRequiredTitle, t.programVideoRequiredBody)
            setActiveTab('video')
          }}
          onLockedAction={onSidebarLocked}
        />

        <div className="min-w-0">
      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_16px_40px_rgba(17,24,39,0.06)]">
        <div className="border-b border-line bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_55%,#eff6ff_100%)] px-5 py-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {t.programSectionLabel} {sectionIndex + 1}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink">{sectionTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{sectionSubtitle}</p>
          <p className="mt-3 text-sm font-medium text-ink">{t.programVideoRule}</p>
        </div>

        <div className="border-b border-line px-5 sm:px-8">
          <div className="flex gap-2" role="tablist" aria-label={t.programTabsLabel}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'video'}
              onClick={() => setActiveTab('video')}
              className={[
                'relative -mb-px border-b-2 px-4 py-3 text-sm font-semibold transition',
                activeTab === 'video'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-ink',
              ].join(' ')}
            >
              {t.programTabVideo}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              aria-disabled={!quizUnlocked}
              onClick={openQuizTab}
              className={[
                'relative -mb-px border-b-2 px-4 py-3 text-sm font-semibold transition',
                activeTab === 'quiz' && quizUnlocked
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-ink',
                !quizUnlocked ? 'opacity-60' : '',
              ].join(' ')}
            >
              {t.programTabQuiz}
              {!quizUnlocked && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                  {t.programTabLocked}
                </span>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'video' && (
          <div className="space-y-4 px-5 py-5 sm:px-8 sm:py-6" role="tabpanel">
            {sectionYoutubeUrl ? (
              <MandatoryYoutubePlayer
                key={`${section.id}-${contentLanguage}-${sectionYoutubeUrl}`}
                youtubeUrl={sectionYoutubeUrl}
                title={sectionTitle}
                initialProgress={section.videoProgress}
                canTrack
                onProgress={reportVideoProgress}
                onCompleted={onVideoCompleted}
                labels={videoLabels}
              />
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-2xl border border-line bg-ink/95 text-sm text-white/70">
                {t.programVideoUnavailable}
              </div>
            )}

            {!quizUnlocked && (
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-4 text-sm text-amber-950">
                <p className="font-semibold">{t.programQuizLockedTitle}</p>
                <p className="mt-1.5 leading-relaxed text-amber-900/90">{t.programQuizLockedWatch}</p>
              </div>
            )}

            {quizUnlocked && (
              <div
                className={[
                  'overflow-hidden rounded-2xl border border-emerald-200/90 bg-[linear-gradient(180deg,#ecfdf5_0%,#f0fdf4_100%)] px-5 py-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  quizReadyVisible
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-2 opacity-0',
                ].join(' ')}
              >
                <p className="font-display text-base font-semibold text-emerald-950 sm:text-lg">
                  {t.programVideoUnlockedTitle}
                </p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-900/90 sm:text-[15px] sm:leading-7">
                  {t.programVideoUnlockedBody}
                </p>
                <button
                  type="button"
                  onClick={openQuizTab}
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(107,32,77,0.18)] transition duration-300 hover:bg-brand-deep"
                >
                  {t.programGoToQuiz}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'quiz' && !quizUnlocked && (
          <div className="px-5 py-10 sm:px-8" role="tabpanel">
            <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-center">
              <p className="font-display text-lg font-semibold text-amber-950">
                {t.programQuizLockedTitle}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-amber-900">
                {t.programQuizLockedWatch}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('video')}
                className="mt-5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white"
              >
                {t.programBackToVideo}
              </button>
            </div>
          </div>
        )}

        {showQuizContent && (
          <div
            id="program-quiz-panel"
            className="animate-panel space-y-5 px-5 py-5 sm:px-8 sm:py-6"
            role="tabpanel"
          >
            {!section.questions?.length && (
              <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                {t.programNoQuestions}
              </p>
            )}

            {(section.questions || []).map((question, index) => {
              const questionId = Number(question.id)
              const selected = answers[questionId]
              const result = results[questionId]
              return (
                <article
                  key={questionId}
                  className="rounded-2xl border border-line bg-surface/50 p-4 sm:p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    {t.programQuestionLabel} {index + 1}
                  </p>
                  <h3 className="mt-2 text-base font-semibold leading-relaxed text-ink sm:text-lg">
                    {localized(question, 'headline', contentLanguage)}
                  </h3>

                  {question.hasImage && question.imageUrl && (
                    <img
                      src={resolveMediaUrl(question.imageUrl)}
                      alt=""
                      className="pointer-events-none mt-4 max-h-64 w-full rounded-xl object-contain"
                    />
                  )}

                  <div
                    className="mt-4 grid gap-2"
                    role="radiogroup"
                    aria-label={`${t.programQuestionLabel} ${index + 1}`}
                  >
                    {(question.options || []).map((option) => {
                      const optionId = Number(option.id)
                      const active = Number(selected) === optionId
                      return (
                        <button
                          key={optionId}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={questionLocked}
                          onClick={() => onSelectOption(questionId, optionId)}
                          className={[
                            'flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition',
                            active
                              ? 'border-brand bg-brand/5 text-ink'
                              : 'border-line bg-white text-ink hover:border-brand/30',
                            questionLocked ? 'cursor-default opacity-90' : 'cursor-pointer',
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                              active ? 'border-brand' : 'border-line',
                            ].join(' ')}
                            aria-hidden="true"
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-brand" />}
                          </span>
                          <span>{localized(option, 'label', contentLanguage)}</span>
                        </button>
                      )
                    })}
                  </div>

                  {submitted && typeof result === 'boolean' && (
                    <p
                      className={[
                        'mt-3 text-sm font-semibold',
                        result ? 'text-emerald-700' : 'text-rose-700',
                      ].join(' ')}
                    >
                      {result ? t.programAnswerCorrect : t.programAnswerIncorrect}
                    </p>
                  )}
                </article>
              )
            })}

            {section.questions?.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">
                  {submitted
                    ? t.programSubmittedHint
                    : allAnswered
                      ? t.programReadyHint
                      : t.programMandatoryHint}
                </p>
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={submitting || submitted || !allAnswered}
                  className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <ButtonBusy label={t.programSubmitting} />
                  ) : submitted ? (
                    t.programSubmitted
                  ) : (
                    t.submit
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrev}
          disabled={sectionIndex === 0}
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          {t.programPrevious}
        </button>
        <div className="flex gap-1.5">
          {sections.map((item, index) => {
            const unlocked = isSectionUnlocked(index)
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`${t.programSectionLabel} ${index + 1}`}
                aria-disabled={!unlocked}
                onClick={() => selectSection(index)}
                className={[
                  'h-2.5 w-2.5 rounded-full transition',
                  index === sectionIndex
                    ? 'bg-brand'
                    : isSectionComplete(item)
                      ? 'bg-emerald-400'
                      : unlocked
                        ? 'bg-line'
                        : 'bg-line/50',
                ].join(' ')}
              />
            )
          })}
        </div>
        <button
          type="button"
          onClick={goNext}
          disabled={sectionIndex >= sections.length - 1}
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          {t.programNext}
        </button>
      </div>
        </div>
      </div>
    </div>
  )
}

export default ProgramPlayer
