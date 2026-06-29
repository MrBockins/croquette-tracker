export interface DebtAccountConfig {
  label: string
  /** Era Context account group key used to look up live balances. */
  accountGroupKey: string
  /** Annual interest rate as a percentage, e.g. 19.99. */
  interestRate: number
  /** Credit limit in CAD, where applicable. */
  limit?: number
  icon: string
}

export interface DebtConfig {
  mastercard: DebtAccountConfig
  loc: DebtAccountConfig
  /** Total monthly amount earmarked for debt repayment, in CAD. */
  monthlyPaymentTarget: number
  /** Repayment strategy. Avalanche = highest interest rate first. */
  strategy: 'avalanche' | 'snowball'
}

export type DebtKey = 'mastercard' | 'loc'

export const DEBT_CONFIG: DebtConfig = {
  mastercard: {
    label: 'World Elite Mastercard',
    accountGroupKey: 'uagr_x9sMIY0KAI',
    interestRate: 19.99,
    icon: '💳',
  },
  loc: {
    label: 'Line of Credit',
    accountGroupKey: 'uagr_K0tuKuPsC2u',
    interestRate: 5.2,
    limit: 30000,
    icon: '🏦',
  },
  monthlyPaymentTarget: 3100,
  strategy: 'avalanche',
}
