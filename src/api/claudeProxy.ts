import type {
  CashFlowResponse,
  DebtAccountsResponse,
  SpendingResponse,
  TransactionsResponse,
} from '../types'

// ---------------------------------------------------------------------------
// Claude-as-proxy data layer
//
// Era Context has no public REST API — it is reachable only over MCP. Instead of
// a backend, the PWA calls Anthropic's Messages API directly from the browser
// with Era Context attached as an MCP server. Claude fetches the data over MCP
// and returns structured JSON, which we parse here.
//
//   PWA → api.anthropic.com (MCP config) → Era Context → Claude → JSON → PWA
//
// Two secrets, both stored only in localStorage, never in code:
//   - anthropic_key : Anthropic API key (sk-ant-...)
//   - era_token     : Era Context MCP token (fmk-...)
// ---------------------------------------------------------------------------

export const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
export const ANTHROPIC_VERSION = '2023-06-01'
export const MODEL = 'claude-sonnet-4-6'
export const ERA_MCP_URL = 'https://context.era.app'

export const TOKEN_STORAGE_KEY = 'era_token'
export const ANTHROPIC_KEY_STORAGE_KEY = 'anthropic_key'

// The MCP connector beta. The current connector (`mcp-client-2025-11-20`) requires
// BOTH an `mcp_servers` entry and a paired `mcp_toolset` tool — sending only
// `mcp_servers` is rejected as a validation error.
const MCP_BETA = 'mcp-client-2025-11-20'
const ERA_MCP_SERVER_NAME = 'era-context'

const SYSTEM_PROMPT =
  'You are a financial data API. Always respond with raw valid JSON only. ' +
  'No markdown, no backticks, no explanation, no preamble. ' +
  'If a tool call fails return: { error: string }'

/** Thrown when a required token is missing from localStorage. */
export class AuthError extends Error {
  constructor(message = 'Missing Anthropic key or Era Context token') {
    super(message)
    this.name = 'AuthError'
  }
}

// --- Token storage -----------------------------------------------------------

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function getStoredAnthropicKey(): string | null {
  return read(ANTHROPIC_KEY_STORAGE_KEY)
}

export function getStoredEraToken(): string | null {
  return read(TOKEN_STORAGE_KEY)
}

/** True only when both tokens are present — hooks gate fetches on this. */
export function hasTokens(): boolean {
  return Boolean(getStoredAnthropicKey() && getStoredEraToken())
}

function redirectToLogin(): void {
  if (typeof window === 'undefined') return
  const base = import.meta.env.BASE_URL || '/'
  const target = `${base.replace(/\/$/, '')}/login`
  if (!window.location.pathname.endsWith('/login')) {
    window.location.assign(target)
  }
}

function clearTokens(): void {
  try {
    localStorage.removeItem(ANTHROPIC_KEY_STORAGE_KEY)
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

// --- Request plumbing --------------------------------------------------------

interface Keys {
  anthropicKey: string
  eraToken: string
}

function buildBody(prompt: string, eraToken: string) {
  return {
    model: MODEL,
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    // Era Context attached as an MCP server; Claude connects to it server-side.
    mcp_servers: [
      {
        type: 'url',
        url: ERA_MCP_URL,
        name: ERA_MCP_SERVER_NAME,
        authorization_token: eraToken,
      },
    ],
    // Required companion to `mcp_servers` for the mcp-client-2025-11-20 connector.
    tools: [{ type: 'mcp_toolset', mcp_server_name: ERA_MCP_SERVER_NAME }],
    messages: [{ role: 'user', content: prompt }],
  }
}

function buildHeaders(anthropicKey: string): HeadersInit {
  return {
    'content-type': 'application/json',
    'x-api-key': anthropicKey,
    'anthropic-version': ANTHROPIC_VERSION,
    'anthropic-beta': MCP_BETA,
    // Required for direct browser → api.anthropic.com calls (CORS). The key
    // lives only in this user's browser; it is never sent anywhere else.
    'anthropic-dangerous-direct-browser-access': 'true',
  }
}

interface AnthropicContentBlock {
  type: string
  text?: string
}

interface AnthropicMessage {
  content?: AnthropicContentBlock[]
}

/** Performs the POST, retrying once on a network-level failure. */
async function postOnce(prompt: string, keys: Keys): Promise<Response> {
  return fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: buildHeaders(keys.anthropicKey),
    body: JSON.stringify(buildBody(prompt, keys.eraToken)),
  })
}

async function postWithRetry(prompt: string, keys: Keys): Promise<Response> {
  try {
    return await postOnce(prompt, keys)
  } catch {
    // Network failure (TypeError from fetch) — retry exactly once.
    return postOnce(prompt, keys)
  }
}

/** Extracts the JSON object Claude returned in its final text content block. */
function parseJsonFromMessage<T>(message: AnthropicMessage): T {
  const blocks = message.content ?? []
  const textBlock = [...blocks].reverse().find((b) => b.type === 'text' && typeof b.text === 'string')
  if (!textBlock?.text) {
    throw new Error('No text content returned from Claude')
  }
  // Be defensive about stray markdown fences even though the prompt forbids them.
  const cleaned = textBlock.text.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('Claude did not return valid JSON')
  }
  if (parsed && typeof parsed === 'object' && 'error' in parsed) {
    throw new Error(String((parsed as { error: unknown }).error))
  }
  return parsed as T
}

