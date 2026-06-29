import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ANTHROPIC_KEY_STORAGE_KEY,
  AuthError,
  TOKEN_STORAGE_KEY,
  fetchDebtAccounts,
  fetchSpending,
  validateTokens,
} from './claudeProxy'

/** Builds a successful Anthropic Messages response carrying JSON in a text block. */
function anthropicOk(payload: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      content: [
        { type: 'mcp_tool_use', name: 'era' },
        { type: 'text', text: JSON.stringify(payload) },
      ],
    }),
  }
}

function httpError(status: number) {
  return { ok: false, status, json: async () => ({ error: { message: 'nope' } }) }
}

const DEBT_PAYLOAD = {
  mastercard: { balance: 5000, currency: 'CAD' },
  loc: { balance: 18000, limit: 30000, currency: 'CAD' },
  fetchedAt: '2026-06-29T00:00:00Z',
}

const SPENDING_PAYLOAD = {
  categories: [{ label: 'Groceries', categoryKey: 'fcat_x', spent: 250, currency: 'CAD' }],
  period: { start: '2026-06-01', end: '2026-06-30' },
}

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  // Stub navigation so redirectToLogin() doesn't hit jsdom's unimplemented assign.
  Object.defineProperty(window, 'location', {
    value: { pathname: '/', assign: vi.fn() },
    writable: true,
    configurable: true,
  })
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function setTokens() {
  localStorage.setItem(ANTHROPIC_KEY_STORAGE_KEY, 'sk-ant-test')
  localStorage.setItem(TOKEN_STORAGE_KEY, 'fmk-test')
}

describe('validateTokens', () => {
  it('returns true on a successful API response', async () => {
    fetchMock.mockResolvedValue(anthropicOk(DEBT_PAYLOAD))
    await expect(validateTokens('sk-ant-x', 'fmk-y')).resolves.toBe(true)
  })

  it('returns false on a 401', async () => {
    fetchMock.mockResolvedValue(httpError(401))
    await expect(validateTokens('bad', 'fmk-y')).resolves.toBe(false)
  })

  it('uses the provided keys, not localStorage', async () => {
    fetchMock.mockResolvedValue(anthropicOk(DEBT_PAYLOAD))
    await validateTokens('sk-ant-explicit', 'fmk-explicit')
    const [, init] = fetchMock.mock.calls[0]
    const headers = init.headers as Record<string, string>
    expect(headers['x-api-key']).toBe('sk-ant-explicit')
    expect(init.body).toContain('fmk-explicit')
  })
})

describe('fetchSpending', () => {
  it('parses the JSON response correctly', async () => {
    setTokens()
    fetchMock.mockResolvedValue(anthropicOk(SPENDING_PAYLOAD))
    const res = await fetchSpending()
    expect(res.categories[0].label).toBe('Groceries')
    expect(res.categories[0].spent).toBe(250)
    expect(res.period.start).toBe('2026-06-01')
  })

  it('throws AuthError when tokens are missing from localStorage', async () => {
    await expect(fetchSpending()).rejects.toBeInstanceOf(AuthError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('fetchDebtAccounts', () => {
  it('parses the JSON response correctly', async () => {
    setTokens()
    fetchMock.mockResolvedValue(anthropicOk(DEBT_PAYLOAD))
    const res = await fetchDebtAccounts()
    expect(res.mastercard.balance).toBe(5000)
    expect(res.loc.limit).toBe(30000)
  })

  it('sends the MCP server config and beta header', async () => {
    setTokens()
    fetchMock.mockResolvedValue(anthropicOk(DEBT_PAYLOAD))
    await fetchDebtAccounts()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain('api.anthropic.com')
    const headers = init.headers as Record<string, string>
    expect(headers['anthropic-beta']).toContain('mcp-client')
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true')
    expect(init.body).toContain('era-context')
    expect(init.body).toContain('claude-sonnet-4-6')
  })
})

describe('retry behavior', () => {
  it('retries once on a network failure', async () => {
    setTokens()
    fetchMock
      .mockRejectedValueOnce(new TypeError('network down'))
      .mockResolvedValueOnce(anthropicOk(DEBT_PAYLOAD))
    const res = await fetchDebtAccounts()
    expect(res.mastercard.balance).toBe(5000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('gives up after a second consecutive network failure', async () => {
    setTokens()
    fetchMock.mockRejectedValue(new TypeError('network down'))
    await expect(fetchDebtAccounts()).rejects.toBeInstanceOf(TypeError)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
