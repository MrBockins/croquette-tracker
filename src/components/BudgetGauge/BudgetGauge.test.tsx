import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../test/test-utils'
import { BudgetGauge } from './BudgetGauge'

describe('BudgetGauge', () => {
  it('renders green when under 60% of budget', () => {
    renderWithProviders(<BudgetGauge label="Groceries" icon="🛒" spent={50} budget={100} />)
    expect(screen.getByTestId('budget-gauge')).toHaveAttribute('data-level', 'green')
  })

  it('renders yellow when between 60-85%', () => {
    renderWithProviders(<BudgetGauge label="Groceries" icon="🛒" spent={70} budget={100} />)
    expect(screen.getByTestId('budget-gauge')).toHaveAttribute('data-level', 'yellow')
  })

  it('renders red when over 85%', () => {
    renderWithProviders(<BudgetGauge label="Groceries" icon="🛒" spent={90} budget={100} />)
    expect(screen.getByTestId('budget-gauge')).toHaveAttribute('data-level', 'red')
  })

  it('renders correct spent / remaining amounts', () => {
    renderWithProviders(<BudgetGauge label="Dining out" icon="🍕" spent={40} budget={100} />)
    expect(screen.getByTestId('budget-spent')).toHaveTextContent('$40.00 of $100.00')
    expect(screen.getByTestId('budget-remaining')).toHaveTextContent('$60.00 left')
  })

  it('shows the over-budget amount when spent exceeds budget', () => {
    renderWithProviders(<BudgetGauge label="Dining out" icon="🍕" spent={120} budget={100} />)
    expect(screen.getByTestId('budget-remaining')).toHaveTextContent('$20.00 over')
  })

  it('renders a loading skeleton when isLoading is true', () => {
    renderWithProviders(<BudgetGauge label="Groceries" icon="🛒" spent={0} budget={100} isLoading />)
    expect(screen.getByTestId('budget-gauge-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('budget-gauge')).not.toBeInTheDocument()
  })
})
