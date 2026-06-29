import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/test-utils'
import { Dashboard } from './Dashboard'
import { useBudgetStatus } from '../../hooks/useBudgetStatus'
import { useSpending } from '../../hooks/useSpending'
import { useCashFlow } from '../../hooks/useCashFlow'
import { useFlaggedTransactions } from '../../hooks/useFlaggedTransactions'
import type { BudgetStatus } from '../../types'

vi.mock('../../hooks/useBudgetStatus')
vi.mock('../../hooks/useSpending')
vi.mock('../../hooks/useCashFlow')
vi.mock('../../hooks/useFlaggedTransactions')

const mockBudget = vi.mocked(useBudgetStatus)
const mockSpending = vi.mocked(useSpending)
const mockCashFlow = vi.mocked(useCashFlow)
const mockFlagged = vi.mocked(useFlaggedTransactions)

function makeStatuses(n: number): BudgetStatus[] {
  return Array.from({ length: n }, (_, i) => ({
    label: `Cat ${i}`,
    icon: '🍕',
    budget: 100,
    spent: 10,
    remaining: 90,
    ratio: 0.1,
    level: 'green' as const,
    fixed: false,
  }))
}

const refetch = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  mockCashFlow.mockReturnValue({ data: { periods: [] }, isLoading: false, isError: false, refetch, isFetching: false } as never)
  mockFlagged.mockReturnValue({ data: { transactions: [] }, isLoading: false, isError: false, refetch, isFetching: false } as never)
})

describe('Dashboard', () => {
  it('renders all budget gauges', () => {
    mockBudget.mockReturnValue({ data: makeStatuses(3), isLoading: false, isError: false, refetch, isFetching: false } as never)
    mockSpending.mockReturnValue({
      data: { period: 'this_month', total_spent: 30, categories: [{ category_key: 'k', category_name: 'c', amount: 30 }] },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as never)

    renderWithProviders(<Dashboard />)
    expect(screen.getAllByTestId('budget-gauge')).toHaveLength(3)
  })

  it('renders days remaining in the month', () => {
    mockBudget.mockReturnValue({ data: makeStatuses(1), isLoading: false, isError: false, refetch, isFetching: false } as never)
    mockSpending.mockReturnValue({ data: { categories: [{ category_key: 'k', category_name: 'c', amount: 1 }] }, isLoading: false, isError: false, refetch, isFetching: false } as never)
    renderWithProviders(<Dashboard />)
    expect(screen.getByTestId('days-remaining')).toHaveTextContent(/day/i)
  })

  it('renders loading skeletons while fetching', () => {
    mockBudget.mockReturnValue({ data: [], isLoading: true, isError: false, refetch, isFetching: true } as never)
    mockSpending.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch, isFetching: true } as never)
    renderWithProviders(<Dashboard />)
    expect(screen.getAllByTestId('budget-gauge-skeleton').length).toBeGreaterThan(0)
  })

  it('renders an empty state when there is no spending data', () => {
    mockBudget.mockReturnValue({ data: makeStatuses(3), isLoading: false, isError: false, refetch, isFetching: false } as never)
    mockSpending.mockReturnValue({ data: { categories: [] }, isLoading: false, isError: false, refetch, isFetching: false } as never)
    renderWithProviders(<Dashboard />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })
})
