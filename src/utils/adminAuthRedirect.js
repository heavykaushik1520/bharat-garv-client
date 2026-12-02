/** Keep post-admin-auth redirects on admin app paths only. */
export function safeAdminAuthRedirect(target, fallback = '/admin/analytics') {
  if (typeof target !== 'string') return fallback

  const value = target.trim()
  if (!value.startsWith('/admin')) return fallback
  if (value.startsWith('//')) return fallback
  if (value.includes('://')) return fallback

  const blocked = new Set([
    '/admin/signin',
    '/admin/forgot-password',
    '/admin/reset-password',
  ])
  const pathOnly = value.split('?')[0].split('#')[0]
  if (blocked.has(pathOnly)) return fallback

  return value
}
