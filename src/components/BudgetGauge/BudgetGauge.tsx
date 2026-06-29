import { Group, Paper, RingProgress, Skeleton, Stack, Text } from '@mantine/core'
import { formatCurrency } from '../../utils/formatCurrency'
import { BUDGET_COLORS, getBudgetLevel } from '../../utils/budgetLevel'
import styles from './BudgetGauge.module.scss'

export interface BudgetGaugeProps {
  label: string
  icon: string
  spent: number
  budget: number
  fixed?: boolean
  isLoading?: boolean
}

export function BudgetGauge({ label, icon, spent, budget, fixed, isLoading }: BudgetGaugeProps) {
  if (isLoading) {
    return (
      <Paper className={styles.gauge} data-testid="budget-gauge-skeleton" radius="lg" p="md">
        <Group wrap="nowrap">
          <Skeleton circle height={80} />
          <Stack gap={6} style={{ flex: 1 }}>
            <Skeleton height={14} width="60%" />
            <Skeleton height={12} width="40%" />
            <Skeleton height={12} width="50%" />
          </Stack>
        </Group>
      </Paper>
    )
  }

  const ratio = budget > 0 ? spent / budget : 0
  const level = getBudgetLevel(ratio)
  const color = BUDGET_COLORS[level]
  const remaining = budget - spent
  const percent = Math.round(ratio * 100)

  return (
    <Paper
      className={styles.gauge}
      data-testid="budget-gauge"
      data-level={level}
      radius="lg"
      p="md"
    >
      <Group wrap="nowrap" align="center">
        <RingProgress
          size={84}
          thickness={8}
          roundCaps
          sections={[{ value: Math.min(percent, 100), color }]}
          label={
            <Text ta="center" size="lg" aria-hidden>
              {icon}
            </Text>
          }
        />
        <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
          <Group justify="space-between" wrap="nowrap" gap="xs">
            <Text fw={600} truncate>
              {label}
            </Text>
            <Text size="sm" c={color} fw={700} data-testid="budget-percent">
              {percent}%
            </Text>
          </Group>
          <Text size="sm" c="dimmed" data-testid="budget-spent">
            {formatCurrency(spent)} of {formatCurrency(budget)}
          </Text>
          <Text size="sm" data-testid="budget-remaining">
            {remaining >= 0
              ? `${formatCurrency(remaining)} left`
              : `${formatCurrency(Math.abs(remaining))} over`}
            {fixed ? ' · fixed' : ''}
          </Text>
        </Stack>
      </Group>
    </Paper>
  )
}
