// ---------------------------------------------------------------------------
// Era Context API shapes
// These mirror the JSON returned by the Era Context REST endpoints. They are
// intentionally permissive (optional fields) because the upstream API may omit
// fields depending on account state.
// ---------------------------------------------------------------------------

export interface FinancialAccount {
  account_key: string
  account_group_key?: string
  name: string
  /** Live balance in CAD. Negative for liabilities (debts). */
  balance: number
  currency: string
  type?: string
  institution?: string
  /** ISO timestamp of the last successful sync with the institution. */
  last_updated_at?: string
}

export interface ListAccountsResponse {
  accounts: FinancialAccount[]
}

export interface SpendingCategory {
  category_key: string
  category_name: string
  /** Total spent in the period, in CAD (positive number). */
  amount: number
  /** Number of transactions contributing to the amount. */
  transaction_count?: number
}

export interface AnalyzeSpendingResponse {
  period: string
  total_spent: number
  categories: SpendingCategory[]
}

export interface CashFlowPeriod {
  period: string
  income: number
  expenses: number
  net: number
}

export interface CashFlowResponse {
  periods: CashFlowPeriod[]
}

export interface Transaction {
  transaction_key: string
  date: string
  description: string
  merchant?: string
  /** Amount in CAD. Negative for outflows, positive for inflows. */
  amount: number
  category_key?: string
  category_name?: string
  account_key?: string
  /** True when Era Context flagged the transaction for review. */
  flagged?: boolean
  pending?: boolean
}

export interface ListTransactionsResponse {
  transactions: Transaction[]
}

export interface RecurringCharge {
  recurring_key: string
  merchant: string
  amount: number
  cadence?: string
  next_date?: string
  category_name?: string
}

export interface ListRecurringChargesResponse {
  recurring_charges: RecurringCharge[]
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
