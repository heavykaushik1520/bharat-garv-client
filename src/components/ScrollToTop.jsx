import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function scrollPageToTop({ behavior = 'auto' } = {}) {
  const scrollingElement = document.scrollingElement || document.documentElement
  window.scrollTo({ top: 0, left: 0, behavior })
  if (scrollingElement) scrollingElement.scrollTop = 0
  document.body.scrollTop = 0
}

/**
 * Scrolls to top on every route change.
 * If the URL has a hash, scrolls to that section after paint.
 */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.replace(/^#/, ''))
      const frame = window.requestAnimationFrame(() => {
        const target = id ? document.getElementById(id) : null
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          scrollPageToTop()
        }
      })
      return () => window.cancelAnimationFrame(frame)
    }

    scrollPageToTop()
    return undefined
  }, [pathname, hash, key])

  return null
}

export default ScrollToTop
