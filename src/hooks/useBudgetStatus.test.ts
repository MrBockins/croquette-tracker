import { describe, expect, it } from 'vitest'
import { deriveBudgetStatuses } from './useBudgetStatus'
import type { BudgetTarget } from '../config/budgets'
import type { SpendingCategory } from '../types'

const targets: BudgetTarget[] = [
  { label: 'Dining out', categoryKey: 'fcat_dining', budget: 400, icon: '🍕' },
  { label: 'Shopping', budget: 200, icon: '🛍️' },
  { label: 'Rent', budget: 2000, icon: '🏠', fixed: true },
]

function cat(partial: Partial<SpendingCategory>): SpendingCategory {
  return { label: '', categoryKey: '', spent: 0, currency: 'CAD', ...partial }
}

describe('deriveBudgetStatuses', () => {
  it('matches a target to a category by categoryKey', () => {
    const categories = [cat({ label: 'Restaurants', categoryKey: 'fcat_dining', spent: 100 })]
    const [dining] = deriveBudgetStatuses(targets, categories)
    expect(dining.spent).toBe(100)
    expect(dining.remaining).toBe(300)
    expect(dining.ratio).toBeCloseTo(0.25)
    expect(dining.level).toBe('green')
  })

  it('falls back to matching by label when no key matches', () => {
    const categories = [cat({ label: 'Shopping', categoryKey: 'fcat_other', spent: 180 })]
    const statuses = deriveBudgetStatuses(targets, categories)
    const shopping = statuses.find((s) => s.label === 'Shopping')!
    expect(shopping.spent).toBe(180)
    expect(shopping.level).toBe('red') // 180/200 = 90%
  })

  it('reports zero spend for targets with no matching category', () => {
    const statuses = deriveBudgetStatuses(targets, [])
    expect(statuses.every((s) => s.spent === 0)).toBe(true)
    expect(statuses.every((s) => s.level === 'green')).toBe(true)
  })

  it('carries the fixed flag through', () => {
    const statuses = deriveBudgetStatuses(targets, [])
    expect(statuses.find((s) => s.label === 'Rent')!.fixed).toBe(true)
    expect(statuses.find((s) => s.label === 'Shopping')!.fixed).toBe(false)
  })

  it('treats negative amounts as positive spend', () => {
    const categories = [cat({ label: 'Dining', categoryKey: 'fcat_dining', spent: -200 })]
    const [dining] = deriveBudgetStatuses(targets, categories)
    expect(dining.spent).toBe(200)
  })
})
