import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createAdminQuestion,
  createAdminSection,
  deleteAdminQuestion,
  deleteAdminSection,
  getAdminProgramTree,
  resolveMediaUrl,
  updateAdminProgram,
  updateAdminQuestion,
  updateAdminSection,
} from '../../api/client'
import { PageLoader } from '../../components/Loader'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import {
  dateInputToApi,
  formatScheduleRange,
  scheduleStatusLabel,
  toDateInputValue,
} from '../../utils/programSchedule'

const EMPTY_SECTION = {
  titleEn: '',
  titleHi: '',
  titleMr: '',
  subtitleEn: '',
  subtitleHi: '',
  subtitleMr: '',
  youtubeUrlEn: '',
  youtubeUrlHi: '',
  youtubeUrlMr: '',
  questionsToServe: '',
}

const QUESTIONS_TO_SERVE_PRESETS = [10, 15, 20, 25]

const emptyOption = (isCorrect = false) => ({
  labelEn: '',
  labelHi: '',
  labelMr: '',
  isCorrect,
})

const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
const QUESTION_HEADLINE_MAX = 1000
const OPTION_LABEL_MAX = 300

function createEmptyQuestion() {
  return {
    headlineEn: '',
    headlineHi: '',
    headlineMr: '',
    hasImage: false,
    imageUrl: '',
    imageFile: null,
    imagePreview: '',
    imageError: '',
    options: [emptyOption(true), emptyOption(), emptyOption(), emptyOption()],
  }
}

function validateImageFile(file) {
  if (!file) return 'Please choose an image file'
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, WEBP, or GIF images are allowed'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image must be 2MB or smaller'
  }
  return ''
}

