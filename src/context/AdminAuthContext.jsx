import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  adminLogin,
  clearAdminSessionStorage,
  fetchCurrentAdmin,
  getStoredAdminToken,
  setAdminAuthToken,
  setAdminUnauthorizedHandler,
} from '../api/client'

const AdminAuthContext = createContext(null)
const ADMIN_USER_KEY = 'bg_admin_user'

function readStoredAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => readStoredAdmin())
  const [token, setToken] = useState(() => getStoredAdminToken())
  const [booting, setBooting] = useState(() => Boolean(getStoredAdminToken()))

  const persistSession = useCallback((nextToken, nextAdmin) => {
    setAdminAuthToken(nextToken)
    setToken(nextToken)
    setAdmin(nextAdmin)
    if (nextAdmin) {
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(nextAdmin))
    } else {
      localStorage.removeItem(ADMIN_USER_KEY)
    }
  }, [])

  const clearSession = useCallback(() => {
    clearAdminSessionStorage()
    setToken(null)
    setAdmin(null)
  }, [])

  useEffect(() => {
    setAdminUnauthorizedHandler(() => {
      setToken(null)
      setAdmin(null)
    })
    return () => setAdminUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    let alive = true

    async function restore() {
      const existing = getStoredAdminToken()
      if (!existing) {
        if (alive) {
          setBooting(false)
          setAdmin(null)
        }
        return
      }

      try {
        const response = await fetchCurrentAdmin()
        if (!alive) return
        persistSession(existing, response.data.admin)
      } catch {
        if (!alive) return
        clearSession()
      } finally {
        if (alive) setBooting(false)
      }
    }

    restore()
    return () => {
      alive = false
    }
  }, [clearSession, persistSession])

  const login = useCallback(
    async (credentials) => {
      const response = await adminLogin(credentials)
      persistSession(response.data.token, response.data.admin)
      return response
    },
    [persistSession]
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      admin,
      token,
      booting,
      isAuthenticated: Boolean(admin && token),
      login,
      logout,
    }),
    [admin, booting, login, logout, token]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider')
  }
  return context
}
