import { useQuery } from '@tanstack/react-query'
import { fetchSpending, hasTokens } from '../api/claudeProxy'

const FIVE_MINUTES = 1000 * 60 * 5

/** Spending grouped by category for the current month. */
export function useSpending() {
  const query = useQuery({
    queryKey: ['spending', 'this_month'],
    queryFn: () => fetchSpending(),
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
