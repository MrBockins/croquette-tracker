import { Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { IconMoodEmpty } from '@tabler/icons-react'
import { BudgetGauge } from '../../components/BudgetGauge/BudgetGauge'
import { AlertBanner } from '../../components/AlertBanner/AlertBanner'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary'
import { BUDGET_TARGETS } from '../../config/budgets'
import { useBudgetStatus } from '../../hooks/useBudgetStatus'
import { useCashFlow } from '../../hooks/useCashFlow'
import { useFlaggedTransactions } from '../../hooks/useFlaggedTransactions'
import { useSpending } from '../../hooks/useSpending'
import { usePullToRefresh } from '../../hooks/usePullToRefresh'
import { currentMonthLabel, daysRemainingInMonth } from '../../utils/dateUtils'
import { formatCurrency } from '../../utils/formatCurrency'
import styles from './Dashboard.module.scss'

function MonthlySnapshot() {
  const { data, isLoading } = useCashFlow(3)
  const latest = data?.periods?.[data.periods.length - 1]
  if (isLoading || !latest) return null

  return (
    <Paper radius="lg" p="md" withBorder data-testid="monthly-snapshot">
      <Group justify="space-between">
        <Stack gap={0}>
          <Text size="xs" c="dimmed">
            Income
          </Text>
          <Text fw={600}>{formatCurrency(latest.income)}</Text>
        </Stack>
        <Stack gap={0}>
          <Text size="xs" c="dimmed">
            Expenses
          </Text>
          <Text fw={600}>{formatCurrency(latest.expenses)}</Text>
        </Stack>
        <Stack gap={0}>
          <Text size="xs" c="dimmed">
            Net
          </Text>
          <Text fw={700} c={latest.net >= 0 ? 'teal' : 'red'}>
            {formatCurrency(latest.net)}
          </Text>
        </Stack>
      </Group>
    </Paper>
  )
}

function DashboardContent() {
  const { data: statuses, isLoading, refetch } = useBudgetStatus()
  const { data: spending } = useSpending('this_month')
  const { data: flagged } = useFlaggedTransactions()
  const { ref } = usePullToRefresh(() => refetch())

  const daysLeft = daysRemainingInMonth()
  const flaggedCount = flagged?.transactions?.length ?? 0
  const overBudget = statuses.filter((s) => s.level === 'red').length
  const hasSpendingData = (spending?.categories?.length ?? 0) > 0

  return (
    <div ref={ref} className={styles.scroll}>
      <Stack gap="md">
        <Group justify="space-between" align="flex-end">
          <Stack gap={0}>
            <Title order={3}>{currentMonthLabel()}</Title>
            <Text c="dimmed" size="sm" data-testid="days-remaining">
              {daysLeft} day{daysLeft === 1 ? '' : 's'} left this month
            </Text>
          </Stack>
        </Group>

        <AlertBanner count={flaggedCount + overBudget} />

        <MonthlySnapshot />

        {isLoading ? (
          <SimpleGrid cols={1} spacing="sm">
            {BUDGET_TARGETS.map((t) => (
              <BudgetGauge key={t.label} label={t.label} icon={t.icon} spent={0} budget={t.budget} isLoading />
            ))}
          </SimpleGrid>
        ) : !hasSpendingData ? (
          <EmptyState
            icon={<IconMoodEmpty size={40} />}
            title="No spending yet"
            description="Once Era Context syncs your transactions, your budget gauges will appear here."
          />
        ) : (
          <SimpleGrid cols={1} spacing="sm" data-testid="budget-gauges">
            {statuses.map((s) => (
              <BudgetGauge
                key={s.label}
                label={s.label}
                icon={s.icon}
                spent={s.spent}
                budget={s.budget}
                fixed={s.fixed}
              />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </div>
  )
}

export function Dashboard() {
  return (
    <ErrorBoundary label="the dashboard">
      <DashboardContent />
    </ErrorBoundary>
  )
}
