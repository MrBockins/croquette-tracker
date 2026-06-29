import { Stack, Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

/** Shared empty-state placeholder for data-dependent views with no data. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Stack align="center" justify="center" gap="sm" py="xl" data-testid="empty-state">
      {icon}
      <Title order={4} ta="center">
        {title}
      </Title>
      {description && (
        <Text c="dimmed" ta="center" size="sm">
          {description}
        </Text>
      )}
      {action}
    </Stack>
  )
}
