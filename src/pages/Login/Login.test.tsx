import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MantineProvider } from '@mantine/core'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Login } from './Login'
import * as api from '../../api/claudeProxy'

vi.mock('../../api/claudeProxy', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/claudeProxy')>()
  return { ...actual, validateTokensDetailed: vi.fn() }
})

const validateTokensDetailed = vi.mocked(api.validateTokensDetailed)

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

async function fillBoth(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Anthropic API Key'), 'sk-ant-good')
  await user.type(screen.getByLabelText('Era Context Token'), 'fmk-good')
}

describe('Login', () => {
  beforeEach(() => {
    validateTokensDetailed.mockReset()
    localStorage.clear()
  })

  it('renders two input fields (Anthropic key + Era token)', () => {
    renderLogin()
    expect(screen.getByLabelText('Anthropic API Key')).toBeInTheDocument()
    expect(screen.getByLabelText('Era Context Token')).toBeInTheDocument()
  })

  it('both inputs are masked by default', () => {
    renderLogin()
    expect(screen.getByLabelText('Anthropic API Key')).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText('Era Context Token')).toHaveAttribute('type', 'password')
  })

  it('show/hide toggle reveals the input value', async () => {
    const user = userEvent.setup()
    renderLogin()
    expect(screen.getByLabelText('Anthropic API Key')).toHaveAttribute('type', 'password')
    await user.click(screen.getAllByLabelText('Toggle visibility')[0])
    expect(screen.getByLabelText('Anthropic API Key')).toHaveAttribute('type', 'text')
  })

  it('shows an error when either field is empty', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByTestId('login-submit'))
    expect(validateTokensDetailed).not.toHaveBeenCalled()
    expect(await screen.findByText(/anthropic api key is required/i)).toBeInTheDocument()
    expect(screen.getByText(/era context token is required/i)).toBeInTheDocument()
  })

  it('shows a loading state during validation', async () => {
    let resolve!: (v: { ok: boolean }) => void
    validateTokensDetailed.mockReturnValue(
      new Promise((r) => {
        resolve = r
      }) as Promise<{ ok: boolean }>,
    )
    const user = userEvent.setup()
    renderLogin()
    await fillBoth(user)
    await user.click(screen.getByTestId('login-submit'))
    // Mantine sets data-loading on the button while loading.
    await waitFor(() => expect(screen.getByTestId('login-submit')).toHaveAttribute('data-loading', 'true'))
    resolve({ ok: true })
  })

  it('redirects to the dashboard on successful validation', async () => {
    validateTokensDetailed.mockResolvedValue({ ok: true })
    const user = userEvent.setup()
    renderLogin()
    await fillBoth(user)
    await user.click(screen.getByTestId('login-submit'))
    await waitFor(() => expect(screen.getByText('Dashboard Page')).toBeInTheDocument())
    expect(localStorage.getItem('anthropic_key')).toBe('sk-ant-good')
    expect(localStorage.getItem('era_token')).toBe('fmk-good')
  })

  it('shows an error message on failed validation', async () => {
    validateTokensDetailed.mockResolvedValue({ ok: false, error: 'Invalid Anthropic key' })
    const user = userEvent.setup()
    renderLogin()
    await fillBoth(user)
    await user.click(screen.getByTestId('login-submit'))
    expect(await screen.findByText(/invalid anthropic key/i)).toBeInTheDocument()
  })
})
