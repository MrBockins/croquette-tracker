import { Badge, Group, Paper, Progress, Skeleton, Stack, Text } from '@mantine/core'
import type { DebtAccountSummary } from '../../types'
import { formatCurrency } from '../../utils/formatCurrency'
import { timeAgo } from '../../utils/dateUtils'
import styles from './DebtCard.module.scss'

export interface DebtCardProps {
  summary: DebtAccountSummary
  /** First-recorded balance, used as the denominator for payoff progress. */
  originalBalance?: number
  isLoading?: boolean
}

export function DebtCard({ summary, originalBalance, isLoading }: DebtCardProps) {
  if (isLoading) {
    return (
      <Paper className={styles.card} data-testid="debt-card-skeleton" radius="lg" p="md">
        <Stack gap="sm">
          <Skeleton height={18} width="55%" />
          <Skeleton height={28} width="40%" />
          <Skeleton height={10} />
          <Skeleton height={12} width="50%" />
        </Stack>
      </Paper>
    )
  }

  const { label, icon, balance, interestRate, limit, lastUpdatedAt } = summary
  const baseline = originalBalance && originalBalance > 0 ? originalBalance : balance
  const paidOff = Math.max(0, baseline - balance)
  const progressPercent = baseline > 0 ? Math.min(100, Math.round((paidOff / baseline) * 100)) : 0
  const monthlyInterest = (balance * interestRate) / 100 / 12
  const utilization = limit && limit > 0 ? Math.round((balance / limit) * 100) : null

  return (
    <Paper className={styles.card} data-testid="debt-card" radius="lg" p="md">
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap">
            <Text size="lg" aria-hidden>
              {icon}
            </Text>
            <Text fw={600} truncate>
              {label}
            </Text>
          </Group>
          <Badge variant="light" color="gray">
            {interestRate.toFixed(2)}%
          </Badge>
        </Group>

        <Text size="xl" fw={700} data-testid="debt-balance">
          {formatCurrency(balance)}
        </Text>

        <Progress
          value={progressPercent}
          color="#2dd4bf"
          radius="xl"
          size="md"
          aria-label={`${progressPercent}% paid off`}
          data-testid="debt-progress"
          data-percent={progressPercent}
        />
        <Text size="xs" c="dimmed">
          {progressPercent}% paid off
          {utilization !== null ? ` · ${utilization}% of limit` : ''}
        </Text>

        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            Interest / month
          </Text>
          <Text size="sm" fw={500} data-testid="debt-monthly-interest">
            {formatCurrency(monthlyInterest)}
          </Text>
        </Group>

        <Text size="xs" c="dimmed" data-testid="debt-last-updated">
          Last updated: {timeAgo(lastUpdatedAt)}
        </Text>
      </Stack>
    </Paper>
  )
}
