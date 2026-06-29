import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useLocation } from 'react-router-dom'
import { renderWithProviders } from '../../test/test-utils'
import { NavBar } from './NavBar'

function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}</div>
}

describe('NavBar', () => {
  it('renders all 4 nav items', () => {
    renderWithProviders(<NavBar />)
    expect(screen.getByTestId('nav-dashboard')).toBeInTheDocument()
    expect(screen.getByTestId('nav-debt')).toBeInTheDocument()
    expect(screen.getByTestId('nav-transactions')).toBeInTheDocument()
    expect(screen.getByTestId('nav-alerts')).toBeInTheDocument()
  })

  it('highlights the active route', () => {
    renderWithProviders(<NavBar />, { route: '/debt' })
    expect(screen.getByTestId('nav-debt')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByTestId('nav-dashboard')).not.toHaveAttribute('aria-current', 'page')
  })

  it('navigates correctly on tap', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <NavBar />
        <LocationDisplay />
      </>,
      { route: '/' },
    )
    expect(screen.getByTestId('location')).toHaveTextContent('/')
    await user.click(screen.getByTestId('nav-transactions'))
    expect(screen.getByTestId('location')).toHaveTextContent('/transactions')
  })
})
