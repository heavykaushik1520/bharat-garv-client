import { GUIDE_ACK_VERSION } from '../content/competitionGuide'
import { safeAuthRedirect } from './authRedirect'

const STORAGE_KEY = 'bg_competition_guide_ack'

export function hasRulesAcknowledgement() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw)
    return Number(parsed?.version) === GUIDE_ACK_VERSION && Boolean(parsed?.acknowledgedAt)
  } catch {
    return false
  }
}

export function saveRulesAcknowledgement() {
  const payload = {
    version: GUIDE_ACK_VERSION,
    acknowledgedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Private mode / blocked storage — still allow in-memory flow for this session via return value
  }
  return payload
}

export function clearRulesAcknowledgement() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore
  }
}

export function buildRulesPath(nextPath) {
  const safeNext = safeAuthRedirect(nextPath, '')
  if (!safeNext) return '/rules'
  return `/rules?next=${encodeURIComponent(safeNext)}`
}

/** @deprecated Use buildRulesPath */
export function buildRulesFaqPath(nextPath) {
  return buildRulesPath(nextPath)
}

export function readRulesNext(search) {
  try {
    const params = new URLSearchParams(search || '')
    return safeAuthRedirect(params.get('next') || '', '')
  } catch {
    return ''
  }
}

/** @deprecated Use readRulesNext */
export function readRulesFaqNext(search) {
  return readRulesNext(search)
}
