import { useEffect, useMemo, useState } from 'react'
import {
  COMPETITION_ENDS_AT,
  getRemaining,
  padTime,
} from '../utils/competitionCountdown'

export { COMPETITION_ENDS_AT }

function TimeUnit({ value, label, digits = 2 }) {
  const display = digits === 2 ? padTime(value) : String(value)

  return (
    <div className="countdown-unit">
      <div className="countdown-card">
        <span className="countdown-card__value">{display}</span>
        <span className="countdown-card__slot" aria-hidden="true" />
      </div>
      <p className="countdown-unit__label">{label}</p>
    </div>
  )
}

function Colon() {
  return (
    <span className="countdown-colon" aria-hidden="true">
      <i />
      <i />
    </span>
  )
}

function CompetitionCountdown({ copy }) {
  const targetMs = COMPETITION_ENDS_AT.getTime()
  const [remaining, setRemaining] = useState(() => getRemaining(targetMs))

  useEffect(() => {
    setRemaining(getRemaining(targetMs))
    const id = window.setInterval(() => {
      setRemaining(getRemaining(targetMs))
    }, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  const units = useMemo(
    () => [
      { key: 'days', value: remaining.days, label: copy.days, digits: remaining.days > 99 ? 3 : 2 },
      { key: 'hours', value: remaining.hours, label: copy.hours, digits: 2 },
      { key: 'minutes', value: remaining.minutes, label: copy.minutes, digits: 2 },
      { key: 'seconds', value: remaining.seconds, label: copy.seconds, digits: 2 },
    ],
    [copy.days, copy.hours, copy.minutes, copy.seconds, remaining],
  )

  return (
    <section className="countdown-band relative w-full overflow-hidden" aria-live="polite">
      <div className="countdown-band__glow countdown-band__glow--left" aria-hidden="true" />
      <div className="countdown-band__glow countdown-band__glow--right" aria-hidden="true" />
      <div className="countdown-band__grid" aria-hidden="true" />

      <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="flex flex-col items-center text-center">
          <div className="countdown-eyebrow">
            <span className="countdown-eyebrow__rule" aria-hidden="true" />
            <p className="countdown-eyebrow__text">{copy.eyebrow}</p>
            <span className="countdown-eyebrow__rule" aria-hidden="true" />
          </div>

          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-[2rem]">
            {remaining.ended ? copy.endedTitle : copy.title}
          </h2>

          {!remaining.ended ? (
            <p className="mt-2 max-w-md text-sm text-white/70 sm:text-[15px]">{copy.subtitle}</p>
          ) : null}

          {remaining.ended ? (
            <p className="mt-6 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white/85">
              {copy.endedMessage}
            </p>
          ) : (
            <div className="countdown-track mt-7 sm:mt-8">
              {units.map((unit, index) => (
                <div key={unit.key} className="contents">
                  {index > 0 ? <Colon /> : null}
                  <TimeUnit value={unit.value} label={unit.label} digits={unit.digits} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default CompetitionCountdown
