import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import StudentRegister from './pages/StudentRegister'
import FirmRegister from './pages/FirmRegister'
import Login from './pages/Login'
import StudentDashboard from './pages/StudentDashboard'
import FirmDashboard from './pages/FirmDashboard'
import BrowseFirms from './pages/BrowseFirms'
import BrowseStudents from './pages/BrowseStudents'
import ListingDetail from './pages/ListingDetail'
import StudentProfile from './pages/StudentProfile'
import AdminPanel from './pages/AdminPanel'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return <Navigate to="/login/student" replace />
  if (allowedRoles && !allowedRoles.includes(user.user_type)) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register/student" element={<StudentRegister />} />
          <Route path="/register/firm" element={<FirmRegister />} />
          <Route path="/login/:type" element={<Login />} />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="/browse-firms" element={<BrowseFirms />} />

          <Route path="/student/dashboard" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />

          <Route path="/firm/dashboard" element={
            <ProtectedRoute allowedRoles={['firm']}>
              <FirmDashboard />
            </ProtectedRoute>
          } />

          <Route path="/firm/students" element={
            <ProtectedRoute allowedRoles={['firm']}>
              <BrowseStudents />
            </ProtectedRoute>
          } />

          <Route path="/students/:id" element={
            <ProtectedRoute allowedRoles={['firm', 'admin']}>
              <StudentProfile />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPanel />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
