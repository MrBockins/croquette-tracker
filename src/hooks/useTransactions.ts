import { useQuery } from '@tanstack/react-query'
import { fetchTransactions, hasTokens } from '../api/claudeProxy'

const FIVE_MINUTES = 1000 * 60 * 5

/** Recent transactions (default 20 most recent). */
export function useTransactions(limit = 20) {
  const query = useQuery({
    queryKey: ['transactions', 'recent', limit],
    queryFn: () => fetchTransactions(limit),
    staleTime: FIVE_MINUTES,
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
