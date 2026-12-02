/** Strip leading/trailing whitespace from sign-in credentials. */
export function sanitizeCredential(value) {
  return String(value ?? '').trim()
}

/** Emails never contain spaces — strip all whitespace and lowercase. */
export function sanitizeEmailInput(value) {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

/** Keep password content, but never allow leading/trailing vacant spaces. */
export function sanitizePasswordInput(value) {
  return String(value ?? '').trim()
}
