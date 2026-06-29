import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../../test/test-utils'
import { AlertBanner } from './AlertBanner'

describe('AlertBanner', () => {
  it('renders when there are flagged transactions', () => {
    renderWithProviders(<AlertBanner count={3} />)
    const banner = screen.getByTestId('alert-banner')
    expect(banner).toBeInTheDocument()
    expect(banner).toHaveTextContent('3 items need your attention')
  })

  it('uses singular wording for a single alert', () => {
    renderWithProviders(<AlertBanner count={1} />)
    expect(screen.getByTestId('alert-banner')).toHaveTextContent('1 item needs your attention')
  })

  it('does not render when there are no alerts', () => {
    renderWithProviders(<AlertBanner count={0} />)
    expect(screen.queryByTestId('alert-banner')).not.toBeInTheDocument()
  })

  it('invokes onClick when tapped', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<AlertBanner count={2} onClick={onClick} />)
    await user.click(screen.getByTestId('alert-banner'))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
