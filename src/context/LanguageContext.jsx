import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getUiCopy } from '../i18n/uiCopy'
import { CONTENT_LANGUAGES, getContentLanguage, normalizeContentLanguage } from '../constants/languages'

export const LANGUAGES = CONTENT_LANGUAGES
const STORAGE_KEY = 'bharatgarv-language'

const LanguageContext = createContext(null)

function readStoredLanguageCode() {
  try {
    return normalizeContentLanguage(localStorage.getItem(STORAGE_KEY), 'en')
  } catch {
    return 'en'
  }
}

export function getLanguageByCode(code) {
  return getContentLanguage(code)
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => getContentLanguage(readStoredLanguageCode()))

  const setLanguage = useCallback((next) => {
    const resolved =
      typeof next === 'string' ? getContentLanguage(next) : getContentLanguage(next?.code)
    setLanguageState(resolved)
  }, [])

  const setLanguageByCode = useCallback(
    (code) => {
      setLanguage(code)
    },
    [setLanguage]
  )

  useEffect(() => {
    document.documentElement.lang = language.code
    try {
      localStorage.setItem(STORAGE_KEY, language.code)
    } catch {
      // Ignore storage write failures
    }
  }, [language.code])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      setLanguageByCode,
      languages: LANGUAGES,
      t: getUiCopy(language.code),
    }),
    [language, setLanguage, setLanguageByCode]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
