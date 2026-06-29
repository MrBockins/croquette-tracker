import { Alert } from '@mantine/core'
import { IconAlertTriangle } from '@tabler/icons-react'
import styles from './AlertBanner.module.scss'

export interface AlertBannerProps {
  /** Number of flagged transactions / over-budget alerts. */
  count: number
  message?: string
  onClick?: () => void
}

/**
 * Banner shown when there are flagged transactions or over-budget categories.
 * Renders nothing when there are no alerts.
 */
export function AlertBanner({ count, message, onClick }: AlertBannerProps) {
  if (count <= 0) return null

  const label =
    message ?? `${count} item${count === 1 ? '' : 's'} need${count === 1 ? 's' : ''} your attention`

  return (
    <Alert
      className={styles.banner}
      data-testid="alert-banner"
      color="red"
      variant="light"
      icon={<IconAlertTriangle size={18} />}
      title="Alerts"
      onClick={onClick}
      role="button"
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {label}
    </Alert>
  )
}
