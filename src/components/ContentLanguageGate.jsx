import { useEffect, useState } from 'react'
import { CONTENT_LANGUAGES, normalizeContentLanguage } from '../constants/languages'

/**
 * Participation step: confirm quiz content language before starting a program.
 * Site chrome remains English; only quiz/related content uses this choice.
 */
function ContentLanguageGate({
  initialLanguage = 'en',
  programTitle = '',
  saving = false,
  error = '',
  onConfirm,
}) {
  const [selected, setSelected] = useState(() => normalizeContentLanguage(initialLanguage))

  useEffect(() => {
    setSelected(normalizeContentLanguage(initialLanguage))
  }, [initialLanguage])

  const onContinue = () => {
    if (saving) return
    onConfirm(normalizeContentLanguage(selected))
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
      <section className="w-full overflow-hidden rounded-3xl border border-line bg-white shadow-[0_16px_40px_rgba(17,24,39,0.06)]">
        <div className="border-b border-line bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_55%,#eff6ff_100%)] px-6 py-7 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Before you begin
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Choose your quiz language
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Questions, answers, and program content will appear only in the language you select.
          </p>
          {programTitle ? (
            <p className="mt-4 rounded-xl border border-line/80 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-ink">
              {programTitle}
            </p>
          ) : null}
        </div>

        <div className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Preferred language
            </legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Quiz language">
              {CONTENT_LANGUAGES.map((lang) => {
                const active = selected === lang.code
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={saving}
                    onClick={() => setSelected(lang.code)}
                    className={[
                      'rounded-2xl border px-4 py-4 text-left transition',
                      active
                        ? 'border-brand bg-brand/5 shadow-[0_0_0_1px_rgba(107,32,77,0.12)]'
                        : 'border-line bg-surface/40 hover:border-brand/30',
                      saving ? 'cursor-not-allowed opacity-70' : '',
                    ].join(' ')}
                  >
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      {lang.short}
                    </span>
                    <span className="mt-1 block font-display text-lg font-semibold text-ink">
                      {lang.nativeLabel}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{lang.label}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <button
            type="button"
            onClick={onContinue}
            disabled={saving}
            className="inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Continue to program'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ContentLanguageGate
