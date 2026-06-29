import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/test-utils'
import { Transactions } from './Transactions'
import { useTransactions } from '../../hooks/useTransactions'

vi.mock('../../hooks/useTransactions')
const mockUseTransactions = vi.mocked(useTransactions)
const refetch = vi.fn()

beforeEach(() => vi.clearAllMocks())

describe('Transactions', () => {
  it('renders a list of transactions', () => {
    mockUseTransactions.mockReturnValue({
      data: {
        transactions: [
          { id: 't1', date: '2026-06-20', merchant: 'Cafe', amount: -4.5, currency: 'CAD', category: 'Dining', isFlagged: false },
          { id: 't2', date: '2026-06-19', merchant: 'Payroll', amount: 2000, currency: 'CAD', category: 'Income', isFlagged: false },
        ],
      },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as never)
    renderWithProviders(<Transactions />)
    expect(screen.getAllByTestId('transaction-row')).toHaveLength(2)
    expect(screen.getByText('Cafe')).toBeInTheDocument()
  })

  it('renders an empty state when there are no transactions', () => {
    mockUseTransactions.mockReturnValue({
      data: { transactions: [] },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as never)
    renderWithProviders(<Transactions />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('renders skeletons while loading', () => {
    mockUseTransactions.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch,
      isFetching: true,
    } as never)
    renderWithProviders(<Transactions />)
    expect(screen.queryByTestId('transaction-list')).not.toBeInTheDocument()
  })
})
