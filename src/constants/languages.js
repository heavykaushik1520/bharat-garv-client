export const CONTENT_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', short: 'EN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', short: 'HI' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', short: 'MR' },
]

export const CONTENT_LANGUAGE_CODES = CONTENT_LANGUAGES.map((lang) => lang.code)

export const CONTENT_LANGUAGE_LABELS = Object.fromEntries(
  CONTENT_LANGUAGES.map((lang) => [lang.code, lang.label])
)

export function normalizeContentLanguage(code, fallback = 'en') {
  const value = String(code || '').trim().toLowerCase()
  return CONTENT_LANGUAGE_CODES.includes(value) ? value : fallback
}

export function getContentLanguage(code) {
  const normalized = normalizeContentLanguage(code)
  return CONTENT_LANGUAGES.find((lang) => lang.code === normalized) || CONTENT_LANGUAGES[0]
}
