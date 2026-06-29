import { useState, type FormEvent } from 'react'
import { Button, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core'
import { useNavigate } from 'react-router-dom'
import { validateTokensDetailed } from '../../api/claudeProxy'
import { useAppStore } from '../../store/useAppStore'
import styles from './Login.module.scss'

export function Login() {
  const navigate = useNavigate()
  const setToken = useAppStore((s) => s.setToken)
  const setAnthropicKey = useAppStore((s) => s.setAnthropicKey)

  const [anthropicKey, setAnthropicKeyValue] = useState('')
  const [eraToken, setEraTokenValue] = useState('')
  const [anthropicError, setAnthropicError] = useState<string | null>(null)
  const [eraError, setEraError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const ak = anthropicKey.trim()
    const et = eraToken.trim()

    setAnthropicError(ak ? null : 'Anthropic API key is required')
    setEraError(et ? null : 'Era Context token is required')
    setFormError(null)
    if (!ak || !et) return

    setLoading(true)
    try {
      const result = await validateTokensDetailed(ak, et)
      if (!result.ok) {
        const reason = result.error ?? 'Validation failed'
        if (reason.toLowerCase().includes('anthropic')) {
          setAnthropicError(reason)
        } else if (reason.toLowerCase().includes('era context')) {
          setEraError(reason)
        } else {
          setFormError(reason)
        }
        return
      }
      // Persist both credentials, then enter the app.
      setAnthropicKey(ak)
      setToken(et)
      navigate('/', { replace: true })
    } catch {
      setFormError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <Paper className={styles.card} radius="lg" p="xl" withBorder>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <Stack gap={4} align="center">
              <Text size="2.5rem" aria-hidden>
                🐾
              </Text>
              <Title order={2} ta="center">
                Croquette Tracker
              </Title>
            </Stack>

            <PasswordInput
              label="Anthropic API Key"
              placeholder="sk-ant-..."
              value={anthropicKey}
              onChange={(e) => setAnthropicKeyValue(e.currentTarget.value)}
              error={anthropicError}
              data-testid="anthropic-key-input"
              autoComplete="off"
              visible={visible}
              onVisibilityChange={setVisible}
              visibilityToggleButtonProps={{ 'aria-label': 'Toggle visibility' }}
            />

            <PasswordInput
              label="Era Context Token"
              placeholder="fmk-..."
              value={eraToken}
              onChange={(e) => setEraTokenValue(e.currentTarget.value)}
              error={eraError}
              data-testid="era-token-input"
              autoComplete="off"
              visible={visible}
              onVisibilityChange={setVisible}
              visibilityToggleButtonProps={{ 'aria-label': 'Toggle visibility' }}
            />

            {formError && (
              <Text c="red" size="sm" data-testid="form-error">
                {formError}
              </Text>
            )}

            <Button type="submit" loading={loading} fullWidth data-testid="login-submit">
              Connect
            </Button>

            <Text c="dimmed" size="xs" ta="center">
              Your keys are stored locally on this device only. Never shared or sent to any server
              other than their respective APIs.
            </Text>
          </Stack>
        </form>
      </Paper>
    </div>
  )
}
