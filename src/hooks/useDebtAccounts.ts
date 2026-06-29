import { useQuery } from '@tanstack/react-query'
import { getStoredToken, listAccounts } from '../api/eraContext'
import { DEBT_CONFIG, type DebtKey } from '../config/debts'
import type { DebtAccountSummary, FinancialAccount } from '../types'

const FORTY_EIGHT_HOURS = 1000 * 60 * 60 * 48

const KEY_BY_GROUP: Record<string, DebtKey> = {
  [DEBT_CONFIG.mastercard.accountGroupKey]: 'mastercard',
  [DEBT_CONFIG.loc.accountGroupKey]: 'loc',
}

/** Reduces raw accounts into per-debt summaries using the debt config. */
export function mapAccountsToDebts(accounts: FinancialAccount[]): Record<DebtKey, DebtAccountSummary> {
  const totals: Record<DebtKey, { balance: number; lastUpdatedAt?: string }> = {
    mastercard: { balance: 0 },
    loc: { balance: 0 },
  }

  for (const account of accounts) {
    const group = account.account_group_key
    if (!group) continue
    const debtKey = KEY_BY_GROUP[group]
    if (!debtKey) continue
    // Liabilities arrive as negative balances; owed is the absolute value.
    totals[debtKey].balance += Math.abs(account.balance)
    if (
      account.last_updated_at &&
      (!totals[debtKey].lastUpdatedAt || account.last_updated_at > totals[debtKey].lastUpdatedAt!)
    ) {
      totals[debtKey].lastUpdatedAt = account.last_updated_at
    }
  }

  const build = (key: DebtKey): DebtAccountSummary => {
    const cfg = DEBT_CONFIG[key]
    return {
      key,
      label: cfg.label,
      icon: cfg.icon,
      interestRate: cfg.interestRate,
      limit: cfg.limit,
      balance: totals[key].balance,
      lastUpdatedAt: totals[key].lastUpdatedAt,
    }
  }

  return { mastercard: build('mastercard'), loc: build('loc') }
}

export function useDebtAccounts() {
  const query = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const res = await listAccounts()
      return mapAccountsToDebts(res.accounts ?? [])
    },
    staleTime: FORTY_EIGHT_HOURS,
    gcTime: FORTY_EIGHT_HOURS,
    enabled: Boolean(getStoredToken()),
  })

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isFetching: query.isFetching,
  }
}
