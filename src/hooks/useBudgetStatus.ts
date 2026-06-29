import { BUDGET_TARGETS, type BudgetTarget } from '../config/budgets'
import type { BudgetStatus, SpendingCategory } from '../types'
import { getBudgetLevel } from '../utils/budgetLevel'
import { useSpending } from './useSpending'

/**
 * Merges configured budget targets with live spending. Matches a target to a
 * spending category first by `categoryKey`, then by a case-insensitive name
 * match. Targets with no matching category report zero spend.
 */
export function deriveBudgetStatuses(
  targets: BudgetTarget[],
  categories: SpendingCategory[],
): BudgetStatus[] {
  const byKey = new Map<string, SpendingCategory>()
  const byName = new Map<string, SpendingCategory>()
  for (const c of categories) {
    if (c.category_key) byKey.set(c.category_key, c)
    if (c.category_name) byName.set(c.category_name.toLowerCase(), c)
  }

  return targets.map((target) => {
    const match =
      (target.categoryKey && byKey.get(target.categoryKey)) ||
      byName.get(target.label.toLowerCase())
    const spent = match ? Math.abs(match.amount) : 0
    const remaining = target.budget - spent
    const ratio = target.budget > 0 ? spent / target.budget : 0

    return {
      label: target.label,
      icon: target.icon,
      budget: target.budget,
      spent,
      remaining,
      ratio,
      level: getBudgetLevel(ratio),
      fixed: Boolean(target.fixed),
    }
  })
}

/** Budget gauge data derived from configured targets + current-month spending. */
export function useBudgetStatus() {
  const { data, isLoading, isError, refetch, isFetching } = useSpending('this_month')

  const statuses: BudgetStatus[] = deriveBudgetStatuses(BUDGET_TARGETS, data?.categories ?? [])

  return { data: statuses, isLoading, isError, refetch, isFetching }
}
