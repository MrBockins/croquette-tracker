import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/test-utils'
import { DebtCard } from './DebtCard'
import type { DebtAccountSummary } from '../../types'

const summary: DebtAccountSummary = {
  key: 'mastercard',
  label: 'World Elite Mastercard',
  icon: '💳',
  interestRate: 19.99,
  balance: 5000,
  lastUpdatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
}

describe('DebtCard', () => {
  it('renders the debt label and balance correctly', () => {
    renderWithProviders(<DebtCard summary={summary} originalBalance={10000} />)
    expect(screen.getByText('World Elite Mastercard')).toBeInTheDocument()
    expect(screen.getByTestId('debt-balance')).toHaveTextContent('$5,000.00')
  })

  it('renders the progress bar with the correct percentage', () => {
    renderWithProviders(<DebtCard summary={summary} originalBalance={10000} />)
    // Paid 5000 of an original 10000 → 50%.
    expect(screen.getByTestId('debt-progress')).toHaveAttribute('data-percent', '50')
  })

  it('renders the last updated timestamp', () => {
    renderWithProviders(<DebtCard summary={summary} originalBalance={10000} />)
    expect(screen.getByTestId('debt-last-updated')).toHaveTextContent('3 hours ago')
  })

  it('renders the monthly interest cost', () => {
    renderWithProviders(<DebtCard summary={summary} originalBalance={10000} />)
    // 5000 * 19.99% / 12 ≈ 83.29
    expect(screen.getByTestId('debt-monthly-interest')).toHaveTextContent('$83.29')
  })

  it('renders a loading skeleton when isLoading is true', () => {
    renderWithProviders(<DebtCard summary={summary} isLoading />)
    expect(screen.getByTestId('debt-card-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('debt-card')).not.toBeInTheDocument()
  })
})
