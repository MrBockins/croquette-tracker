import { useQuery } from '@tanstack/react-query'
import { analyzeSpending, getStoredToken } from '../api/eraContext'

const FIVE_MINUTES = 1000 * 60 * 5

/** Spending grouped by category for the current month. */
export function useSpending(period = 'this_month') {
  const query = useQuery({
    queryKey: ['spending', period],
    queryFn: () => analyzeSpending(period),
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
