/** Keep post-auth redirects on same-origin app paths only. */
export function safeAuthRedirect(target, fallback = '/') {
  if (typeof target !== 'string') return fallback

  const value = target.trim()
  if (!value.startsWith('/')) return fallback
  if (value.startsWith('//')) return fallback
  if (value.includes('://')) return fallback

  const blocked = new Set(['/signin', '/signup'])
  const pathOnly = value.split('?')[0].split('#')[0]
  if (blocked.has(pathOnly)) return fallback

  return value
}

export function locationToRedirect(location) {
  if (!location?.pathname) return '/'
  return `${location.pathname}${location.search || ''}${location.hash || ''}`
}
