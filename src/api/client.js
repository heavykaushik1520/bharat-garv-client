const API_BASE = String(import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
const ASSETS_BASE = String(
  import.meta.env.VITE_ASSETS_URL || API_BASE.replace(/\/api\/?$/, '') || ''
).replace(/\/+$/, '')
const TOKEN_KEY = 'bg_auth_token'
const USER_KEY = 'bg_auth_user'
const ADMIN_TOKEN_KEY = 'bg_admin_token'
const ADMIN_USER_KEY = 'bg_admin_user'

/** Turn API-relative paths like /uploads/... into absolute URLs when using a remote API. */
export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return ''
  if (/^(https?:|blob:|data:)/i.test(url)) return url
  if (url.startsWith('/')) return `${ASSETS_BASE}${url}`
  return url
}

let onUnauthorized = null
let onAdminUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = typeof handler === 'function' ? handler : null
}

export function setAdminUnauthorizedHandler(handler) {
  onAdminUnauthorized = typeof handler === 'function' ? handler : null
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getStoredAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminAuthToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token)
  else localStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function clearAdminSessionStorage() {
  setAdminAuthToken(null)
  localStorage.removeItem(ADMIN_USER_KEY)
}

function isAdminApiPath(path) {
  return String(path || '').startsWith('/admin/')
}

function isPublicStudentAuthPath(path) {
  return [
    '/auth/login',
    '/auth/signup',
    '/auth/forgot-password',
    '/auth/reset-password',
  ].includes(path)
}

function isPublicAdminAuthPath(path) {
  return [
    '/admin/auth/login',
    '/admin/auth/forgot-password',
    '/admin/auth/reset-password',
    '/admin/auth/create',
  ].includes(path)
}

