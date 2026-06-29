import { useQuery } from '@tanstack/react-query'
import { getCashFlow, getStoredToken } from '../api/eraContext'

const ONE_HOUR = 1000 * 60 * 60

/** Three-month cash flow summary for the Dashboard snapshot. */
export function useCashFlow(numPeriods = 3) {
  const query = useQuery({
    queryKey: ['cashflow'],
    queryFn: () => getCashFlow(numPeriods),
    staleTime: ONE_HOUR,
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
