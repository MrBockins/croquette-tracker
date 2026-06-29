import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import type {
  AnalyzeSpendingResponse,
  CashFlowResponse,
  ListAccountsResponse,
  ListRecurringChargesResponse,
  ListTransactionsResponse,
  Transaction,
} from '../types'

export const ERA_BASE_URL = 'https://context.era.app'
export const TOKEN_STORAGE_KEY = 'era_token'

/** Thrown when an Era Context request is attempted without a stored token. */
export class AuthError extends Error {
  constructor(message = 'Missing Era Context token') {
    super(message)
    this.name = 'AuthError'
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Full-page redirect to the login route, respecting the Vite base path. */
function redirectToLogin(): void {
  if (typeof window === 'undefined') return
  const base = import.meta.env.BASE_URL || '/'
  const target = `${base.replace(/\/$/, '')}/login`
  if (!window.location.pathname.endsWith('/login')) {
    window.location.assign(target)
  }
}

export const eraClient: AxiosInstance = axios.create({
  baseURL: ERA_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Inject the bearer token from localStorage on every request. If no token is
// present we abort the request, redirect to login, and surface an AuthError.
eraClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (!token) {
    redirectToLogin()
    return Promise.reject(new AuthError())
  }
  config.headers = config.headers ?? {}
  config.headers.Authorization = `Bearer ${token}`
  return config
})

// A 401/403 means the token is no longer valid: clear it and bounce to login.
eraClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401 || status === 403) {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
      } catch {
        /* ignore */
      }
      redirectToLogin()
    }
    return Promise.reject(error)
  },
)

/**
 * Endpoint paths. Era Context exposes the same capabilities to professional
 * REST clients as it does over MCP; these paths mirror the MCP tool names so
 * the mapping stays obvious and is easy to adjust in one place.
 */
const ENDPOINTS = {
  listAccounts: '/v1/accounts/list_financial_accounts',
  analyzeSpending: '/v1/insights/analyze_spending',
  getCashFlow: '/v1/insights/get_cash_flow',
  listTransactions: '/v1/transactions/list_transactions',
  searchTransactions: '/v1/transactions/search_transactions',
  listRecurringCharges: '/v1/transactions/list_recurring_charges',
} as const

async function post<T>(url: string, body: unknown = {}, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await eraClient.post<T>(url, body, config)
  return data
}

// --- Typed endpoint wrappers --------------------------------------------------

export function listAccounts(): Promise<ListAccountsResponse> {
  return post<ListAccountsResponse>(ENDPOINTS.listAccounts)
}

/** Spending grouped by category for a named period, e.g. "this_month". */
export function analyzeSpending(period: string): Promise<AnalyzeSpendingResponse> {
  return post<AnalyzeSpendingResponse>(ENDPOINTS.analyzeSpending, {
    period,
    group_by: 'category',
  })
}

/** Monthly cash flow for the most recent `numPeriods` months. */
export function getCashFlow(numPeriods: number): Promise<CashFlowResponse> {
  return post<CashFlowResponse>(ENDPOINTS.getCashFlow, {
    num_periods: numPeriods,
    granularity: 'month',
  })
}

export interface ListTransactionsParams {
  limit?: number
  category_key?: string
  account_key?: string
  start_date?: string
  end_date?: string
  [key: string]: unknown
}

export function listTransactions(
  params: ListTransactionsParams = {},
): Promise<ListTransactionsResponse> {
  return post<ListTransactionsResponse>(ENDPOINTS.listTransactions, params)
}

export interface SearchTransactionsParams {
  query?: string
  flagged?: boolean
  needs_review?: boolean
  limit?: number
  [key: string]: unknown
}

export function searchTransactions(
  params: SearchTransactionsParams = {},
): Promise<ListTransactionsResponse> {
  return post<ListTransactionsResponse>(ENDPOINTS.searchTransactions, params)
}

export function listRecurringCharges(): Promise<ListRecurringChargesResponse> {
  return post<ListRecurringChargesResponse>(ENDPOINTS.listRecurringCharges)
}

/**
 * Validates a candidate token by issuing a lightweight authenticated request.
 * Used by the login screen before persisting the token. Resolves true when the
 * token is accepted, false otherwise.
 */
export async function validateToken(token: string): Promise<boolean> {
  try {
    await axios.post<ListAccountsResponse>(
      `${ERA_BASE_URL}${ENDPOINTS.listAccounts}`,
      {},
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } },
    )
    return true
  } catch {
    return false
  }
}

export type { Transaction }
