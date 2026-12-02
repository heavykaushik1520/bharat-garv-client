import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  setAuthToken,
  setUnauthorizedHandler,
} from '../api/client'

const AuthContext = createContext(null)
const USER_KEY = 'bg_auth_user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [token, setToken] = useState(() => getStoredToken())
  const [booting, setBooting] = useState(() => Boolean(getStoredToken()))

  const persistSession = useCallback((nextToken, nextUser) => {
    setAuthToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [])

  const clearSession = useCallback(() => {
    persistSession(null, null)
  }, [persistSession])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null)
      setUser(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    let alive = true

    async function restore() {
      const existing = getStoredToken()
      if (!existing) {
        if (alive) {
          setBooting(false)
          setUser(null)
        }
        return
      }

      try {
        const response = await fetchCurrentUser()
        if (!alive) return
        persistSession(existing, response.data.user)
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
      const response = await loginUser(credentials)
      persistSession(response.data.token, response.data.user)
      return response
    },
    [persistSession]
  )

  const acceptAuthPayload = useCallback(
    (payload) => {
      if (!payload?.token || !payload?.user) {
        throw new Error('Invalid auth response')
      }
      persistSession(payload.token, payload.user)
    },
    [persistSession]
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const updateUser = useCallback((nextUser) => {
    if (!nextUser) return
    setUser(nextUser)
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    } catch {
      // Ignore storage write failures
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      isAuthenticated: Boolean(user && token),
      login,
      logout,
      acceptAuthPayload,
      updateUser,
    }),
    [acceptAuthPayload, booting, login, logout, token, updateUser, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
