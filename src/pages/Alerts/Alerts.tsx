import { Badge, Group, Paper, Skeleton, Stack, Text, Title } from '@mantine/core'
import { IconCircleCheck } from '@tabler/icons-react'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary'
import { useBudgetStatus } from '../../hooks/useBudgetStatus'
import { useFlaggedTransactions } from '../../hooks/useFlaggedTransactions'
import { formatCurrency } from '../../utils/formatCurrency'

function AlertsContent() {
  const { data: flagged, isLoading: flaggedLoading } = useFlaggedTransactions()
  const { data: statuses, isLoading: budgetLoading } = useBudgetStatus()

  const isLoading = flaggedLoading || budgetLoading
  const flaggedTx = flagged?.transactions ?? []
  const overBudget = statuses.filter((s) => s.level === 'red')
  const total = flaggedTx.length + overBudget.length

  if (isLoading) {
    return (
      <Stack gap="md">
        <Title order={3}>Alerts</Title>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} height={64} radius="md" />
        ))}
      </Stack>
    )
  }

  return (
    <Stack gap="md">
      <Title order={3}>Alerts</Title>

      {total === 0 ? (
        <EmptyState
          icon={<IconCircleCheck size={40} color="#2dd4bf" />}
          title="All clear"
          description="No flagged transactions and nothing over budget. Nice work!"
        />
      ) : (
        <Stack gap="sm" data-testid="alerts-list">
          {overBudget.map((s) => (
            <Paper key={`budget-${s.label}`} radius="md" p="sm" withBorder data-testid="alert-over-budget">
              <Group justify="space-between">
                <Group gap="xs">
                  <Text aria-hidden>{s.icon}</Text>
                  <Text fw={500}>{s.label} over budget</Text>
                </Group>
                <Badge color="red" variant="light">
                  {formatCurrency(s.spent)} / {formatCurrency(s.budget)}
                </Badge>
              </Group>
            </Paper>
          ))}

          {flaggedTx.map((tx) => (
            <Paper key={tx.transaction_key} radius="md" p="sm" withBorder data-testid="alert-flagged">
              <Group justify="space-between" wrap="nowrap">
                <Stack gap={0} style={{ minWidth: 0 }}>
                  <Text fw={500} truncate>
                    {tx.merchant || tx.description}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Flagged for review
                  </Text>
                </Stack>
                <Text fw={600} style={{ whiteSpace: 'nowrap' }}>
                  {formatCurrency(tx.amount)}
                </Text>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  )
}

export function Alerts() {
  return (
    <ErrorBoundary label="your alerts">
      <AlertsContent />
    </ErrorBoundary>
  )
}
