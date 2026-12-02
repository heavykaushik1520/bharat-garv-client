/** Competition closes end of day, 31 Dec 2026 (IST). */
export const COMPETITION_ENDS_AT = new Date('2026-12-31T23:59:59+05:30')

export function getRemaining(targetMs = COMPETITION_ENDS_AT.getTime()) {
  const diff = Math.max(0, targetMs - Date.now())
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds, ended: diff <= 0 }
}

export function padTime(value) {
  return String(value).padStart(2, '0')
}
