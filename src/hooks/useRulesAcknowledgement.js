import { useCallback, useEffect, useState } from 'react'
import {
  hasRulesAcknowledgement,
  saveRulesAcknowledgement,
} from '../utils/rulesAcknowledgement'

export function useRulesAcknowledgement() {
  const [acknowledged, setAcknowledged] = useState(() => hasRulesAcknowledgement())

  useEffect(() => {
    const sync = () => setAcknowledged(hasRulesAcknowledgement())
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('bg-guide-ack', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('bg-guide-ack', sync)
    }
  }, [])

  const acknowledge = useCallback(() => {
    saveRulesAcknowledgement()
    setAcknowledged(true)
    window.dispatchEvent(new Event('bg-guide-ack'))
  }, [])

  return { acknowledged, acknowledge }
}
