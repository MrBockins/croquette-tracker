import { useQuery } from '@tanstack/react-query'
import { getStoredToken, searchTransactions } from '../api/eraContext'

const FIVE_MINUTES = 1000 * 60 * 5

/** Flagged / needs-review transactions surfaced on the Alerts page. */
export function useFlaggedTransactions() {
  const query = useQuery({
    queryKey: ['transactions', 'flagged'],
    queryFn: () => searchTransactions({ flagged: true, needs_review: true, limit: 100 }),
    staleTime: FIVE_MINUTES,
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
