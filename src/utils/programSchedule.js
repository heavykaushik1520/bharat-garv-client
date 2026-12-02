/** Convert ISO / MySQL datetime to <input type="date"> value (UTC calendar day). */
export function toDateInputValue(value) {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value).trim())) return String(value).trim()

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** Send YYYY-MM-DD to API (date-only schedule). */
export function dateInputToApi(value) {
  if (!value) return ''
  const trimmed = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  return toDateInputValue(trimmed)
}

function formatUtcDate(value) {
  const day = toDateInputValue(value)
  if (!day) return '—'
  const date = new Date(`${day}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatScheduleRange(startsAt, endsAt) {
  return `${formatUtcDate(startsAt)} → ${formatUtcDate(endsAt)}`
}

export function scheduleStatusLabel(status) {
  if (status === 'open') return 'Open'
  if (status === 'upcoming') return 'Upcoming'
  if (status === 'ended') return 'Ended'
  return '—'
}

export function defaultProgramWindow() {
  const start = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const startDay = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`
  const end = new Date(start)
  end.setDate(end.getDate() + 30)
  const endDay = `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`
  return {
    startsAt: startDay,
    endsAt: endDay,
  }
}
