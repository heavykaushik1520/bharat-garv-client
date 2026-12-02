import { normalizeContentLanguage } from '../constants/languages'

const SUFFIX = {
  en: 'En',
  hi: 'Hi',
  mr: 'Mr',
}

/**
 * Resolve a multilingual entity field for quiz/program content.
 * Falls back to English, then any available locale value.
 */
export function localized(entity, field, langCode = 'en') {
  if (!entity) return ''

  const code = normalizeContentLanguage(langCode)
  const preferredKey = `${field}${SUFFIX[code]}`
  const englishKey = `${field}En`

  const preferred = entity[preferredKey]
  if (typeof preferred === 'string' && preferred.trim()) return preferred

  const english = entity[englishKey] || entity[`${field}_en`]
  if (typeof english === 'string' && english.trim()) return english

  for (const suffix of Object.values(SUFFIX)) {
    const value = entity[`${field}${suffix}`]
    if (typeof value === 'string' && value.trim()) return value
  }

  return ''
}
