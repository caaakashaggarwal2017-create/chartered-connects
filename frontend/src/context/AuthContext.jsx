import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API_BASE = '/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ca_token')
    const savedUser = localStorage.getItem('ca_user')
    if (token && savedUser) {
      const parsedUser = JSON.parse(savedUser)
      setUser(parsedUser)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      // Fetch fresh profile
      fetchProfile()
    } else {
      setLoading(false)
    }
  }, [])

  async function fetchProfile() {
    try {
      const res = await axios.get(`${API_BASE}/auth/me`)
      setUser(res.data.user)
      setProfile(res.data.profile)
    } catch {
      logout()
    } finally {
      setLoading(false)
    }
  }

  async function loginStudent(email, password) {
    const res = await axios.post(`${API_BASE}/auth/login`, { email, password, user_type: 'student' })
    saveAuth(res.data)
    return res.data
  }

  async function loginFirm(email, password) {
    const res = await axios.post(`${API_BASE}/auth/login`, { email, password, user_type: 'firm' })
    saveAuth(res.data)
    return res.data
  }

  async function loginAdmin(email, password) {
    const res = await axios.post(`${API_BASE}/auth/login`, { email, password, user_type: 'admin' })
    saveAuth(res.data)
    return res.data
  }

  async function registerStudent(data) {
    const res = await axios.post(`${API_BASE}/auth/student/register`, data)
    saveAuth(res.data)
    return res.data
  }

  async function registerFirm(data) {
    const res = await axios.post(`${API_BASE}/auth/firm/register`, data)
    saveAuth(res.data)
    return res.data
  }

  function saveAuth(data) {
    localStorage.setItem('ca_token', data.token)
    localStorage.setItem('ca_user', JSON.stringify(data.user))
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
    setUser(data.user)
  }

  function logout() {
    localStorage.removeItem('ca_token')
    localStorage.removeItem('ca_user')
    delete axios.defaults.headers.common['Authorization']
    setUser(null)
    setProfile(null)
  }

  const isStudent = user?.user_type === 'student'
  const isFirm = user?.user_type === 'firm'
  const isAdmin = user?.user_type === 'admin'

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      loginStudent, loginFirm, loginAdmin,
      registerStudent, registerFirm,
      logout, fetchProfile,
      isStudent, isFirm, isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
