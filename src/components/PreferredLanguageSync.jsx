import { useEffect } from 'react'
import { useLanguage } from '../context/LanguageContext'

/** Keep <html lang> in sync with the navbar language. */
function PreferredLanguageSync() {
  const { language } = useLanguage()

  useEffect(() => {
    document.documentElement.lang = language.code
  }, [language.code])

  return null
}

export default PreferredLanguageSync
