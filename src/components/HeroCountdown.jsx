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
    closes: 'Closes 31 December 2026',
    remaining: 'Remaining Time',
    days: 'Days',
    hours: 'Hrs',
    minutes: 'Mins',
    seconds: 'Secs',
    participate: 'Participate Now',
  },
  hi: {
    closes: 'समाप्ति 31 दिसंबर 2026',
    remaining: 'शेष समय',
    days: 'दिन',
    hours: 'घं',
    minutes: 'मि',
    seconds: 'से',
    participate: 'अभी भाग लें',
  },
  mr: {
    closes: 'समाप्ती ३१ डिसेंबर २०२६',
    remaining: 'उरलेला वेळ',
    days: 'दिवस',
    hours: 'तास',
    minutes: 'मि',
    seconds: 'से',
    participate: 'आता सहभागी व्हा',
  },
}

function Unit({ value, label, digits = 2 }) {
  const display = digits === 2 ? padTime(value) : String(value)

  return (
    <div className="hero-timer__unit">
      <div className="hero-timer__card">
        <span className="hero-timer__value">{display}</span>
      </div>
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

  const ariaLabel = `${remaining.days} ${labels.days}, ${remaining.hours} ${labels.hours}, ${remaining.minutes} ${labels.minutes}, ${remaining.seconds} ${labels.seconds}`

  return (
    <div className="hero-timer">
      <div className="hero-timer__meta">
        <p className="hero-timer__closes">{labels.closes}</p>
        <p className="hero-timer__remaining">{labels.remaining}</p>
      </div>
      <div className="hero-timer__track" role="timer" aria-live="polite" aria-label={ariaLabel}>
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
