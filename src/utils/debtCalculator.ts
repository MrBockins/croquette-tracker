import type { DebtProjection, PayoffInput } from '../types'

/** Adds a whole number of months to a date, returning a new Date. */
function addMonths(from: Date, months: number): Date {
  const d = new Date(from.getTime())
  d.setMonth(d.getMonth() + months)
  return d
}

const MAX_MONTHS = 1200 // 100 years — anything beyond is treated as "never pays off"

/**
 * Projects the payoff of a single debt using fixed monthly payments against a
 * compounding balance. Simulates month-by-month so integer month counts and
 * accrued interest stay accurate, including the partial final payment.
 *
 * Edge case: when the monthly payment does not cover the first month's interest
 * the balance never shrinks. In that case `months` and `totalInterest` are
 * `Infinity` and `payoffDate` is an invalid Date.
 */
export function calculatePayoff(input: PayoffInput, from: Date = new Date()): DebtProjection {
  const { balance, annualRate, monthlyPayment } = input
  const monthlyRate = annualRate / 100 / 12
  const monthlyInterest = balance * monthlyRate

  if (balance <= 0) {
    return { months: 0, payoffDate: new Date(from.getTime()), totalInterest: 0, monthlyInterest: 0 }
  }

  // Payment can't even keep up with interest → debt never clears.
  if (monthlyPayment <= monthlyInterest) {
    return {
      months: Infinity,
      payoffDate: new Date(NaN),
      totalInterest: Infinity,
      monthlyInterest,
    }
  }

  let remaining = balance
  let totalInterest = 0
  let months = 0

  while (remaining > 0 && months < MAX_MONTHS) {
    const interest = remaining * monthlyRate
    totalInterest += interest
    remaining = remaining + interest - monthlyPayment
    months += 1
  }

  if (months >= MAX_MONTHS && remaining > 0) {
    return { months: Infinity, payoffDate: new Date(NaN), totalInterest: Infinity, monthlyInterest }
  }

  return {
    months,
    payoffDate: addMonths(from, months),
    totalInterest,
    monthlyInterest,
  }
}

export interface PortfolioDebt {
  balance: number
  /** Annual interest rate as a percentage. */
  annualRate: number
}

export interface PortfolioProjection {
  months: number
  payoffDate: Date
  totalInterest: number
}

/**
 * Projects payoff of multiple debts sharing a single monthly payment budget,
 * following the given strategy (avalanche = highest rate first). Each month all
 * balances accrue interest, then the full payment is applied to the
 * highest-priority outstanding debt, cascading to the next as each clears.
 */
export function calculatePortfolioPayoff(
  debts: PortfolioDebt[],
  monthlyPayment: number,
  strategy: 'avalanche' | 'snowball',
  from: Date = new Date(),
): PortfolioProjection {
  const ordered = orderDebtsByStrategy(
    debts.map((d) => ({ ...d, interestRate: d.annualRate })),
    strategy,
  )
  let balances = ordered.map((d) => d.balance)
  const rates = ordered.map((d) => d.annualRate / 100 / 12)
  let totalInterest = 0
  let months = 0

  const remaining = () => balances.reduce((sum, b) => sum + Math.max(0, b), 0)

  if (remaining() <= 0) {
    return { months: 0, payoffDate: new Date(from.getTime()), totalInterest: 0 }
  }

  while (remaining() > 0 && months < MAX_MONTHS) {
    // Accrue interest on all outstanding balances.
    for (let i = 0; i < balances.length; i += 1) {
      if (balances[i] > 0) {
        const interest = balances[i] * rates[i]
        totalInterest += interest
        balances[i] += interest
      }
    }
    // Apply the whole payment to the highest-priority debt, cascading down.
    let pay = monthlyPayment
    for (let i = 0; i < balances.length && pay > 0; i += 1) {
      if (balances[i] <= 0) continue
      const applied = Math.min(pay, balances[i])
      balances[i] -= applied
      pay -= applied
    }
    months += 1
    // Guard: if nothing was paid down this month, the budget can't service the debt.
    if (pay === monthlyPayment) break
  }

  if (remaining() > 0) {
    return { months: Infinity, payoffDate: new Date(NaN), totalInterest: Infinity }
  }

  const payoffDate = new Date(from.getTime())
  payoffDate.setMonth(payoffDate.getMonth() + months)
  return { months, payoffDate, totalInterest }
}

/**
 * Orders debts according to a repayment strategy.
 * - avalanche: highest interest rate first (minimises total interest)
 * - snowball: smallest balance first (maximises early wins)
 *
 * Returns a new array; the input is not mutated.
 */
export function orderDebtsByStrategy<T extends { interestRate: number; balance: number }>(
  debts: T[],
  strategy: 'avalanche' | 'snowball',
): T[] {
  return [...debts].sort((a, b) =>
    strategy === 'avalanche' ? b.interestRate - a.interestRate : a.balance - b.balance,
  )
}
