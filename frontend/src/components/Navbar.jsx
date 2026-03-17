import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, ChevronDown, LogOut, LayoutDashboard, User, Building2, Scale } from 'lucide-react'

export default function Navbar() {
  const { user, logout, isStudent, isFirm, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setDropdownOpen(false)
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-navy-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-gold-500 rounded-lg flex items-center justify-center">
              <Scale className="w-5 h-5 text-navy-900" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-base text-white">CA Articleship</span>
              <span className="font-bold text-base text-gold-400"> Connect</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {!user && (
              <>
                <Link to="/browse-firms" className={`text-sm font-medium transition-colors ${isActive('/browse-firms') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                  Browse Firms
                </Link>
                <a href="#how-it-works" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  How It Works
                </a>
              </>
            )}
            {isStudent && (
              <>
                <Link to="/student/dashboard" className={`text-sm font-medium transition-colors ${isActive('/student/dashboard') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                  Dashboard
                </Link>
                <Link to="/browse-firms" className={`text-sm font-medium transition-colors ${isActive('/browse-firms') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                  Browse Firms
                </Link>
              </>
            )}
            {isFirm && (
              <>
                <Link to="/firm/dashboard" className={`text-sm font-medium transition-colors ${isActive('/firm/dashboard') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                  Dashboard
                </Link>
                <Link to="/firm/students" className={`text-sm font-medium transition-colors ${isActive('/firm/students') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                  Browse Students
                </Link>
              </>
            )}
            {isAdmin && (
              <Link to="/admin" className={`text-sm font-medium transition-colors ${isActive('/admin') ? 'text-gold-400' : 'text-gray-300 hover:text-white'}`}>
                Admin Panel
              </Link>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {!user ? (
              <>
                <div className="relative group">
                  <button className="flex items-center gap-1 text-sm font-medium text-gray-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/10">
                    Sign In <ChevronDown className="w-4 h-4" />
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="p-1">
                      <Link to="/login/student" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-navy-50 hover:text-navy-900 rounded-lg font-medium transition-colors">
                        <User className="w-4 h-4" /> Student Login
                      </Link>
                      <Link to="/login/firm" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-navy-50 hover:text-navy-900 rounded-lg font-medium transition-colors">
                        <Building2 className="w-4 h-4" /> Firm Login
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="relative group">
                  <button className="btn-primary text-sm !px-4 !py-2">
                    Register <ChevronDown className="w-4 h-4" />
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="p-1">
                      <Link to="/register/student" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-navy-50 hover:text-navy-900 rounded-lg font-medium transition-colors">
                        <User className="w-4 h-4" /> As Student
                      </Link>
                      <Link to="/register/firm" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-navy-50 hover:text-navy-900 rounded-lg font-medium transition-colors">
                        <Building2 className="w-4 h-4" /> As CA Firm
                      </Link>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2 transition-all"
                >
                  <div className="w-7 h-7 bg-gold-500 rounded-full flex items-center justify-center text-navy-900 font-bold text-sm">
                    {(user.display_name || user.email)[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium max-w-[120px] truncate">
                    {user.display_name || user.email}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-300" />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50">
                    <div className="p-1">
                      <Link
                        to={isStudent ? '/student/dashboard' : isFirm ? '/firm/dashboard' : '/admin'}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-navy-50 hover:text-navy-900 rounded-lg font-medium"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Dashboard
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-navy-950 border-t border-white/10 px-4 py-3 space-y-1">
          {!user && (
            <>
              <Link to="/browse-firms" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Browse Firms</Link>
              <hr className="border-white/10 my-2" />
              <Link to="/login/student" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Student Login</Link>
              <Link to="/login/firm" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Firm Login</Link>
              <Link to="/register/student" className="block px-3 py-2.5 text-sm text-gold-400 font-medium hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Register as Student</Link>
              <Link to="/register/firm" className="block px-3 py-2.5 text-sm text-gold-400 font-medium hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Register as Firm</Link>
            </>
          )}
          {isStudent && (
            <>
              <Link to="/student/dashboard" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <Link to="/browse-firms" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Browse Firms</Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-400 hover:bg-white/10 rounded-lg">Sign Out</button>
            </>
          )}
          {isFirm && (
            <>
              <Link to="/firm/dashboard" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <Link to="/firm/students" className="block px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg" onClick={() => setMobileOpen(false)}>Browse Students</Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-400 hover:bg-white/10 rounded-lg">Sign Out</button>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
