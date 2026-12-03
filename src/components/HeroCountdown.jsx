import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import {
  COMPETITION_ENDS_AT,
  getRemaining,
  padTime,
} from '../utils/competitionCountdown'

const LABELS = {
  en: {
    closes: 'Ends 31 Dec',
    days: 'D',
    hours: 'H',
    minutes: 'M',
    seconds: 'S',
    participate: 'Participate',
  },
  hi: {
    closes: 'समाप्ति 31 दिसं',
    days: 'दि',
    hours: 'घं',
    minutes: 'मि',
    seconds: 'से',
    participate: 'भाग लें',
  },
  mr: {
    closes: 'समाप्ती ३१ डिसें',
    days: 'दि',
    hours: 'ता',
    minutes: 'मि',
    seconds: 'से',
    participate: 'सहभागी व्हा',
  },
}

function Unit({ value, label, digits = 2 }) {
  const display = digits === 2 ? padTime(value) : String(value)

  return (
    <div className="hero-timer__unit">
      <span className="hero-timer__value">{display}</span>
      <span className="hero-timer__label">{label}</span>
    </div>
  )
}

function Separator() {
  return (
    <span className="hero-timer__sep" aria-hidden="true">
      :
    </span>
  )
}

function HeroCountdown() {
  const { language } = useLanguage()
  const labels = LABELS[language.code] || LABELS.en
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
      {
        key: 'days',
        value: remaining.days,
        label: labels.days,
        digits: remaining.days > 99 ? 3 : 2,
      },
      { key: 'hours', value: remaining.hours, label: labels.hours, digits: 2 },
      { key: 'minutes', value: remaining.minutes, label: labels.minutes, digits: 2 },
      { key: 'seconds', value: remaining.seconds, label: labels.seconds, digits: 2 },
    ],
    [labels, remaining],
  )

  if (remaining.ended) return null

  const ariaLabel = `${labels.closes}. ${remaining.days}d ${remaining.hours}h ${remaining.minutes}m ${remaining.seconds}s`

  return (
    <div className="hero-timer" role="timer" aria-live="polite" aria-label={ariaLabel}>
      <span className="hero-timer__dot" aria-hidden="true" />
      <p className="hero-timer__closes">{labels.closes}</p>

      <div className="hero-timer__track">
        {units.map((unit, index) => (
          <div key={unit.key} className="hero-timer__group">
            {index > 0 ? <Separator /> : null}
            <Unit value={unit.value} label={unit.label} digits={unit.digits} />
          </div>
        ))}
      </div>

      <Link to="/competition#participate" className="hero-timer__cta">
        {labels.participate}
      </Link>
    </div>
  )
}

export default HeroCountdown
