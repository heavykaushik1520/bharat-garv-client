import { useEffect } from 'react'

/** Sets `document.title` for the current screen. Empty values are ignored. */
export function useDocumentTitle(title) {
  useEffect(() => {
    const next = String(title || '').trim()
    if (!next) return
    document.title = next
  }, [title])
}
