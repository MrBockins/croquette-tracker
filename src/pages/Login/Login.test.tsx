import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MantineProvider } from '@mantine/core'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Login } from './Login'
import * as api from '../../api/eraContext'

vi.mock('../../api/eraContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/eraContext')>()
  return { ...actual, validateToken: vi.fn() }
})

const validateToken = vi.mocked(api.validateToken)

function renderLogin() {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Dashboard Page</div>} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  )
}

describe('Login', () => {
  beforeEach(() => {
    validateToken.mockReset()
    localStorage.clear()
  })

  it('renders a token input field', () => {
    renderLogin()
    expect(screen.getByLabelText(/era context token/i)).toBeInTheDocument()
  })

  it('does not submit with an empty token', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByTestId('login-submit'))
    expect(validateToken).not.toHaveBeenCalled()
    expect(await screen.findByText(/please enter your era context token/i)).toBeInTheDocument()
  })

  it('shows an error on an invalid token', async () => {
    validateToken.mockResolvedValue(false)
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByLabelText(/era context token/i), 'bad-token')
    await user.click(screen.getByTestId('login-submit'))
    expect(await screen.findByText(/that token was rejected/i)).toBeInTheDocument()
  })

  it('redirects to the dashboard on a valid token', async () => {
    validateToken.mockResolvedValue(true)
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByLabelText(/era context token/i), 'good-token')
    await user.click(screen.getByTestId('login-submit'))
    await waitFor(() => expect(screen.getByText('Dashboard Page')).toBeInTheDocument())
    expect(localStorage.getItem('era_token')).toBe('good-token')
  })
})
