import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../../test/test-utils'
import { DebtTracker } from './DebtTracker'
import { useDebtAccounts } from '../../hooks/useDebtAccounts'
import type { DebtAccountSummary } from '../../types'

vi.mock('../../hooks/useDebtAccounts')
const mockUseDebtAccounts = vi.mocked(useDebtAccounts)

const refetch = vi.fn()

const mastercard: DebtAccountSummary = {
  key: 'mastercard',
  label: 'World Elite Mastercard',
  icon: '💳',
  interestRate: 19.99,
  balance: 5000,
  lastUpdatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
}
const loc: DebtAccountSummary = {
  key: 'loc',
  label: 'Line of Credit',
  icon: '🏦',
  interestRate: 5.2,
  limit: 30000,
  balance: 18000,
  lastUpdatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  mockUseDebtAccounts.mockReturnValue({
    data: { mastercard, loc },
    isLoading: false,
    isError: false,
    refetch,
    isFetching: false,
  } as never)
})

describe('DebtTracker', () => {
  it('renders both debt cards', () => {
    renderWithProviders(<DebtTracker />)
    expect(screen.getAllByTestId('debt-card')).toHaveLength(2)
    expect(screen.getByText('World Elite Mastercard')).toBeInTheDocument()
    expect(screen.getByText('Line of Credit')).toBeInTheDocument()
  })

  it('shows a projected payoff date', () => {
    renderWithProviders(<DebtTracker />)
    // Payment target covers interest, so a real month/year is projected.
    expect(screen.getByTestId('payoff-date')).toHaveTextContent(/\d{4}/)
  })

  it('shows a last updated timestamp', () => {
    renderWithProviders(<DebtTracker />)
    expect(screen.getByTestId('debt-summary')).toHaveTextContent(/last updated/i)
  })

  it('refresh button triggers refetch', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DebtTracker />)
    await user.click(screen.getByTestId('debt-refresh'))
    expect(refetch).toHaveBeenCalled()
  })

  it('renders loading skeletons while loading', () => {
    mockUseDebtAccounts.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch,
      isFetching: true,
    } as never)
    renderWithProviders(<DebtTracker />)
    expect(screen.getAllByTestId('debt-card-skeleton')).toHaveLength(2)
  })
})
