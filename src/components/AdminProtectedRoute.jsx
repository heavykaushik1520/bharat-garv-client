import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'
import { locationToRedirect } from '../utils/authRedirect'
import { PageLoader } from './Loader'

function AdminProtectedRoute({ children }) {
  const { isAuthenticated, booting } = useAdminAuth()
  const location = useLocation()

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface">
        <PageLoader fill label="Checking admin session…" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/signin"
        replace
        state={{ from: locationToRedirect(location) }}
      />
    )
  }

  return children
}

export default AdminProtectedRoute
