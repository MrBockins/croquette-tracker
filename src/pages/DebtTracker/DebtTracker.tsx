import { Button, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { IconRefresh } from '@tabler/icons-react'
import { DebtCard } from '../../components/DebtCard/DebtCard'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary'
import { DEBT_CONFIG } from '../../config/debts'
import { useDebtAccounts } from '../../hooks/useDebtAccounts'
import { calculatePortfolioPayoff } from '../../utils/debtCalculator'
import { formatCurrency } from '../../utils/formatCurrency'
import { getOrRecordOriginalBalance } from '../../utils/originalBalance'
import { timeAgo } from '../../utils/dateUtils'

function formatPayoffDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })
}

function DebtTrackerContent() {
  const { data, isLoading, isError, refetch, isFetching } = useDebtAccounts()

  if (isLoading) {
    return (
      <Stack gap="md">
        <Title order={3}>Debt Tracker</Title>
        <DebtCard summary={{ key: 'mastercard', label: '', icon: '', interestRate: 0, balance: 0 }} isLoading />
        <DebtCard summary={{ key: 'loc', label: '', icon: '', interestRate: 0, balance: 0 }} isLoading />
      </Stack>
    )
  }

  if (isError || !data) {
    return (
      <Stack gap="md">
        <Title order={3}>Debt Tracker</Title>
        <EmptyState
          title="Couldn't load your debts"
          description="We couldn't reach Era Context. Try refreshing."
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      </Stack>
    )
  }

  const debts = [data.mastercard, data.loc]
  const projection = calculatePortfolioPayoff(
    debts.map((d) => ({ balance: d.balance, annualRate: d.interestRate })),
    DEBT_CONFIG.monthlyPaymentTarget,
    DEBT_CONFIG.strategy,
  )
  const lastUpdated = debts
    .map((d) => d.lastUpdatedAt)
    .filter(Boolean)
    .sort()
    .pop()

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center">
        <Title order={3}>Debt Tracker</Title>
        <Button
          variant="light"
          size="xs"
          leftSection={<IconRefresh size={16} />}
          loading={isFetching}
          onClick={() => refetch()}
          data-testid="debt-refresh"
        >
          Refresh
        </Button>
      </Group>

      <Paper radius="lg" p="md" withBorder data-testid="debt-summary">
        <Group justify="space-between">
          <Stack gap={0}>
            <Text size="xs" c="dimmed">
              Debt-free by
            </Text>
            <Text fw={700} data-testid="payoff-date">
              {formatPayoffDate(projection.payoffDate)}
            </Text>
          </Stack>
          <Stack gap={0} align="flex-end">
            <Text size="xs" c="dimmed">
              Est. interest remaining
            </Text>
            <Text fw={700} data-testid="total-interest">
              {Number.isFinite(projection.totalInterest)
                ? formatCurrency(projection.totalInterest)
                : 'N/A'}
            </Text>
          </Stack>
        </Group>
        <Text size="xs" c="dimmed" mt="xs">
          {DEBT_CONFIG.strategy} · {formatCurrency(DEBT_CONFIG.monthlyPaymentTarget)}/mo · Last updated:{' '}
          {timeAgo(lastUpdated)}
        </Text>
      </Paper>

      {debts.map((debt) => (
        <DebtCard
          key={debt.key}
          summary={debt}
          originalBalance={getOrRecordOriginalBalance(debt.key, debt.balance)}
        />
      ))}
    </Stack>
  )
}

export function DebtTracker() {
  return (
    <ErrorBoundary label="your debts">
      <DebtTrackerContent />
    </ErrorBoundary>
  )
}
