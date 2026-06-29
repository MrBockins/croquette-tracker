// ---------------------------------------------------------------------------
// Claude-proxy response shapes
// These are the JSON structures Claude returns (fetched from Era Context over
// MCP). They are the contract between src/api/claudeProxy.ts and the hooks.
// ---------------------------------------------------------------------------

export interface SpendingCategory {
  label: string
  categoryKey: string
  /** Amount spent in the period, in the account currency. */
  spent: number
  currency: string
}

export interface SpendingResponse {
  categories: SpendingCategory[]
  period: { start: string; end: string }
}

export interface DebtAccountsResponse {
  mastercard: { balance: number; currency: string }
  loc: { balance: number; limit: number; currency: string }
  /** ISO timestamp of when these balances were fetched. */
  fetchedAt: string
}

export interface ProxyTransaction {
  id: string
  date: string
  merchant: string
  /** Amount; negative for outflows, positive for inflows. */
  amount: number
  currency: string
  category: string
  isFlagged: boolean
  /** Present on flagged transactions. */
  flagReason?: string
}

export interface TransactionsResponse {
  transactions: ProxyTransaction[]
}

export interface CashFlowPeriod {
  label: string
  income: number
  spending: number
  net: number
}

export interface CashFlowResponse {
  periods: CashFlowPeriod[]
  currency: string
}

// ---------------------------------------------------------------------------
// Derived / domain shapes used by hooks and components
// ---------------------------------------------------------------------------

export type BudgetStatusLevel = 'green' | 'yellow' | 'red'

export interface BudgetStatus {
  label: string
  icon: string
  budget: number
  spent: number
  remaining: number
  /** Fraction of budget used, 0..1+ (can exceed 1 when over budget). */
  ratio: number
  level: BudgetStatusLevel
  fixed: boolean
}

export interface DebtAccountSummary {
  key: 'mastercard' | 'loc'
  label: string
  icon: string
  interestRate: number
  limit?: number
  /** Current outstanding balance in CAD (positive number owed). */
  balance: number
  lastUpdatedAt?: string
}

export interface DebtProjection {
  /** Months until the balance reaches zero given the payment + rate. */
  months: number
  /** Projected payoff date. */
  payoffDate: Date
  /** Total interest paid over the life of the payoff. */
  totalInterest: number
  /** Interest accrued in a single month at the current balance. */
  monthlyInterest: number
}

export interface PayoffInput {
  balance: number
  /** Annual interest rate as a percentage, e.g. 19.99. */
  annualRate: number
  monthlyPayment: number
}
