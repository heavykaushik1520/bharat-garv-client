import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getCompetitionGuide } from '../content/competitionGuide'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRulesAcknowledgement } from '../hooks/useRulesAcknowledgement'
import { readRulesNext } from '../utils/rulesAcknowledgement'

function ProgramRules() {
  const navigate = useNavigate()
  const location = useLocation()
  const { language } = useLanguage()
  const { isAuthenticated } = useAuth()
  const { acknowledged, acknowledge } = useRulesAcknowledgement()
  const [confirmed, setConfirmed] = useState(false)
  const nextPath = readRulesNext(location.search)

  const guide = useMemo(() => getCompetitionGuide(language.code), [language.code])
  const page = guide.page
  const rules = guide.rules

  useEffect(() => {
    if (acknowledged) setConfirmed(true)
  }, [acknowledged])

  const continueAfterAck = () => {
    if (!confirmed && !acknowledged) return
    if (!acknowledged) acknowledge()

    if (nextPath) {
      if (isAuthenticated || nextPath.startsWith('/signin') || nextPath.startsWith('/signup')) {
        navigate(nextPath, { replace: true })
        return
      }
      navigate('/signin', { replace: true, state: { from: nextPath } })
      return
    }

    navigate('/competition#participate', { replace: true })
  }

  return (
    <div className="relative flex w-full flex-1 flex-col bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_42%,#f8fafc_100%)]">
      <section className="relative overflow-hidden border-b border-line bg-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-brand/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-gold/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32 lg:px-8">
          <p className="text-sm font-semibold tracking-[0.18em] text-gold">{page.heroEyebrow}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {page.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg sm:leading-8">
            {page.heroBody}
          </p>
        </div>
      </section>

      <div className="relative mx-auto w-full max-w-4xl flex-1 px-4 pb-36 pt-8 sm:px-6 sm:pb-40 sm:pt-12 lg:px-8">
        <section id="rules">
          <p className="text-sm font-semibold tracking-[0.18em] text-brand">{rules.eyebrow}</p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {rules.title}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{rules.intro}</p>

          <ol className="mt-8 space-y-3 sm:space-y-4">
            {rules.items.map((rule, index) => (
              <li
                key={`rule-${index}`}
                className="flex gap-4 rounded-2xl border border-line/80 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(17,24,39,0.03)] sm:gap-5 sm:px-5 sm:py-5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 font-display text-sm font-semibold text-brand-deep">
                  {index + 1}
                </span>
                <p className="text-[15px] leading-relaxed text-muted sm:text-base sm:leading-7">
                  {rule}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 shadow-[0_-12px_40px_rgba(17,24,39,0.08)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
          <label className="flex cursor-pointer items-start gap-3 sm:max-w-xl">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-line text-brand focus:ring-brand/30"
            />
            <span className="text-sm leading-relaxed text-ink">
              {page.ackLabelPrefix} <strong>{page.ackRules}</strong>
              {page.ackLabelSuffix}
            </span>
          </label>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Link
              to="/competition"
              className="inline-flex items-center justify-center rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-brand/30 hover:text-ink"
            >
              {page.backToCompetition}
            </Link>
            <button
              type="button"
              disabled={!confirmed}
              onClick={continueAfterAck}
              className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              {acknowledged ? page.continueLabel : page.confirmContinueLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgramRules
