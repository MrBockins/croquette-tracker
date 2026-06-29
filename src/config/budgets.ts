export interface BudgetTarget {
  label: string
  /** Era Context category key. Optional for budgets not mapped to a single API category. */
  categoryKey?: string
  /** Monthly budget target in CAD. */
  budget: number
  /** Emoji icon shown in the gauge. */
  icon: string
  /** Fixed expenses (rent, utilities) are not variable spend; treated as always "spent". */
  fixed?: boolean
}

export const BUDGET_TARGETS: BudgetTarget[] = [
  { label: 'Dining out', categoryKey: 'fcat_42pmXjDBL44', budget: 400, icon: '🍕' },
  { label: 'Groceries', categoryKey: 'fcat_H61qGXAUcGP', budget: 700, icon: '🛒' },
  { label: 'Entertainment', categoryKey: 'fcat_Hvum7hQ2YQ0', budget: 245, icon: '🎬' },
  { label: 'Transportation', categoryKey: 'fcat_93RjJDqe3N9', budget: 150, icon: '🚗' },
  { label: 'Shopping', budget: 200, icon: '🛍️' },
  { label: 'Healthcare', budget: 483, icon: '💊' },
  { label: 'Rent', budget: 2052, icon: '🏠', fixed: true },
  { label: 'Utilities', budget: 170, icon: '🔧', fixed: true },
  { label: 'Vehicle expenses', categoryKey: 'fcat_JnxEzhPWhpX', budget: 196, icon: '🏍️' },
]
