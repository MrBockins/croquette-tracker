import { NavLink } from 'react-router-dom'
import { IconAlertTriangle, IconCreditCard, IconLayoutDashboard, IconReceipt } from '@tabler/icons-react'
import styles from './NavBar.module.scss'

interface NavItem {
  to: string
  label: string
  icon: typeof IconLayoutDashboard
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: IconLayoutDashboard },
  { to: '/debt', label: 'Debt', icon: IconCreditCard },
  { to: '/transactions', label: 'Transactions', icon: IconReceipt },
  { to: '/alerts', label: 'Alerts', icon: IconAlertTriangle },
]

export function NavBar() {
  return (
    <nav className={styles.nav} data-testid="navbar" aria-label="Primary">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          // `end` keeps the Dashboard ("/") from matching every nested route.
          end={to === '/'}
          className={({ isActive }) => (isActive ? `${styles.item} ${styles.active}` : styles.item)}
          data-testid={`nav-${label.toLowerCase()}`}
        >
          <Icon size={22} stroke={1.8} aria-hidden />
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
