import { useQuery } from '@tanstack/react-query'
import { fetchDebtAccounts, hasTokens } from '../api/claudeProxy'
import { DEBT_CONFIG, type DebtKey } from '../config/debts'
import type { DebtAccountSummary, DebtAccountsResponse } from '../types'

const FORTY_EIGHT_HOURS = 1000 * 60 * 60 * 48

/** Merges the live balances from the proxy with the static debt config. */
export function mapDebtResponse(
  res: DebtAccountsResponse,
): Record<DebtKey, DebtAccountSummary> {
  const build = (key: DebtKey, balance: number, limit?: number): DebtAccountSummary => {
    const cfg = DEBT_CONFIG[key]
    return {
      key,
      label: cfg.label,
      icon: cfg.icon,
      interestRate: cfg.interestRate,
      limit: limit ?? cfg.limit,
      // Balances arrive as the amount owed; guard against a signed value.
      balance: Math.abs(balance),
      lastUpdatedAt: res.fetchedAt,
    }
  }

  return {
    mastercard: build('mastercard', res.mastercard?.balance ?? 0),
    loc: build('loc', res.loc?.balance ?? 0, res.loc?.limit),
  }
}

export function useDebtAccounts() {
  const query = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => mapDebtResponse(await fetchDebtAccounts()),
    staleTime: FORTY_EIGHT_HOURS,
    gcTime: FORTY_EIGHT_HOURS,
    enabled: hasTokens(),
  })

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isFetching: query.isFetching,
  }
}
