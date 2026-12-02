/** Allowed student standards for signup, profile, and admin filters. */
export const MIN_STANDARD = 5
export const MAX_STANDARD = 9

export const STANDARDS = Array.from(
  { length: MAX_STANDARD - MIN_STANDARD + 1 },
  (_, index) => MIN_STANDARD + index
)