/**
 * Core call: resolves keys (from override or localStorage), POSTs, and parses.
 * When keys come from localStorage and one is missing, redirects to /login and
 * throws AuthError. When keys are passed explicitly (validation), it does not
 * redirect — it just throws.
 */
async function callClaude<T>(prompt: string, override?: Keys): Promise<T> {
  let keys: Keys
  if (override) {
    keys = override
  } else {
    const anthropicKey = getStoredAnthropicKey()
    const eraToken = getStoredEraToken()
    if (!anthropicKey || !eraToken) {
      redirectToLogin()
      throw new AuthError()
    }
    keys = { anthropicKey, eraToken }
  }

  const res = await postWithRetry(prompt, keys)

  if (!res.ok) {
    if (!override && (res.status === 401 || res.status === 403)) {
      clearTokens()
      redirectToLogin()
    }
    throw new Error(`Anthropic API error: ${res.status}`)
  }

  const message = (await res.json()) as AnthropicMessage
  return parseJsonFromMessage<T>(message)
}

// --- Prompts -----------------------------------------------------------------

const SPENDING_PROMPT =
  'Using Era Context, fetch spending grouped by category for the current month. ' +
  'Return JSON: { categories: [{ label: string, categoryKey: string, spent: number, currency: string }], period: { start: string, end: string } }'

const DEBT_PROMPT =
  'Using Era Context, fetch current balances for account group keys ' +
  'uagr_x9sMIY0KAI (Mastercard) and uagr_K0tuKuPsC2u (Line of Credit). ' +
  'Return JSON: { mastercard: { balance: number, currency: string }, loc: { balance: number, limit: number, currency: string }, fetchedAt: string }'

const FLAGGED_PROMPT =
  'Using Era Context, search for all transactions currently flagged for review. ' +
  'Return JSON: { transactions: [{ id: string, date: string, merchant: string, amount: number, currency: string, category: string, flagReason: string }] }'

const CASH_FLOW_PROMPT =
  'Using Era Context, fetch monthly cash flow for the last 3 months. ' +
  'Return JSON: { periods: [{ label: string, income: number, spending: number, net: number }], currency: string }'

function transactionsPrompt(limit: number): string {
  return (
    `Using Era Context, fetch the ${limit} most recent transactions. ` +
    'Return JSON: { transactions: [{ id: string, date: string, merchant: string, amount: number, currency: string, category: string, isFlagged: boolean }] }'
  )
}

// --- Public typed endpoints --------------------------------------------------

/** Spending by category for the current month. */
export function fetchSpending(): Promise<SpendingResponse> {
  return callClaude<SpendingResponse>(SPENDING_PROMPT)
}

/** Live Mastercard + Line of Credit balances. */
export function fetchDebtAccounts(): Promise<DebtAccountsResponse> {
  return callClaude<DebtAccountsResponse>(DEBT_PROMPT)
}

/** The most recent transactions (default 20). */
export function fetchTransactions(limit = 20): Promise<TransactionsResponse> {
  return callClaude<TransactionsResponse>(transactionsPrompt(limit))
}

/** Transactions currently flagged for review. */
export function fetchFlaggedTransactions(): Promise<TransactionsResponse> {
  return callClaude<TransactionsResponse>(FLAGGED_PROMPT)
}

/** Monthly cash flow for the last 3 months. */
export function fetchCashFlow(): Promise<CashFlowResponse> {
  return callClaude<CashFlowResponse>(CASH_FLOW_PROMPT)
}

export interface ValidationResult {
  ok: boolean
  /** Friendly reason on failure, suitable for display. */
  error?: string
}

/**
 * Validates a candidate pair of tokens with a lightweight test call, using the
 * provided keys rather than localStorage. Distinguishes an invalid Anthropic
 * key from an Era Context connection failure for friendlier login errors.
 */
export async function validateTokensDetailed(
  anthropicKey: string,
  eraToken: string,
): Promise<ValidationResult> {
  let res: Response
  try {
    res = await postWithRetry(DEBT_PROMPT, { anthropicKey, eraToken })
  } catch {
    return { ok: false, error: 'Could not reach the Anthropic API. Check your connection.' }
  }

  if (res.status === 401 || res.status === 403) {
    return { ok: false, error: 'Invalid Anthropic key' }
  }
  if (!res.ok) {
    return { ok: false, error: `Anthropic API error (${res.status})` }
  }

  try {
    const message = (await res.json()) as AnthropicMessage
    parseJsonFromMessage<DebtAccountsResponse>(message)
    return { ok: true }
  } catch {
    return { ok: false, error: 'Era Context connection failed' }
  }
}

/**
 * Boolean validation entry point. Returns true when both tokens are accepted,
 * false on any auth or connection failure.
 */
export async function validateTokens(anthropicKey: string, eraToken: string): Promise<boolean> {
  const result = await validateTokensDetailed(anthropicKey, eraToken)
  return result.ok
}
