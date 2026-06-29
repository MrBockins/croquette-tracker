import type { BudgetStatusLevel } from '../types'

/** Thresholds (fraction of budget used) at which a gauge changes colour. */
export const BUDGET_THRESHOLDS = {
  yellow: 0.6, // >= 60% used
  red: 0.85, // >= 85% used
} as const

/** Gauge colours keyed by level. */
export const BUDGET_COLORS: Record<BudgetStatusLevel, string> = {
  green: '#2dd4bf',
  yellow: '#fbbf24',
  red: '#f87171',
}

/**
 * Maps a spend ratio (spent / budget) to a gauge level.
 * - green  < 60%
 * - yellow 60–85%
 * - red    > 85%
 */
export function getBudgetLevel(ratio: number): BudgetStatusLevel {
  if (ratio > BUDGET_THRESHOLDS.red) return 'red'
  if (ratio >= BUDGET_THRESHOLDS.yellow) return 'yellow'
  return 'green'
}