async function request(path, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  if (isFormData && headers['Content-Type']) {
    delete headers['Content-Type']
  }

  if (!headers.Authorization) {
    if (isAdminApiPath(path)) {
      const adminToken = getStoredAdminToken()
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`
    } else {
      const token = getStoredToken()
      if (token) headers.Authorization = `Bearer ${token}`
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    if (response.status === 401) {
      if (isAdminApiPath(path) && !isPublicAdminAuthPath(path)) {
        clearAdminSessionStorage()
        onAdminUnauthorized?.()
      } else if (!isAdminApiPath(path) && !isPublicStudentAuthPath(path)) {
        setAuthToken(null)
        localStorage.removeItem(USER_KEY)
        onUnauthorized?.()
      }
    }
    const error = new Error(payload?.message || 'Something went wrong')
    error.status = response.status
    error.errors = payload?.errors || []
    error.payload = payload
    throw error
  }

  return payload
}

export function createAdminAccount(body) {
  return request('/admin/auth/create', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function adminLogin(body) {
  return request('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function fetchCurrentAdmin() {
  return request('/admin/auth/me')
}

export function adminForgotPassword(body) {
  return request('/admin/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function adminResetPassword(body) {
  return request('/admin/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

function buildQuestionFormData({
  headlineEn,
  headlineHi,
  headlineMr,
  hasImage,
  keepExistingImage = false,
  options,
  imageFile,
  sortOrder,
}) {
  const formData = new FormData()
  formData.append('headlineEn', headlineEn)
  formData.append('headlineHi', headlineHi)
  formData.append('headlineMr', headlineMr)
  formData.append('hasImage', hasImage ? 'true' : 'false')
  formData.append('keepExistingImage', keepExistingImage ? 'true' : 'false')
  formData.append('options', JSON.stringify(options))
  if (sortOrder !== undefined && sortOrder !== null && sortOrder !== '') {
    formData.append('sortOrder', String(sortOrder))
  }
  if (imageFile) {
    formData.append('image', imageFile)
  }
  return formData
}

function buildSectionCreateFormData({
  titleEn,
  titleHi,
  titleMr,
  subtitleEn,
  subtitleHi,
  subtitleMr,
  youtubeUrlEn,
  youtubeUrlHi,
  youtubeUrlMr,
  sortOrder,
  questionsToServe = null,
  questions = [],
}) {
  const formData = new FormData()
  formData.append('titleEn', titleEn)
  formData.append('titleHi', titleHi)
  formData.append('titleMr', titleMr)
  formData.append('subtitleEn', subtitleEn)
  formData.append('subtitleHi', subtitleHi)
  formData.append('subtitleMr', subtitleMr)
  formData.append('youtubeUrlEn', youtubeUrlEn)
  formData.append('youtubeUrlHi', youtubeUrlHi)
  formData.append('youtubeUrlMr', youtubeUrlMr)
  if (sortOrder !== undefined && sortOrder !== null && sortOrder !== '') {
    formData.append('sortOrder', String(sortOrder))
  }
  if (questionsToServe !== undefined && questionsToServe !== null && questionsToServe !== '') {
    formData.append('questionsToServe', String(questionsToServe))
  }

  const payloadQuestions = questions.map((question) => ({
    headlineEn: question.headlineEn,
    headlineHi: question.headlineHi,
    headlineMr: question.headlineMr,
    hasImage: Boolean(question.hasImage),
    options: question.options,
    ...(question.sortOrder !== undefined && question.sortOrder !== null && question.sortOrder !== ''
      ? { sortOrder: question.sortOrder }
      : {}),
  }))
  formData.append('questions', JSON.stringify(payloadQuestions))

  questions.forEach((question, index) => {
    if (question.hasImage && question.imageFile) {
      formData.append(`image_${index}`, question.imageFile)
    }
  })

  return formData
}

export function submitContactMessage(body) {
  return request('/contact', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function searchSchools({ search = '', limit = 20 } = {}) {
  const params = new URLSearchParams({
    search,
    limit: String(limit),
  })
  return request(`/schools?${params.toString()}`)
}

export function getSchool(id) {
  return request(`/schools/${id}`)
}

export function signupUser(body) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function loginUser(body) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function forgotPassword(body) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function resetPassword(body) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function fetchCurrentUser() {
  return request('/auth/me')
}

export function updateProfile(body) {
  return request('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function updatePreferredLanguage(preferredLanguage) {
  return request('/auth/language', {
    method: 'PATCH',
    body: JSON.stringify({ preferredLanguage }),
  })
}

export function changePassword(body) {
  return request('/auth/password', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function getAdminSchools({ search = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  })
  return request(`/admin/schools?${params.toString()}`)
}

export function getAdminAnalyticsDashboard({
  programId,
  topLimit = 5,
  schoolPage = 1,
  schoolLimit = 20,
  schoolSearch = '',
  schoolSort = 'participants_desc',
} = {}) {
  const params = new URLSearchParams({
    topLimit: String(topLimit),
    schoolPage: String(schoolPage),
    schoolLimit: String(schoolLimit),
    schoolSearch,
    schoolSort,
  })
  if (programId) params.set('programId', String(programId))
  return request(`/admin/analytics/dashboard?${params.toString()}`)
}

export function getAdminAnalyticsSchools({
  programId,
  search = '',
  page = 1,
  limit = 20,
  sort = 'participants_desc',
} = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
    sort,
  })
  if (programId) params.set('programId', String(programId))
  return request(`/admin/analytics/schools?${params.toString()}`)
}

export async function downloadAdminAnalyticsSchoolsExport({
  programId,
  search = '',
  sort = 'participants_desc',
} = {}) {
  const params = new URLSearchParams({
    search,
    sort,
  })
  if (programId) params.set('programId', String(programId))

  const token = getStoredAdminToken()
  const response = await fetch(
    `${API_BASE}/admin/analytics/schools/export?${params.toString()}`,
    {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }
  )

  if (!response.ok) {
    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    if (response.status === 401) {
      clearAdminSessionStorage()
      onAdminUnauthorized?.()
    }
    const error = new Error(payload?.message || 'Could not download Excel report')
    error.status = response.status
    error.errors = payload?.errors || []
    throw error
  }

  const blob = await response.blob()
  if (!blob || blob.size === 0) {
    throw new Error('Export file was empty. Please try again.')
  }

  const filename =
    parseContentDispositionFilename(response.headers.get('Content-Disposition')) ||
    'bharat-garv-school-participation.xlsx'
  const rowCountHeader = response.headers.get('X-Export-Row-Count')
  const rowCount = rowCountHeader ? Number(rowCountHeader) : null

  const objectUrl = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return {
    filename,
    rowCount: Number.isFinite(rowCount) ? rowCount : null,
    size: blob.size,
  }
}

export function getAdminAnalyticsClasses({ programId } = {}) {
  const params = new URLSearchParams()
  if (programId) params.set('programId', String(programId))
  const query = params.toString()
  return request(`/admin/analytics/classes${query ? `?${query}` : ''}`)
}

export function getAdminAnalyticsToppers({ programId, limit = 5 } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
  })
  if (programId) params.set('programId', String(programId))
  return request(`/admin/analytics/toppers?${params.toString()}`)
}

export function getAdminSchool(id) {
  return request(`/admin/schools/${id}`)
}

/** Typeahead helper: searches schools without loading the full list. */
export function searchAdminSchools({ search = '', limit = 20 } = {}) {
  return getAdminSchools({ search, page: 1, limit })
}

export function createAdminSchool(body) {
  return request('/admin/schools', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateAdminSchool(id, body) {
  return request(`/admin/schools/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteAdminSchool(id) {
  return request(`/admin/schools/${id}`, {
    method: 'DELETE',
  })
}

export async function downloadAdminSchoolsTemplate(format = 'xlsx') {
  const token = getStoredAdminToken()
  const params = new URLSearchParams({ format })
  const response = await fetch(
    `${API_BASE}/admin/schools/import/template?${params.toString()}`,
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }
  )

  if (!response.ok) {
    let message = 'Could not download template'
    try {
      const payload = await response.json()
      message = payload?.message || message
    } catch {
      // ignore
    }
    if (response.status === 401) {
      clearAdminSessionStorage()
      onAdminUnauthorized?.()
    }
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  const blob = await response.blob()
  const filename =
    parseContentDispositionFilename(response.headers.get('Content-Disposition')) ||
    `bharat-garv-schools-template.${format}`
  const objectUrl = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }
}

export async function importAdminSchools(file) {
  const token = getStoredAdminToken()
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE}/admin/schools/import`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAdminSessionStorage()
      onAdminUnauthorized?.()
    }
    const error = new Error(payload?.message || 'Could not import schools')
    error.status = response.status
    error.errors = payload?.errors || []
    error.payload = payload
    throw error
  }

  return payload
}

function buildAdminStudentsQuery({
  search = '',
  schoolId = '',
  standard = '',
  preferredLanguage = '',
  status = 'all',
  sort = 'newest',
} = {}) {
  const params = new URLSearchParams({
    search,
    status,
    sort,
  })

  if (schoolId) params.set('schoolId', String(schoolId))
  if (standard) params.set('standard', String(standard))
  if (preferredLanguage) params.set('preferredLanguage', preferredLanguage)

  return params
}

function parseContentDispositionFilename(headerValue) {
  if (!headerValue) return null

  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(headerValue)
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim().replace(/^"|"$/g, ''))
    } catch {
      return utfMatch[1].trim().replace(/^"|"$/g, '')
    }
  }

  const plainMatch = /filename="?([^";]+)"?/i.exec(headerValue)
  return plainMatch?.[1]?.trim() || null
}

export function getAdminStudents({
  search = '',
  page = 1,
  limit = 10,
  schoolId = '',
  standard = '',
  preferredLanguage = '',
  status = 'all',
  sort = 'newest',
} = {}) {
  const params = buildAdminStudentsQuery({
    search,
    schoolId,
    standard,
    preferredLanguage,
    status,
    sort,
  })
  params.set('page', String(page))
  params.set('limit', String(limit))

  return request(`/admin/students?${params.toString()}`)
}

export async function downloadAdminStudentListExport({
  list = 'registered',
  format = 'xlsx',
} = {}) {
  const safeList = list === 'participated' ? 'participated' : 'registered'
  const safeFormat = format === 'csv' ? 'csv' : 'xlsx'
  const params = new URLSearchParams({
    list: safeList,
    format: safeFormat,
  })
  const token = getStoredAdminToken()
  const response = await fetch(`${API_BASE}/admin/students/list-export?${params.toString()}`, {
    method: 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    if (response.status === 401) {
      clearAdminSessionStorage()
      onAdminUnauthorized?.()
    }

    const error = new Error(payload?.message || 'Could not download student list file')
    error.status = response.status
    error.errors = payload?.errors || []
    throw error
  }

  const blob = await response.blob()
  if (!blob || blob.size === 0) {
    throw new Error('Student list file was empty. Please try again.')
  }

  const fallbackName = `bharat-garv-${safeList}-students.${safeFormat}`
  const filename =
    parseContentDispositionFilename(response.headers.get('Content-Disposition')) || fallbackName
  const rowCountHeader = response.headers.get('X-Export-Row-Count')
  const rowCount = rowCountHeader ? Number(rowCountHeader) : null

  const objectUrl = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return {
    filename,
    rowCount: Number.isFinite(rowCount) ? rowCount : null,
    size: blob.size,
    list: safeList,
    format: safeFormat,
  }
}

export async function downloadAdminStudentsExport({
  search = '',
  schoolId = '',
  standard = '',
  preferredLanguage = '',
  status = 'all',
  sort = 'newest',
  format = 'csv',
} = {}) {
  const params = buildAdminStudentsQuery({
    search,
    schoolId,
    standard,
    preferredLanguage,
    status,
    sort,
  })
  params.set('format', format === 'xlsx' ? 'xlsx' : 'csv')

  const headers = {}
  const token = getStoredToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE}/admin/students/export?${params.toString()}`, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    if (response.status === 401) {
      setAuthToken(null)
      localStorage.removeItem(USER_KEY)
      onUnauthorized?.()
    }

    const error = new Error(payload?.message || 'Export failed. Please try again.')
    error.status = response.status
    error.errors = payload?.errors || []
    error.payload = payload
    throw error
  }

  const blob = await response.blob()
  if (!blob || blob.size === 0) {
    throw new Error('Export file was empty. Please try again.')
  }

  const fallbackName = `students-export.${format === 'xlsx' ? 'xlsx' : 'csv'}`
  const filename =
    parseContentDispositionFilename(response.headers.get('Content-Disposition')) || fallbackName
  const rowCountHeader = response.headers.get('X-Export-Row-Count')
  const rowCount = rowCountHeader ? Number(rowCountHeader) : null

  const objectUrl = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return {
    filename,
    rowCount: Number.isFinite(rowCount) ? rowCount : null,
    size: blob.size,
    format: format === 'xlsx' ? 'xlsx' : 'csv',
  }
}

