// src/context/AuthContext.jsx
import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('et_user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('et_token') || null)

  const apiFetch = useCallback(async (url, opts = {}) => {
    const res  = await fetch(url, { headers: { 'Content-Type': 'application/json', ...opts.headers }, ...opts })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Request failed')
    return data
  }, [])

  const login = useCallback(async (username, password) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    localStorage.setItem('et_token', data.token)
    localStorage.setItem('et_user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [apiFetch])

  const signup = useCallback(async (fields) => {
    return apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(fields),
    })
  }, [apiFetch])

  const logout = useCallback(() => {
    localStorage.removeItem('et_token')
    localStorage.removeItem('et_user')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
