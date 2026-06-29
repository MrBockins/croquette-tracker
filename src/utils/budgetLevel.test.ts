import { describe, expect, it } from 'vitest'
import { BUDGET_COLORS, getBudgetLevel } from './budgetLevel'

describe('getBudgetLevel', () => {
  it('returns green under 60%', () => {
    expect(getBudgetLevel(0)).toBe('green')
    expect(getBudgetLevel(0.59)).toBe('green')
  })

  it('returns yellow between 60% and 85%', () => {
    expect(getBudgetLevel(0.6)).toBe('yellow')
    expect(getBudgetLevel(0.75)).toBe('yellow')
    expect(getBudgetLevel(0.85)).toBe('yellow')
  })

  it('returns red over 85%', () => {
    expect(getBudgetLevel(0.851)).toBe('red')
    expect(getBudgetLevel(1.2)).toBe('red')
  })

  it('maps every level to its spec colour', () => {
    expect(BUDGET_COLORS.green).toBe('#2dd4bf')
    expect(BUDGET_COLORS.yellow).toBe('#fbbf24')
    expect(BUDGET_COLORS.red).toBe('#f87171')
  })
})
