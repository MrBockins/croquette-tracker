import { describe, expect, it } from 'vitest'
import { formatCurrency, formatCurrencyWhole } from './formatCurrency'

describe('formatCurrency', () => {
  it('formats CAD amounts correctly', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
    expect(formatCurrency(12.99)).toBe('$12.99')
  })

  it('handles zero and negative values', () => {
    expect(formatCurrency(0)).toBe('$0.00')
    expect(formatCurrency(-1234.5)).toBe('-$1,234.50')
  })

  it('handles large numbers with commas', () => {
    expect(formatCurrency(1234567.89)).toBe('$1,234,567.89')
  })

  it('falls back to $0.00 for non-finite input', () => {
    expect(formatCurrency(Number.NaN)).toBe('$0.00')
    expect(formatCurrency(Infinity)).toBe('$0.00')
  })

  it('formatCurrencyWhole drops the cents', () => {
    expect(formatCurrencyWhole(2052)).toBe('$2,052')
    expect(formatCurrencyWhole(1234.99)).toBe('$1,235')
  })
})
