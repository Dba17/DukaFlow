
import {
  createContext,
  useContext,
  useState,
} from 'react'

import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('dukaflow_user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      localStorage.removeItem('dukaflow_user')
      return null
    }
  })

  const [loading, setLoading] = useState(false)

  async function login(email, password) {
    setLoading(true)

    try {
      const response = await api.post('/api/auth/login', {
        email,
        password,
      })

      const { token, user } = response.data

      localStorage.setItem('dukaflow_token', token)
      localStorage.setItem('dukaflow_user', JSON.stringify(user))

      setUser(user)

      return user
    } finally {
      setLoading(false)
    }
  }

  async function register(fullName, email, password) {
    setLoading(true)

    try {
      const response = await api.post('/api/auth/register', {
        fullName,
        email,
        password,
      })

      const { token, user } = response.data

      localStorage.setItem('dukaflow_token', token)
      localStorage.setItem('dukaflow_user', JSON.stringify(user))

      setUser(user)

      return user
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('dukaflow_token')
    localStorage.removeItem('dukaflow_user')

    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user && localStorage.getItem('dukaflow_token')),
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
