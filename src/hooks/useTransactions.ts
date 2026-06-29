import { useQuery } from '@tanstack/react-query'
import { getStoredToken, listTransactions, type ListTransactionsParams } from '../api/eraContext'

const FIVE_MINUTES = 1000 * 60 * 5

/** Recent transactions, with optional filters (category, account, date range). */
export function useTransactions(params: ListTransactionsParams = { limit: 50 }) {
  const query = useQuery({
    queryKey: ['transactions', 'recent', params],
    queryFn: () => listTransactions(params),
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
