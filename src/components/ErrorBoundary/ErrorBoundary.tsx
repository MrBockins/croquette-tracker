import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button, Stack, Text, Title } from '@mantine/core'
import { IconAlertTriangle } from '@tabler/icons-react'

interface Props {
  children: ReactNode
  /** Friendly label for the area that failed, e.g. "the dashboard". */
  label?: string
}

interface State {
  hasError: boolean
}

/**
 * Page-level error boundary. Renders a friendly message with a retry button
 * that resets the boundary so the child tree can re-mount and re-fetch.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Surface to the console; a real app would forward this to telemetry.
    console.error('ErrorBoundary caught an error', error, info)
  }

  handleRetry = (): void => {
    this.setState({ hasError: false })
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Stack align="center" justify="center" gap="md" p="xl" data-testid="error-boundary">
          <IconAlertTriangle size={48} color="#f87171" />
          <Title order={3} ta="center">
            Something went wrong
          </Title>
          <Text c="dimmed" ta="center">
            We couldn&apos;t load {this.props.label ?? 'this page'}. Please try again.
          </Text>
          <Button onClick={this.handleRetry} variant="light">
            Retry
          </Button>
        </Stack>
      )
    }

    return this.props.children
  }
}
