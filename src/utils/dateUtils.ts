/** Number of days left in the current month, inclusive of today. */
export function daysRemainingInMonth(from: Date = new Date()): number {
  const lastDay = new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate()
  return lastDay - from.getDate()
}

/** Short label for the current month, e.g. "June 2026". */
export function currentMonthLabel(from: Date = new Date()): string {
  return from.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })
}

/**
 * Human relative time, e.g. "3 hours ago", "just now", "2 days ago".
 * Returns "unknown" when the input is missing or unparseable.
 */
export function timeAgo(iso: string | undefined, now: Date = new Date()): string {
  if (!iso) return 'unknown'
  const then = new Date(iso)
  const ms = now.getTime() - then.getTime()
  if (Number.isNaN(ms)) return 'unknown'
  if (ms < 60_000) return 'just now'

  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`

  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}
