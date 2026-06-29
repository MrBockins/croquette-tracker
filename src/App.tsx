import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout/Layout'
import { useAppStore } from './store/useAppStore'
import { Alerts } from './pages/Alerts/Alerts'
import { Dashboard } from './pages/Dashboard/Dashboard'
import { DebtTracker } from './pages/DebtTracker/DebtTracker'
import { Login } from './pages/Login/Login'
import { Transactions } from './pages/Transactions/Transactions'

/** Gate for authenticated routes: redirects to /login unless both tokens are stored. */
function ProtectedRoute() {
  const token = useAppStore((s) => s.token)
  const anthropicKey = useAppStore((s) => s.anthropicKey)
  if (!token || !anthropicKey) return <Navigate to="/login" replace />
  return <Outlet />
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="debt" element={<DebtTracker />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="alerts" element={<Alerts />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
