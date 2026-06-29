import { Badge, Group, Paper, Skeleton, Stack, Text, Title } from '@mantine/core'
import { IconReceiptOff } from '@tabler/icons-react'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary'
import { useTransactions } from '../../hooks/useTransactions'
import { usePullToRefresh } from '../../hooks/usePullToRefresh'
import type { Transaction } from '../../types'
import { formatCurrency } from '../../utils/formatCurrency'
import styles from './Transactions.module.scss'

function TransactionRow({ tx }: { tx: Transaction }) {
  const isInflow = tx.amount > 0
  const date = new Date(tx.date)
  const dateLabel = Number.isNaN(date.getTime())
    ? tx.date
    : date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })

  return (
    <Paper radius="md" p="sm" withBorder data-testid="transaction-row">
      <Group justify="space-between" wrap="nowrap">
        <Stack gap={0} style={{ minWidth: 0 }}>
          <Text fw={500} truncate>
            {tx.merchant || tx.description}
          </Text>
          <Group gap="xs">
            <Text size="xs" c="dimmed">
              {dateLabel}
            </Text>
            {tx.category_name && (
              <Badge size="xs" variant="light" color="gray">
                {tx.category_name}
              </Badge>
            )}
            {tx.pending && (
              <Badge size="xs" variant="light" color="yellow">
                pending
              </Badge>
            )}
          </Group>
        </Stack>
        <Text fw={600} c={isInflow ? 'teal' : undefined} style={{ whiteSpace: 'nowrap' }}>
          {isInflow ? '+' : ''}
          {formatCurrency(tx.amount)}
        </Text>
      </Group>
    </Paper>
  )
}

function TransactionsContent() {
  const { data, isLoading, refetch } = useTransactions({ limit: 50 })
  const { ref } = usePullToRefresh(() => refetch())
  const transactions = data?.transactions ?? []

  return (
    <div ref={ref} className={styles.scroll}>
      <Stack gap="md">
        <Title order={3}>Transactions</Title>

        {isLoading ? (
          <Stack gap="sm">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} height={56} radius="md" />
            ))}
          </Stack>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<IconReceiptOff size={40} />}
            title="No transactions"
            description="Transactions will show up here once Era Context syncs your accounts."
          />
        ) : (
          <Stack gap="sm" data-testid="transaction-list">
            {transactions.map((tx) => (
              <TransactionRow key={tx.transaction_key} tx={tx} />
            ))}
          </Stack>
        )}
      </Stack>
    </div>
  )
}

export function Transactions() {
  return (
    <ErrorBoundary label="your transactions">
      <TransactionsContent />
    </ErrorBoundary>
  )
}
