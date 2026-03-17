import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Scale, GraduationCap, Building2, Lock, Mail } from 'lucide-react'

export default function Login() {
  const { type } = useParams() // 'student' | 'firm' | 'admin'
  const navigate = useNavigate()
  const { loginStudent, loginFirm, loginAdmin } = useAuth()

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const isStudent = type === 'student'
  const isFirm = type === 'firm'
  const isAdmin = type === 'admin'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isStudent) {
        await loginStudent(form.email, form.password)
        toast.success('Welcome back!')
        navigate('/student/dashboard')
      } else if (isFirm) {
        await loginFirm(form.email, form.password)
        toast.success('Welcome back!')
        navigate('/firm/dashboard')
      } else if (isAdmin) {
        await loginAdmin(form.email, form.password)
        toast.success('Admin access granted')
        navigate('/admin')
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const Icon = isStudent ? GraduationCap : isFirm ? Building2 : Lock
  const title = isStudent ? 'Student Login' : isFirm ? 'Firm Login' : 'Admin Login'
  const subtitle = isStudent ? 'Access your articleship dashboard'
    : isFirm ? 'Manage your firm and listings'
    : 'Platform administration'

  const demoCredentials = isStudent
    ? { email: 'arjun.sharma@demo.com', password: 'demo@123' }
    : isFirm
    ? { email: 'deloitteindiallp@demo.com', password: 'demo@123' }
    : { email: 'admin@caconnect.in', password: 'admin@123' }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center">
              <Icon className="w-6 h-6 text-gold-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-navy-900">{title}</h1>
              <p className="text-sm text-gray-500">{subtitle}</p>
            </div>
          </div>

          {/* Demo credentials notice */}
          <div className="bg-navy-50 border border-navy-100 rounded-xl p-3 mb-6">
            <p className="text-xs font-semibold text-navy-800 mb-1">Demo Credentials</p>
            <p className="text-xs text-navy-700">Email: <code className="bg-white px-1 rounded">{demoCredentials.email}</code></p>
            <p className="text-xs text-navy-700 mt-0.5">Password: <code className="bg-white px-1 rounded">{demoCredentials.password}</code></p>
            <button
              type="button"
              onClick={() => setForm(demoCredentials)}
              className="text-xs text-gold-600 font-semibold mt-1.5 hover:text-gold-700"
            >
              Click to fill demo credentials →
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-field pl-10 pr-11"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-secondary w-full justify-center !py-3.5"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : `Sign In as ${isStudent ? 'Student' : isFirm ? 'Firm' : 'Admin'}`}
            </button>
          </form>

          {/* Switch type */}
          {!isAdmin && (
            <div className="mt-5 pt-5 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                {isStudent ? 'Are you a CA firm?' : 'Are you a CA student?'}{' '}
                <Link
                  to={isStudent ? '/login/firm' : '/login/student'}
                  className="text-navy-900 font-semibold hover:text-gold-600 transition-colors"
                >
                  Login here
                </Link>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Don't have an account?{' '}
                <Link
                  to={isStudent ? '/register/student' : '/register/firm'}
                  className="text-navy-900 font-semibold hover:text-gold-600 transition-colors"
                >
                  Register now
                </Link>
              </p>
            </div>
          )}

          {!isAdmin && (
            <p className="text-center text-xs text-gray-400 mt-4">
              <Link to="/login/admin" className="hover:text-gray-600 transition-colors">Admin access</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