export function getAdminStudent(id) {
  return request(`/admin/students/${id}`)
}

export function updateAdminStudentStatus(id, body) {
  return request(`/admin/students/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function getAdminPrograms({ search = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  })
  return request(`/admin/programs?${params.toString()}`)
}

export function getAdminProgram(id) {
  return request(`/admin/programs/${id}`)
}

export function createAdminProgram(body) {
  return request('/admin/programs', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateAdminProgram(id, body) {
  return request(`/admin/programs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteAdminProgram(id) {
  return request(`/admin/programs/${id}`, {
    method: 'DELETE',
  })
}

export function getAdminProgramTree(programId) {
  return request(`/admin/programs/${programId}/tree`)
}

export function createAdminSection(programId, body) {
  return request(`/admin/programs/${programId}/sections`, {
    method: 'POST',
    body: buildSectionCreateFormData(body),
  })
}

export function updateAdminSection(programId, sectionId, body) {
  return request(`/admin/programs/${programId}/sections/${sectionId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteAdminSection(programId, sectionId) {
  return request(`/admin/programs/${programId}/sections/${sectionId}`, {
    method: 'DELETE',
  })
}

export function createAdminQuestion(programId, sectionId, body) {
  return request(`/admin/programs/${programId}/sections/${sectionId}/questions`, {
    method: 'POST',
    body: buildQuestionFormData(body),
  })
}

export function updateAdminQuestion(programId, sectionId, questionId, body) {
  return request(`/admin/programs/${programId}/sections/${sectionId}/questions/${questionId}`, {
    method: 'PUT',
    body: buildQuestionFormData(body),
  })
}

export function deleteAdminQuestion(programId, sectionId, questionId) {
  return request(`/admin/programs/${programId}/sections/${sectionId}/questions/${questionId}`, {
    method: 'DELETE',
  })
}

export function listPublicPrograms({ search = '', page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  })
  return request(`/programs?${params.toString()}`)
}

export function getPublicProgram(id) {
  return request(`/programs/${id}`)
}

export function submitProgramSection(programId, sectionId, body) {
  return request(`/programs/${programId}/sections/${sectionId}/submit`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function reportProgramVideoProgress(programId, sectionId, body) {
  return request(`/programs/${programId}/sections/${sectionId}/video-progress`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function getProgramCertificate(programId) {
  return request(`/programs/${programId}/certificate`)
}

async function fetchCertificatePdf(path, { method = 'GET', fallbackCode = 'certificate' } = {}) {
  const token = getStoredToken()
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    let message = 'Could not download certificate'
    try {
      const payload = await response.json()
      message = payload?.message || message
    } catch {
      // ignore
    }
    if (response.status === 401) {
      setAuthToken(null)
      localStorage.removeItem(USER_KEY)
      onUnauthorized?.()
    }
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  const blob = await response.blob()
  const codeHeader = response.headers.get('X-Certificate-Code')
  const filename =
    parseContentDispositionFilename(response.headers.get('Content-Disposition')) ||
    `Bharat-Garv-Certificate-${codeHeader || fallbackCode}.pdf`

  const objectUrl = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return { filename, size: blob.size, certificateCode: codeHeader || fallbackCode }
}

export async function downloadProgramCertificate(programId, fallbackCode = 'certificate') {
  return fetchCertificatePdf(`/programs/${programId}/certificate/download`, {
    fallbackCode,
  })
}

export function listMyCertificates() {
  return request('/certificates')
}

export async function downloadMyCertificate(programId, fallbackCode = 'certificate') {
  return fetchCertificatePdf(`/certificates/${programId}/download`, { fallbackCode })
}

export async function regenerateMyCertificate(programId, fallbackCode = 'certificate') {
  return fetchCertificatePdf(`/certificates/${programId}/regenerate`, {
    method: 'POST',
    fallbackCode,
  })
}
