import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { locationToRedirect } from '../utils/authRedirect'
import { PageLoader } from './Loader'

function ProtectedRoute({ children }) {
  const { isAuthenticated, booting } = useAuth()
  const location = useLocation()

  if (booting) {
    return <PageLoader fill label="Checking your session…" />
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: locationToRedirect(location) }}
      />
    )
  }

  return children
}

export default ProtectedRoute
