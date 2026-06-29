import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/test-utils'
import { Alerts } from './Alerts'
import { useFlaggedTransactions } from '../../hooks/useFlaggedTransactions'
import { useBudgetStatus } from '../../hooks/useBudgetStatus'
import type { BudgetStatus } from '../../types'

vi.mock('../../hooks/useFlaggedTransactions')
vi.mock('../../hooks/useBudgetStatus')
const mockFlagged = vi.mocked(useFlaggedTransactions)
const mockBudget = vi.mocked(useBudgetStatus)
const refetch = vi.fn()

const overBudget: BudgetStatus = {
  label: 'Dining out',
  icon: '🍕',
  budget: 400,
  spent: 500,
  remaining: -100,
  ratio: 1.25,
  level: 'red',
  fixed: false,
}

beforeEach(() => vi.clearAllMocks())

describe('Alerts', () => {
  it('renders an all-clear empty state when there are no alerts', () => {
    mockFlagged.mockReturnValue({ data: { transactions: [] }, isLoading: false, isError: false, refetch, isFetching: false } as never)
    mockBudget.mockReturnValue({ data: [], isLoading: false, isError: false, refetch, isFetching: false } as never)
    renderWithProviders(<Alerts />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('renders flagged transactions and over-budget alerts', () => {
    mockFlagged.mockReturnValue({
      data: {
        transactions: [
          { id: 't1', date: '2026-06-20', merchant: 'Suspicious Co', amount: -99, currency: 'CAD', category: 'Shopping', isFlagged: true, flagReason: 'Unusual amount' },
        ],
      },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as never)
    mockBudget.mockReturnValue({ data: [overBudget], isLoading: false, isError: false, refetch, isFetching: false } as never)
    renderWithProviders(<Alerts />)
    expect(screen.getByTestId('alerts-list')).toBeInTheDocument()
    expect(screen.getByTestId('alert-over-budget')).toBeInTheDocument()
    expect(screen.getByTestId('alert-flagged')).toBeInTheDocument()
  })

  it('renders skeletons while loading', () => {
    mockFlagged.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch, isFetching: true } as never)
    mockBudget.mockReturnValue({ data: [], isLoading: true, isError: false, refetch, isFetching: true } as never)
    renderWithProviders(<Alerts />)
    expect(screen.queryByTestId('alerts-list')).not.toBeInTheDocument()
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument()
  })
})