function revokePreview(url) {
  if (url && String(url).startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

function validateQuestionDraft(question, { requireExistingImageOk = false } = {}) {
  const headlines = [
    ['English', question.headlineEn],
    ['Hindi', question.headlineHi],
    ['Marathi', question.headlineMr],
  ]

  for (const [lang, value] of headlines) {
    const trimmed = String(value || '').trim()
    if (!trimmed) {
      return 'Fill the question headline in English, Hindi, and Marathi.'
    }
    if (trimmed.length < 2) {
      return `${lang} headline must be at least 2 characters.`
    }
    if (trimmed.length > QUESTION_HEADLINE_MAX) {
      return `${lang} headline must be at most ${QUESTION_HEADLINE_MAX} characters.`
    }
  }

  const correctCount = (question.options || []).filter((item) => item.isCorrect).length
  if (correctCount !== 1) {
    return 'Mark exactly one option as correct for each question.'
  }

  for (const [index, option] of (question.options || []).entries()) {
    const labels = [
      ['EN', option.labelEn],
      ['HI', option.labelHi],
      ['MR', option.labelMr],
    ]
    for (const [lang, value] of labels) {
      const trimmed = String(value || '').trim()
      if (!trimmed) {
        return `Complete all three languages for option ${index + 1}.`
      }
      if (trimmed.length > OPTION_LABEL_MAX) {
        return `Option ${index + 1} (${lang}) must be at most ${OPTION_LABEL_MAX} characters.`
      }
    }
  }

  if (question.hasImage) {
    const hasExisting = Boolean(question.imageUrl)
    const hasNewFile = Boolean(question.imageFile)
    if (!hasNewFile && !(requireExistingImageOk && hasExisting)) {
      return 'Upload an image up to 2MB (JPG, PNG, WEBP, or GIF).'
    }
    if (question.imageFile) {
      const fileError = validateImageFile(question.imageFile)
      if (fileError) return fileError
    }
  }

  return ''
}

function ProgramDetailAdmin() {
  const { programSlug } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()

  const [program, setProgram] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [headingForm, setHeadingForm] = useState({
    headingEn: '',
    headingHi: '',
    headingMr: '',
    slug: '',
    startsAt: '',
    endsAt: '',
  })
  const [headingErrors, setHeadingErrors] = useState({
    slug: '',
    startsAt: '',
    endsAt: '',
  })
  const [sectionEditor, setSectionEditor] = useState(null)
  const [sectionForm, setSectionForm] = useState(EMPTY_SECTION)
  const [sectionQuestions, setSectionQuestions] = useState([createEmptyQuestion()])
  const [questionEditor, setQuestionEditor] = useState(null)
  const [questionForm, setQuestionForm] = useState(createEmptyQuestion())
  const [deleteTarget, setDeleteTarget] = useState(null)

  const adminProgramTitle =
    headingForm.headingEn?.trim() ||
    program?.headingEn ||
    programSlug ||
    'Program details'
  useDocumentTitle(`${adminProgramTitle} · Bharat Garv`)

  const loadTree = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getAdminProgramTree(programSlug)
      const data = response.data
      setProgram(data)
      setHeadingForm({
        headingEn: data.headingEn || '',
        headingHi: data.headingHi || '',
        headingMr: data.headingMr || '',
        slug: data.slug || '',
        startsAt: toDateInputValue(data.startsOn || data.startsAt),
        endsAt: toDateInputValue(data.endsOn || data.endsAt),
      })
      if (data.slug && data.slug !== programSlug) {
        navigate(`/admin/programs/${data.slug}`, { replace: true })
      }
    } catch (error) {
      showError('Could not load program', error.message || 'Please try again.')
      if (error.status === 404) navigate('/admin/programs', { replace: true })
    } finally {
      setLoading(false)
    }
  }, [navigate, programSlug, showError])

  useEffect(() => {
    loadTree()
  }, [loadTree])

  const sections = useMemo(() => program?.sections || [], [program])
  const incompleteSections = useMemo(
    () => sections.filter((section) => !(section.questions || []).length),
    [sections]
  )

  const saveHeading = async (event) => {
    event.preventDefault()
    if (saving) return

    const nextErrors = { slug: '', startsAt: '', endsAt: '' }
    let valid = true
    if (!headingForm.startsAt) {
      nextErrors.startsAt = 'Start date is required'
      valid = false
    }
    if (!headingForm.endsAt) {
      nextErrors.endsAt = 'End date is required'
      valid = false
    }
    if (headingForm.startsAt && headingForm.endsAt && headingForm.endsAt < headingForm.startsAt) {
      nextErrors.endsAt = 'End date must be on or after start date'
      valid = false
    }
    setHeadingErrors(nextErrors)
    if (!valid) {
      showError('Check schedule', 'Please fix start and end dates before saving.')
      return
    }

    setSaving(true)
    try {
      const response = await updateAdminProgram(programSlug, {
        headingEn: headingForm.headingEn.trim(),
        headingHi: headingForm.headingHi.trim(),
        headingMr: headingForm.headingMr.trim(),
        slug: headingForm.slug.trim().toLowerCase(),
        startsAt: dateInputToApi(headingForm.startsAt),
        endsAt: dateInputToApi(headingForm.endsAt),
      })
      showSuccess('Program updated', response.message || 'Program details saved.')
      if (response.data?.slug && response.data.slug !== programSlug) {
        navigate(`/admin/programs/${response.data.slug}`, { replace: true })
        return
      }
      await loadTree()
    } catch (error) {
      const next = { slug: '', startsAt: '', endsAt: '' }
      ;(error.errors || []).forEach((item) => {
        const field = String(item.field || '')
          .replace(/^body\./, '')
          .trim()
        if (field in next && item.message) next[field] = item.message
      })
      setHeadingErrors(next)
      showError('Could not save program', error.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const closeSectionEditor = () => {
    sectionQuestions.forEach((question) => revokePreview(question.imagePreview))
    setSectionEditor(null)
    setSectionQuestions([createEmptyQuestion()])
  }

  const openSectionCreate = () => {
    setQuestionEditor(null)
    setSectionEditor({ mode: 'create' })
    setSectionForm(EMPTY_SECTION)
    setSectionQuestions([createEmptyQuestion()])
  }

  const openSectionEdit = (section) => {
    setQuestionEditor(null)
    setSectionEditor({ mode: 'edit', section })
    setSectionForm({
      titleEn: section.titleEn || '',
      titleHi: section.titleHi || '',
      titleMr: section.titleMr || '',
      subtitleEn: section.subtitleEn || '',
      subtitleHi: section.subtitleHi || '',
      subtitleMr: section.subtitleMr || '',
      youtubeUrlEn: section.youtubeUrlEn || '',
      youtubeUrlHi: section.youtubeUrlHi || '',
      youtubeUrlMr: section.youtubeUrlMr || '',
      questionsToServe:
        section.questionsToServe == null || section.questionsToServe === ''
          ? ''
          : String(section.questionsToServe),
    })
  }

  const parseQuestionsToServe = (raw, bankSize) => {
    const trimmed = String(raw ?? '').trim()
    if (!trimmed) return null
    const value = Number(trimmed)
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      return { error: 'Questions per student must be a whole number from 1 to 100, or empty for all.' }
    }
    if (bankSize != null && value > bankSize) {
      return {
        error: `Questions per student (${value}) cannot exceed the question bank (${bankSize}).`,
      }
    }
    return { value }
  }

  const saveSection = async (event) => {
    event.preventDefault()
    if (saving || !sectionEditor) return

    if (
      !sectionForm.titleEn.trim() ||
      !sectionForm.titleHi.trim() ||
      !sectionForm.titleMr.trim() ||
      !sectionForm.subtitleEn.trim() ||
      !sectionForm.subtitleHi.trim() ||
      !sectionForm.subtitleMr.trim() ||
      !sectionForm.youtubeUrlEn.trim() ||
      !sectionForm.youtubeUrlHi.trim() ||
      !sectionForm.youtubeUrlMr.trim()
    ) {
      showError(
        'Incomplete section',
        'Fill all section titles, subtitles, and YouTube URLs for English, Hindi, and Marathi.'
      )
      return
    }

    if (sectionEditor.mode === 'create') {
      if (!sectionQuestions.length) {
        showError('Question required', 'Each section must include at least one question.')
        return
      }

      for (let index = 0; index < sectionQuestions.length; index += 1) {
        const message = validateQuestionDraft(sectionQuestions[index])
        if (message) {
          showError(`Question ${index + 1}`, message)
          return
        }
      }
    }

    const bankSize =
      sectionEditor.mode === 'create'
        ? sectionQuestions.length
        : (sectionEditor.section?.questions || []).length
    const serveParsed = parseQuestionsToServe(sectionForm.questionsToServe, bankSize)
    if (serveParsed?.error) {
      showError('Invalid quiz size', serveParsed.error)
      return
    }

    const sectionPayload = {
      ...sectionForm,
      questionsToServe: serveParsed?.value ?? null,
    }

    setSaving(true)
    try {
      if (sectionEditor.mode === 'edit') {
        const response = await updateAdminSection(
          programSlug,
          sectionEditor.section.id,
          sectionPayload
        )
        showSuccess('Section updated', response.message || 'Section saved.')
        setSectionEditor(null)
      } else {
        const response = await createAdminSection(programSlug, {
          ...sectionPayload,
          questions: sectionQuestions.map((question) => ({
            headlineEn: question.headlineEn.trim(),
            headlineHi: question.headlineHi.trim(),
            headlineMr: question.headlineMr.trim(),
            hasImage: Boolean(question.hasImage),
            imageFile: question.imageFile || undefined,
            options: question.options.map((option) => ({
              labelEn: option.labelEn.trim(),
              labelHi: option.labelHi.trim(),
              labelMr: option.labelMr.trim(),
              isCorrect: Boolean(option.isCorrect),
            })),
          })),
        })
        showSuccess(
          'Section created',
          response.message || 'Section and questions saved successfully.'
        )
        sectionQuestions.forEach((question) => revokePreview(question.imagePreview))
        setSectionEditor(null)
        setSectionQuestions([createEmptyQuestion()])

        const createdId = response.data?.id
        await loadTree()
        if (createdId) {
          window.requestAnimationFrame(() => {
            document
              .getElementById(`admin-section-${createdId}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          })
        }
        return
      }
      await loadTree()
    } catch (error) {
      showError('Could not save section', error.message || 'Please check the fields.')
    } finally {
      setSaving(false)
    }
  }

  const openQuestionCreate = (section) => {
    setSectionEditor(null)
    setQuestionEditor({ mode: 'create', section })
    setQuestionForm(createEmptyQuestion())
  }

  const openQuestionEdit = (section, question) => {
    setSectionEditor(null)
    setQuestionEditor({ mode: 'edit', section, question })
    setQuestionForm({
      headlineEn: question.headlineEn || '',
      headlineHi: question.headlineHi || '',
      headlineMr: question.headlineMr || '',
      hasImage: Boolean(question.hasImage),
      imageUrl: question.imageUrl || '',
      imageFile: null,
      imagePreview:
        question.hasImage && question.imageUrl ? resolveMediaUrl(question.imageUrl) : '',
      imageError: '',
      options: (question.options || []).map((option) => ({
        labelEn: option.labelEn || '',
        labelHi: option.labelHi || '',
        labelMr: option.labelMr || '',
        isCorrect: Boolean(option.isCorrect),
      })),
    })
  }

  const closeQuestionEditor = () => {
    revokePreview(questionForm.imagePreview)
    setQuestionEditor(null)
    setQuestionForm(createEmptyQuestion())
  }

  const saveQuestion = async (event) => {
    event.preventDefault()
    if (saving || !questionEditor) return

    const message = validateQuestionDraft(questionForm, {
      requireExistingImageOk: questionEditor.mode === 'edit',
    })
    if (message) {
      if (message.toLowerCase().includes('image')) {
        setQuestionForm((current) => ({ ...current, imageError: message }))
      }
      showError('Could not save question', message)
      return
    }

    setSaving(true)
    try {
      const payload = {
        headlineEn: questionForm.headlineEn.trim(),
        headlineHi: questionForm.headlineHi.trim(),
        headlineMr: questionForm.headlineMr.trim(),
        hasImage: questionForm.hasImage,
        keepExistingImage:
          questionForm.hasImage &&
          !questionForm.imageFile &&
          Boolean(questionForm.imageUrl),
        imageFile: questionForm.imageFile || undefined,
        options: questionForm.options.map((option) => ({
          labelEn: option.labelEn.trim(),
          labelHi: option.labelHi.trim(),
          labelMr: option.labelMr.trim(),
          isCorrect: Boolean(option.isCorrect),
        })),
      }

      if (questionEditor.mode === 'edit') {
        const response = await updateAdminQuestion(
          programSlug,
          questionEditor.section.id,
          questionEditor.question.id,
          payload
        )
        showSuccess('Question updated', response.message || 'Question saved.')
      } else {
        const response = await createAdminQuestion(
          programSlug,
          questionEditor.section.id,
          payload
        )
        showSuccess('Question created', response.message || 'Question added.')
      }
      revokePreview(questionForm.imagePreview)
      setQuestionEditor(null)
      setQuestionForm(createEmptyQuestion())
      await loadTree()
    } catch (error) {
      const imageFieldError = error.errors?.find(
        (item) => item.field === 'image' || String(item.field || '').includes('image')
      )
      if (imageFieldError) {
        setQuestionForm((current) => ({ ...current, imageError: imageFieldError.message }))
      }
      showError('Could not save question', error.message || 'Please check all fields.')
    } finally {
      setSaving(false)
    }
  }

  const requestDeleteQuestion = (section, question) => {
    const count = (section.questions || []).length
    if (count <= 1) {
      showError(
        'Cannot delete question',
        'Each section must keep at least one question. Delete the whole section instead, or add another question first.'
      )
      return
    }
    setDeleteTarget({ type: 'question', section, question })
  }

  const confirmDelete = async () => {
    if (!deleteTarget || saving) return

    if (deleteTarget.type === 'question') {
      const count = (deleteTarget.section.questions || []).length
      if (count <= 1) {
        showError(
          'Cannot delete question',
          'Each section must keep at least one question. Delete the whole section instead.'
        )
        setDeleteTarget(null)
        return
      }
    }

    setSaving(true)
    try {
      if (deleteTarget.type === 'section') {
        const response = await deleteAdminSection(programSlug, deleteTarget.section.id)
        showSuccess('Section removed', response.message || 'Section deleted.')
      } else {
        const response = await deleteAdminQuestion(
          programSlug,
          deleteTarget.section.id,
          deleteTarget.question.id
        )
        showSuccess('Question removed', response.message || 'Question deleted.')
      }
      setDeleteTarget(null)
      await loadTree()
    } catch (error) {
      showError('Could not delete', error.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading && !program) {
    return <PageLoader fill label="Loading program…" />
  }

  if (!program) return null

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/programs"
            className="text-sm font-medium text-muted transition hover:text-brand"
          >
            ← Back to programs
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Manage program
          </h1>
          <p className="mt-1 text-sm text-muted">
            Headings, sections, YouTube video, and MCQ questions in EN / HI / MR.
          </p>
        </div>
        <Link
          to={`/programs/${program.slug || programSlug}`}
          className="inline-flex items-center justify-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
        >
          Preview player
        </Link>
      </div>

      <form
        onSubmit={saveHeading}
        className="rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5"
      >
        <h2 className="font-display text-lg font-semibold text-ink">Main heading</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <LangInput
            label="English"
            value={headingForm.headingEn}
            onChange={(value) => setHeadingForm((current) => ({ ...current, headingEn: value }))}
          />
          <LangInput
            label="Hindi"
            value={headingForm.headingHi}
            onChange={(value) => setHeadingForm((current) => ({ ...current, headingHi: value }))}
          />
          <LangInput
            label="Marathi"
            value={headingForm.headingMr}
            onChange={(value) => setHeadingForm((current) => ({ ...current, headingMr: value }))}
          />
        </div>
        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            URL slug
          </span>
          <input
            value={headingForm.slug}
            onChange={(event) =>
              setHeadingForm((current) => ({ ...current, slug: event.target.value }))
            }
            className={[
              'mt-1.5 w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-brand/50',
              headingErrors.slug ? 'border-rose-300' : 'border-line',
            ].join(' ')}
          />
          <p className="mt-1.5 text-xs text-muted">
            Lowercase letters, numbers, and hyphens. Used in program URLs.
          </p>
          {headingErrors.slug && (
            <p className="mt-1.5 text-sm text-rose-600">{headingErrors.slug}</p>
          )}
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Start date
            </span>
            <input
              type="date"
              value={headingForm.startsAt}
              onChange={(event) =>
                setHeadingForm((current) => ({ ...current, startsAt: event.target.value }))
              }
              className={[
                'mt-1.5 w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-brand/50',
                headingErrors.startsAt ? 'border-rose-300' : 'border-line',
              ].join(' ')}
            />
            {headingErrors.startsAt && (
              <p className="mt-1.5 text-sm text-rose-600">{headingErrors.startsAt}</p>
            )}
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              End date
            </span>
            <input
              type="date"
              value={headingForm.endsAt}
              onChange={(event) =>
                setHeadingForm((current) => ({ ...current, endsAt: event.target.value }))
              }
              className={[
                'mt-1.5 w-full rounded-md border px-3.5 py-2.5 text-sm outline-none focus:border-brand/50',
                headingErrors.endsAt ? 'border-rose-300' : 'border-line',
              ].join(' ')}
            />
            {headingErrors.endsAt && (
              <p className="mt-1.5 text-sm text-rose-600">{headingErrors.endsAt}</p>
            )}
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span
            className={[
              'inline-flex rounded-full px-2.5 py-1 font-semibold',
              program.scheduleStatus === 'open'
                ? 'bg-emerald-50 text-emerald-700'
                : program.scheduleStatus === 'upcoming'
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-neutral-100 text-muted',
            ].join(' ')}
          >
            {scheduleStatusLabel(program.scheduleStatus)}
          </span>
          <span>
            {formatScheduleRange(program.startsOn || program.startsAt, program.endsOn || program.endsAt)}
          </span>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save program'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(17,24,39,0.04)] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Sections</h2>
            <p className="mt-1 text-sm text-muted">
              Each section needs a video plus at least one MCQ. Sections cannot be saved empty.
            </p>
          </div>
          <button
            type="button"
            onClick={openSectionCreate}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            Add section
          </button>
        </div>

        {incompleteSections.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            {incompleteSections.length} section
            {incompleteSections.length > 1 ? 's are' : ' is'} missing questions and will stay hidden
            from learners until fixed.
          </div>
        )}

        <div className="mt-5 space-y-4">
          {sections.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No sections yet. Add a section with at least one question to build this program.
            </p>
          )}

          {sections.map((section, index) => {
            const questionCount = (section.questions || []).length
            const isIncomplete = questionCount === 0

            return (
              <article
                key={section.id}
                id={`admin-section-${section.id}`}
                className={[
                  'rounded-xl border p-4 sm:p-5',
                  isIncomplete
                    ? 'border-amber-200 bg-amber-50/40'
                    : 'border-line bg-surface/40',
                ].join(' ')}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      Section {index + 1}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                      {section.titleEn}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{section.subtitleEn}</p>
                    <div className="mt-2 space-y-1 text-xs text-brand">
                      <p className="break-all">
                        <span className="font-semibold text-muted">EN:</span> {section.youtubeUrlEn}
                      </p>
                      <p className="break-all">
                        <span className="font-semibold text-muted">HI:</span> {section.youtubeUrlHi}
                      </p>
                      <p className="break-all">
                        <span className="font-semibold text-muted">MR:</span> {section.youtubeUrlMr}
                      </p>
                    </div>
                    <p className="mt-2 text-xs font-medium text-muted">
                      Bank {questionCount} question{questionCount === 1 ? '' : 's'}
                      {section.questionsToServe != null
                        ? ` · each student gets ${section.questionsToServe} at random`
                        : ' · each student gets all'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openSectionEdit(section)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                    >
                      Edit section
                    </button>
                    <button
                      type="button"
                      onClick={() => openQuestionCreate(section)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                    >
                      Add question
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: 'section', section })}
                      className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {isIncomplete && (
                    <div className="flex flex-col gap-3 rounded-lg border border-dashed border-amber-300 bg-white/80 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-amber-900">
                        This section has no questions yet. Add at least one before learners can see
                        it.
                      </p>
                      <button
                        type="button"
                        onClick={() => openQuestionCreate(section)}
                        className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-deep"
                      >
                        Add first question
                      </button>
                    </div>
                  )}

                  {(section.questions || []).map((question, qIndex) => (
                    <div
                      key={question.id}
                      className="rounded-lg border border-line bg-white px-3 py-3 sm:px-4"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                            Q{qIndex + 1}
                          </p>
                          <p className="mt-1 text-sm font-medium text-ink">{question.headlineEn}</p>
                          <p className="mt-1 text-xs text-muted">
                            {question.hasImage ? 'Image enabled' : 'No image'} ·{' '}
                            {(question.options || []).length} options
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openQuestionEdit(section, question)}
                            className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => requestDeleteQuestion(section, question)}
                            disabled={questionCount <= 1}
                            title={
                              questionCount <= 1
                                ? 'Sections must keep at least one question'
                                : 'Delete question'
                            }
                            className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {sectionEditor && (
        <Modal
          title={sectionEditor.mode === 'edit' ? 'Edit section' : 'Add section'}
          onClose={() => !saving && closeSectionEditor()}
          wide={sectionEditor.mode === 'create'}
        >
          <form onSubmit={saveSection} className="space-y-4">
            <TripleFields
              label="Title"
              values={{
                en: sectionForm.titleEn,
                hi: sectionForm.titleHi,
                mr: sectionForm.titleMr,
              }}
              onChange={(lang, value) =>
                setSectionForm((current) => ({
                  ...current,
                  [`title${lang}`]: value,
                }))
              }
            />
            <TripleFields
              label="Subtitle"
              values={{
                en: sectionForm.subtitleEn,
                hi: sectionForm.subtitleHi,
                mr: sectionForm.subtitleMr,
              }}
              onChange={(lang, value) =>
                setSectionForm((current) => ({
                  ...current,
                  [`subtitle${lang}`]: value,
                }))
              }
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                YouTube video URLs
              </p>
              <p className="mt-1 text-sm text-muted">
                Candidates see the video that matches their quiz language preference.
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    English
                  </span>
                  <input
                    value={sectionForm.youtubeUrlEn}
                    onChange={(event) =>
                      setSectionForm((current) => ({
                        ...current,
                        youtubeUrlEn: event.target.value,
                      }))
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="mt-1.5 w-full rounded-md border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand/50"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    Hindi
                  </span>
                  <input
                    value={sectionForm.youtubeUrlHi}
                    onChange={(event) =>
                      setSectionForm((current) => ({
                        ...current,
                        youtubeUrlHi: event.target.value,
                      }))
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="mt-1.5 w-full rounded-md border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand/50"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    Marathi
                  </span>
                  <input
                    value={sectionForm.youtubeUrlMr}
                    onChange={(event) =>
                      setSectionForm((current) => ({
                        ...current,
                        youtubeUrlMr: event.target.value,
                      }))
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="mt-1.5 w-full rounded-md border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand/50"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface/60 p-3.5 sm:p-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Questions per student
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  inputMode="numeric"
                  value={sectionForm.questionsToServe}
                  onChange={(event) =>
                    setSectionForm((current) => ({
                      ...current,
                      questionsToServe: event.target.value,
                    }))
                  }
                  placeholder="All questions"
                  className="mt-1.5 w-full max-w-xs rounded-md border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand/50"
                />
              </label>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Leave empty to serve the full bank. Set 10 or 15 to give each candidate a random
                subset from this section’s question bank. The set is fixed after their first quiz
                open.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSectionForm((current) => ({ ...current, questionsToServe: '' }))
                  }
                  className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-muted transition hover:border-brand/30 hover:text-brand"
                >
                  All
                </button>
                {QUESTIONS_TO_SERVE_PRESETS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() =>
                      setSectionForm((current) => ({
                        ...current,
                        questionsToServe: String(count),
                      }))
                    }
                    className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-muted transition hover:border-brand/30 hover:text-brand"
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {sectionEditor.mode === 'create' && (
              <div className="space-y-4 border-t border-line pt-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">Questions</h3>
                    <p className="mt-1 text-sm text-muted">
                      Add at least one MCQ. You can include more before saving.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSectionQuestions((current) => [...current, createEmptyQuestion()])
                    }
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                  >
                    Add another question
                  </button>
                </div>

                {sectionQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-line bg-surface/40 p-3 sm:p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">Question {index + 1}</p>
                      <button
                        type="button"
                        disabled={sectionQuestions.length <= 1}
                        onClick={() => {
                          if (sectionQuestions.length <= 1) {
                            showError(
                              'Question required',
                              'Each section must include at least one question.'
                            )
                            return
                          }
                          setSectionQuestions((current) => {
                            const next = [...current]
                            revokePreview(next[index]?.imagePreview)
                            next.splice(index, 1)
                            return next
                          })
                        }}
                        className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                    <QuestionFields
                      question={question}
                      correctGroupName={`section-correct-${index}`}
                      onChange={(updater) =>
                        setSectionQuestions((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? typeof updater === 'function'
                                ? updater(item)
                                : updater
                              : item
                          )
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            <ModalActions
              saving={saving}
              onCancel={closeSectionEditor}
              submitLabel={sectionEditor.mode === 'create' ? 'Create section' : 'Save'}
            />
          </form>
        </Modal>
      )}

      {questionEditor && (
        <Modal
          title={questionEditor.mode === 'edit' ? 'Edit question' : 'Add question'}
          onClose={() => !saving && closeQuestionEditor()}
          wide
        >
          <form onSubmit={saveQuestion} className="space-y-4">
            <QuestionFields
              question={questionForm}
              correctGroupName="question-correct"
              onChange={setQuestionForm}
            />
            <ModalActions saving={saving} onCancel={closeQuestionEditor} />
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Confirm delete" onClose={() => !saving && setDeleteTarget(null)}>
          <p className="text-sm text-muted">
            {deleteTarget.type === 'section'
              ? `Delete section “${deleteTarget.section.titleEn}” and its questions?`
              : `Delete question “${deleteTarget.question.headlineEn}”? This section must still keep at least one question.`}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDeleteTarget(null)}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={confirmDelete}
              className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            >
              {saving ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function QuestionFields({ question, onChange, correctGroupName }) {
  const onQuestionImageChange = (event) => {
    const file = event.target.files?.[0] || null
    if (!file) {
      onChange((current) => ({
        ...current,
        imageFile: null,
        imagePreview: current.imageUrl ? resolveMediaUrl(current.imageUrl) : '',
        imageError: '',
      }))
      return
    }

    const error = validateImageFile(file)
    if (error) {
      event.target.value = ''
      onChange((current) => ({
        ...current,
        imageFile: null,
        imageError: error,
      }))
      return
    }

    const previewUrl = URL.createObjectURL(file)
    onChange((current) => {
      revokePreview(current.imagePreview)
      return {
        ...current,
        imageFile: file,
        imagePreview: previewUrl,
        imageError: '',
      }
    })
  }

  return (
    <div className="space-y-4">
      <TripleTextAreas
        label="Question headline"
        hint={`Observation-style questions supported · max ${QUESTION_HEADLINE_MAX} characters per language`}
        maxLength={QUESTION_HEADLINE_MAX}
        values={{
          en: question.headlineEn,
          hi: question.headlineHi,
          mr: question.headlineMr,
        }}
        onChange={(lang, value) =>
          onChange((current) => ({
            ...current,
            [`headline${lang}`]: value,
          }))
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={question.hasImage}
            onChange={(event) =>
              onChange((current) => {
                if (!event.target.checked) {
                  revokePreview(current.imagePreview)
                }
                return {
                  ...current,
                  hasImage: event.target.checked,
                  imageFile: event.target.checked ? current.imageFile : null,
                  imagePreview: event.target.checked
                    ? current.imagePreview ||
                      (current.imageUrl ? resolveMediaUrl(current.imageUrl) : '')
                    : '',
                  imageError: '',
                }
              })
            }
          />
          Include image
        </label>
      </div>

      {question.hasImage && (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Upload image (max 2MB)
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
              onChange={onQuestionImageChange}
              className={[
                'mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand',
                question.imageError ? 'border-rose-300' : 'border-line',
              ].join(' ')}
            />
            <p className="mt-1.5 text-xs text-muted">JPG, PNG, WEBP, or GIF · Maximum size 2MB</p>
            {question.imageError && (
              <p className="mt-1.5 text-sm text-rose-600">{question.imageError}</p>
            )}
          </label>

          {question.imagePreview && (
            <div className="overflow-hidden rounded-xl border border-line bg-surface/50">
              <img
                src={question.imagePreview}
                alt="Question preview"
                className="max-h-56 w-full object-contain"
              />
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          Options (select one correct)
        </p>
        {question.options.map((option, index) => (
          <div key={index} className="rounded-xl border border-line bg-white p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">Option {index + 1}</p>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand">
                <input
                  type="radio"
                  name={correctGroupName}
                  checked={option.isCorrect}
                  onChange={() =>
                    onChange((current) => ({
                      ...current,
                      options: current.options.map((item, itemIndex) => ({
                        ...item,
                        isCorrect: itemIndex === index,
                      })),
                    }))
                  }
                />
                Correct answer
              </label>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <LangInput
                label="EN"
                value={option.labelEn}
                maxLength={OPTION_LABEL_MAX}
                onChange={(value) =>
                  onChange((current) => ({
                    ...current,
                    options: current.options.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, labelEn: value } : item
                    ),
                  }))
                }
              />
              <LangInput
                label="HI"
                value={option.labelHi}
                maxLength={OPTION_LABEL_MAX}
                onChange={(value) =>
                  onChange((current) => ({
                    ...current,
                    options: current.options.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, labelHi: value } : item
                    ),
                  }))
                }
              />
              <LangInput
                label="MR"
                value={option.labelMr}
                maxLength={OPTION_LABEL_MAX}
                onChange={(value) =>
                  onChange((current) => ({
                    ...current,
                    options: current.options.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, labelMr: value } : item
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function LangInput({ label, value, onChange, maxLength }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      <input
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand/50"
      />
    </label>
  )
}

function LangTextArea({ label, value, onChange, maxLength }) {
  const length = String(value || '').length
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        <span>{label}</span>
        {maxLength ? (
          <span className={length > maxLength ? 'normal-case tracking-normal text-rose-600' : 'normal-case tracking-normal'}>
            {length}/{maxLength}
          </span>
        ) : null}
      </span>
      <textarea
        value={value}
        maxLength={maxLength}
        rows={4}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full resize-y rounded-md border border-line bg-white px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-brand/50"
      />
    </label>
  )
}

function TripleFields({ label, values, onChange, maxLength }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <LangInput
          label="English"
          value={values.en}
          maxLength={maxLength}
          onChange={(value) => onChange('En', value)}
        />
        <LangInput
          label="Hindi"
          value={values.hi}
          maxLength={maxLength}
          onChange={(value) => onChange('Hi', value)}
        />
        <LangInput
          label="Marathi"
          value={values.mr}
          maxLength={maxLength}
          onChange={(value) => onChange('Mr', value)}
        />
      </div>
    </div>
  )
}

function TripleTextAreas({ label, hint, values, onChange, maxLength }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <LangTextArea
          label="English"
          value={values.en}
          maxLength={maxLength}
          onChange={(value) => onChange('En', value)}
        />
        <LangTextArea
          label="Hindi"
          value={values.hi}
          maxLength={maxLength}
          onChange={(value) => onChange('Hi', value)}
        />
        <LangTextArea
          label="Marathi"
          value={values.mr}
          maxLength={maxLength}
          onChange={(value) => onChange('Mr', value)}
        />
      </div>
    </div>
  )
}

function ModalActions({ saving, onCancel, submitLabel = 'Save' }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <button
        type="button"
        disabled={saving}
        onClick={onCancel}
        className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {saving ? 'Saving…' : submitLabel}
      </button>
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
          'relative z-[81] max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(17,24,39,0.2)] sm:p-6',
          wide ? 'max-w-3xl' : 'max-w-xl',
        ].join(' ')}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2 py-1 text-lg leading-none text-muted hover:bg-neutral-100"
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

export default ProgramDetailAdmin
