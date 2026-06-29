import { useQuery } from '@tanstack/react-query'
import { fetchCashFlow, hasTokens } from '../api/claudeProxy'

const ONE_HOUR = 1000 * 60 * 60

/** Three-month cash flow summary for the Dashboard snapshot. */
export function useCashFlow() {
  const query = useQuery({
    queryKey: ['cashflow'],
    queryFn: () => fetchCashFlow(),
    staleTime: ONE_HOUR,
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
