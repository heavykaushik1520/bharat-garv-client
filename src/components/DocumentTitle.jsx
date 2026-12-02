import { matchPath, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

function brandName(languageCode) {
  return languageCode === 'hi' || languageCode === 'mr' ? 'भारत गर्व' : 'Bharat Garv'
}

function withBrand(pageTitle, brand) {
  const page = String(pageTitle || '').trim()
  if (!page) return brand
  if (page === brand) return brand
  return `${page} · ${brand}`
}

function resolveTitle(pathname, t, brand) {
  // Owned by the page (dynamic heading) — leave unset here.
  if (matchPath({ path: '/programs/:programSlug', end: true }, pathname)) {
    return ''
  }
  if (matchPath({ path: '/admin/programs/:programSlug', end: true }, pathname)) {
    return ''
  }

  const exact = {
    '/': brand,
    '/competition': t.navCompetition,
    '/rules': t.pageTitleRules,
    '/contact': t.navContact,
    '/signup': t.signupTitle,
    '/signin': t.signinTitle,
    '/forgot-password': t.pageTitleForgotPassword,
    '/reset-password': t.pageTitleResetPassword,
    '/profile': t.profileTitle,
    '/certificates': t.profileCertificatesTitle,
    '/admin/signin': t.pageTitleAdminSignIn,
    '/admin/forgot-password': t.pageTitleAdminForgotPassword,
    '/admin/reset-password': t.pageTitleAdminResetPassword,
    '/admin': 'Admin',
    '/admin/analytics': 'Analytics',
    '/admin/students': 'Students',
    '/admin/schools': 'Schools',
    '/admin/programs': 'Programs',
  }

  if (Object.prototype.hasOwnProperty.call(exact, pathname)) {
    return withBrand(exact[pathname], brand)
  }

  if (pathname.startsWith('/admin/')) {
    return withBrand('Admin', brand)
  }

  return brand
}

function DocumentTitle() {
  const { pathname } = useLocation()
  const { t, language } = useLanguage()
  const brand = brandName(language.code)
  const title = resolveTitle(pathname, t, brand)

  useDocumentTitle(title)

  return null
}

export default DocumentTitle
