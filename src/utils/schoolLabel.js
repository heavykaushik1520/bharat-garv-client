export function normalizeSchoolText(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

/** Secondary line: `Ward : X | Medium : Y` */
export function formatSchoolMeta(school) {
  if (!school) return ''
  const ward = normalizeSchoolText(school.ward)
  const medium = normalizeSchoolText(school.medium)
  const parts = []
  if (ward) parts.push(`Ward : ${ward}`)
  if (medium) parts.push(`Medium : ${medium}`)
  return parts.join(' | ')
}

/**
 * Compact single-line label.
 * Example: `School Name · Ward : Ward 1 | Medium : English`
 */
export function formatSchoolLabel(school) {
  if (!school) return ''
  const name = normalizeSchoolText(school.name || school.schoolNameRaw)
  if (!name) return ''
  const meta = formatSchoolMeta({
    ward: school.ward ?? school.schoolWard,
    medium: school.medium ?? school.schoolMedium,
  })
  return meta ? `${name} · ${meta}` : name
}
