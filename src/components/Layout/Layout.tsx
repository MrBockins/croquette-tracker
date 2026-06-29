import { ActionIcon, Group, Title } from '@mantine/core'
import { IconLogout, IconMoon, IconSun } from '@tabler/icons-react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { NavBar } from '../NavBar/NavBar'
import styles from './Layout.module.scss'

export function Layout() {
  const navigate = useNavigate()
  const colorScheme = useAppStore((s) => s.colorScheme)
  const toggleColorScheme = useAppStore((s) => s.toggleColorScheme)
  const clearToken = useAppStore((s) => s.clearToken)

  const handleLogout = () => {
    clearToken()
    navigate('/login', { replace: true })
  }

  return (
    <div className={`${styles.shell} app-shell`}>
      <header className={styles.header}>
        <Group gap={6} align="center">
          <span aria-hidden>🍴</span>
          <Title order={4}>Croquette</Title>
        </Group>
        <Group gap="xs">
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={toggleColorScheme}
            aria-label="Toggle color scheme"
            data-testid="toggle-color-scheme"
          >
            {colorScheme === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={handleLogout}
            aria-label="Log out"
            data-testid="logout"
          >
            <IconLogout size={20} />
          </ActionIcon>
        </Group>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>

      <NavBar />
    </div>
  )
}
