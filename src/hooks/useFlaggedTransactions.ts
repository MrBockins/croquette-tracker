import { useQuery } from '@tanstack/react-query'
import { fetchFlaggedTransactions, hasTokens } from '../api/claudeProxy'

const FIVE_MINUTES = 1000 * 60 * 5

/** Flagged / needs-review transactions surfaced on the Alerts page. */
export function useFlaggedTransactions() {
  const query = useQuery({
    queryKey: ['transactions', 'flagged'],
    queryFn: () => fetchFlaggedTransactions(),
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
