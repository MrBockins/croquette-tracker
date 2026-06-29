import { describe, expect, it } from 'vitest'
import { currentMonthLabel, daysRemainingInMonth, timeAgo } from './dateUtils'

describe('daysRemainingInMonth', () => {
  it('counts days left inclusive of upcoming days', () => {
    // June has 30 days; on the 29th, 1 day remains.
    expect(daysRemainingInMonth(new Date(2026, 5, 29))).toBe(1)
    // On the 1st of June, 29 days remain.
    expect(daysRemainingInMonth(new Date(2026, 5, 1))).toBe(29)
  })
})

describe('timeAgo', () => {
  const now = new Date(2026, 5, 29, 12, 0, 0)

  it('returns "just now" for very recent times', () => {
    expect(timeAgo(new Date(2026, 5, 29, 11, 59, 30).toISOString(), now)).toBe('just now')
  })

  it('formats hours ago', () => {
    expect(timeAgo(new Date(2026, 5, 29, 9, 0, 0).toISOString(), now)).toBe('3 hours ago')
  })

  it('formats days ago', () => {
    expect(timeAgo(new Date(2026, 5, 27, 12, 0, 0).toISOString(), now)).toBe('2 days ago')
  })

  it('returns "unknown" for missing or invalid input', () => {
    expect(timeAgo(undefined, now)).toBe('unknown')
    expect(timeAgo('not-a-date', now)).toBe('unknown')
  })
})

describe('currentMonthLabel', () => {
  it('renders a human month + year', () => {
    expect(currentMonthLabel(new Date(2026, 5, 1))).toContain('2026')
  })
})
