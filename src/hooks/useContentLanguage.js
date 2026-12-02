import { useMemo } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { CONTENT_LANGUAGES, getContentLanguage, normalizeContentLanguage } from '../constants/languages'

/**
 * Program/quiz content language follows the site language from the navbar.
 */
export function useContentLanguage() {
  const { language: siteLanguage } = useLanguage()

  return useMemo(() => {
    const code = normalizeContentLanguage(siteLanguage?.code, 'en')
    const language = getContentLanguage(code)
    return {
      code,
      language,
      languages: CONTENT_LANGUAGES,
      label: language.label,
    }
  }, [siteLanguage?.code])
}
