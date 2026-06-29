import { describe, expect, it } from 'vitest'
import {
  calculatePayoff,
  calculatePortfolioPayoff,
  orderDebtsByStrategy,
} from './debtCalculator'

describe('calculatePayoff', () => {
  it('calculates the correct payoff date and month count', () => {
    const from = new Date(2026, 0, 1) // Jan 2026
    // No interest, $1000 at $100/mo → 10 months.
    const result = calculatePayoff({ balance: 1000, annualRate: 0, monthlyPayment: 100 }, from)
    expect(result.months).toBe(10)
    expect(result.payoffDate.getFullYear()).toBe(2026)
    expect(result.payoffDate.getMonth()).toBe(10) // November (0-indexed)
  })

  it('calculates total interest paid', () => {
    // $1200 at 12% APR (1%/mo), paying $1200/mo → cleared in 2 months.
    const result = calculatePayoff({ balance: 1200, annualRate: 12, monthlyPayment: 1200 })
    expect(result.months).toBe(2)
    // Month 1 interest = 12.00, month 2 interest = 0.12 → ~12.12
    expect(result.totalInterest).toBeCloseTo(12.12, 2)
    expect(result.monthlyInterest).toBeCloseTo(12, 2)
  })

  it('handles the edge case of payment less than the monthly interest', () => {
    // $1000 at 24% APR (2%/mo → $20 interest), paying only $10/mo.
    const result = calculatePayoff({ balance: 1000, annualRate: 24, monthlyPayment: 10 })
    expect(result.months).toBe(Infinity)
    expect(result.totalInterest).toBe(Infinity)
    expect(Number.isNaN(result.payoffDate.getTime())).toBe(true)
  })

  it('returns zero for an already-paid debt', () => {
    const result = calculatePayoff({ balance: 0, annualRate: 19.99, monthlyPayment: 100 })
    expect(result.months).toBe(0)
    expect(result.totalInterest).toBe(0)
  })
})

describe('orderDebtsByStrategy', () => {
  const debts = [
    { name: 'loc', interestRate: 5.2, balance: 20000 },
    { name: 'mastercard', interestRate: 19.99, balance: 5000 },
  ]

  it('orders avalanche by interest rate descending', () => {
    const ordered = orderDebtsByStrategy(debts, 'avalanche')
    expect(ordered.map((d) => d.name)).toEqual(['mastercard', 'loc'])
  })

  it('orders snowball by balance ascending', () => {
    const ordered = orderDebtsByStrategy(debts, 'snowball')
    expect(ordered.map((d) => d.name)).toEqual(['mastercard', 'loc'])
  })

  it('does not mutate the input array', () => {
    const copy = [...debts]
    orderDebtsByStrategy(debts, 'avalanche')
    expect(debts).toEqual(copy)
  })
})

describe('calculatePortfolioPayoff', () => {
  it('pays off multiple zero-interest debts within the shared budget', () => {
    const from = new Date(2026, 0, 1)
    const result = calculatePortfolioPayoff(
      [
        { balance: 1000, annualRate: 0 },
        { balance: 2000, annualRate: 0 },
      ],
      3000,
      'avalanche',
      from,
    )
    expect(result.months).toBe(1)
    expect(result.totalInterest).toBe(0)
  })

  it('returns Infinity when the budget cannot service the debt', () => {
    const result = calculatePortfolioPayoff([{ balance: 10000, annualRate: 24 }], 10, 'avalanche')
    expect(result.months).toBe(Infinity)
  })
})
