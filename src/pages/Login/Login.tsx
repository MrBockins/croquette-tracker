import { useState, type FormEvent } from 'react'
import { Button, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core'
import { useNavigate } from 'react-router-dom'
import { validateToken } from '../../api/eraContext'
import { useAppStore } from '../../store/useAppStore'
import styles from './Login.module.scss'

export function Login() {
  const navigate = useNavigate()
  const setToken = useAppStore((s) => s.setToken)

  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const token = value.trim()
    if (!token) {
      setError('Please enter your Era Context token')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const ok = await validateToken(token)
      if (!ok) {
        setError('That token was rejected. Double-check it and try again.')
        return
      }
      setToken(token)
      navigate('/', { replace: true })
    } catch {
      setError('Could not reach Era Context. Please try again.')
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
                🍴
              </Text>
              <Title order={2} ta="center">
                Croquette Tracker
              </Title>
              <Text c="dimmed" size="sm" ta="center">
                Enter your Era Context token to connect your finances.
              </Text>
            </Stack>

            <PasswordInput
              label="Era Context token"
              placeholder="paste your bearer token"
              value={value}
              onChange={(e) => setValue(e.currentTarget.value)}
              error={error}
              data-testid="token-input"
              autoComplete="off"
            />

            <Button type="submit" loading={loading} fullWidth data-testid="login-submit">
              Connect
            </Button>
          </Stack>
        </form>
      </Paper>
    </div>
  )
}
