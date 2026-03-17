import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  Users, Building2, Briefcase, TrendingUp, CheckCircle, X, Eye,
  ToggleLeft, ToggleRight, BarChart2, Activity, Shield
} from 'lucide-react'

const MOCK_STATS = {
  total_students: 2547, pending_students: 12, total_firms: 834, pending_firms: 5,
  total_listings: 1203, active_listings: 487, total_applications: 8432, selected_placements: 1920,
}

const MOCK_USERS = [
  { id: '1', email: 'arjun.sharma@demo.com', user_type: 'student', is_approved: 1, created_at: '2024-03-10' },
  { id: '2', email: 'priya.patel@demo.com', user_type: 'student', is_approved: 1, created_at: '2024-03-09' },
  { id: '3', email: 'deloitteindia@demo.com', user_type: 'firm', is_approved: 1, created_at: '2024-03-08' },
  { id: '4', email: 'newstudent@gmail.com', user_type: 'student', is_approved: 0, created_at: '2024-03-15' },
  { id: '5', email: 'newfirm@example.com', user_type: 'firm', is_approved: 0, created_at: '2024-03-14' },
]

const MOCK_LISTINGS = [
  { id: '1', title: 'Statutory Audit Article', firm_name: 'Deloitte India', city: 'Mumbai', is_active: 1, created_at: '2024-03-10' },
  { id: '2', title: 'Tax Article', firm_name: 'KPMG India', city: 'Bengaluru', is_active: 1, created_at: '2024-03-08' },
  { id: '3', title: 'GST Article', firm_name: 'Agarwal & Co.', city: 'Jaipur', is_active: 0, created_at: '2024-03-05' },
]

const TABS = ['overview', 'users', 'listings', 'applications']

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(MOCK_STATS)
  const [users, setUsers] = useState(MOCK_USERS)
  const [listings, setListings] = useState(MOCK_LISTINGS)
  const [userFilter, setUserFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStats()
    fetchUsers()
    fetchListings()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats')
      setStats(res.data)
    } catch { }
  }

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/admin/users')
      if (res.data.users?.length > 0) setUsers(res.data.users)
    } catch { }
  }

  const fetchListings = async () => {
    try {
      const res = await axios.get('/api/admin/listings')
      if (res.data.listings?.length > 0) setListings(res.data.listings)
    } catch { }
  }

  const approveUser = async (userId, approved) => {
    try {
      await axios.put(`/api/admin/users/${userId}/approve`, { is_approved: approved })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_approved: approved ? 1 : 0 } : u))
      toast.success(`User ${approved ? 'approved' : 'rejected'}`)
    } catch {
      toast.error('Failed to update user')
    }
  }

  const toggleListing = async (listingId) => {
    try {
      await axios.put(`/api/admin/listings/${listingId}/toggle`)
      setListings(prev => prev.map(l => l.id === listingId ? { ...l, is_active: l.is_active ? 0 : 1 } : l))
      toast.success('Listing status updated')
    } catch {
      toast.error('Failed to toggle')
    }
  }

  const filteredUsers = userFilter === 'all' ? users
    : userFilter === 'pending' ? users.filter(u => !u.is_approved)
    : users.filter(u => u.user_type === userFilter)

  const pendingCount = users.filter(u => !u.is_approved).length

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="bg-navy-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold-500 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-navy-900" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Admin Panel</h1>
              <p className="text-gray-300 text-sm">CA Articleship Connect Management</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-100 mb-6 overflow-x-auto">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-lg font-semibold text-sm capitalize whitespace-nowrap transition-all flex-shrink-0 ${activeTab === tab ? 'bg-navy-900 text-white' : 'text-gray-500 hover:text-gray-800'}`}>
              {tab}
              {tab === 'users' && pendingCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Students', value: stats.total_students?.toLocaleString(), icon: Users, color: 'bg-blue-50 text-blue-600', pending: stats.pending_students },
                { label: 'CA Firms', value: stats.total_firms?.toLocaleString(), icon: Building2, color: 'bg-purple-50 text-purple-600', pending: stats.pending_firms },
                { label: 'Active Listings', value: stats.active_listings?.toLocaleString(), icon: Briefcase, color: 'bg-green-50 text-green-600', sub: `${stats.total_listings?.toLocaleString()} total` },
                { label: 'Placements', value: stats.selected_placements?.toLocaleString(), icon: TrendingUp, color: 'bg-gold-50 text-gold-600', sub: `${stats.total_applications?.toLocaleString()} applications` },
              ].map(({ label, value, icon: Icon, color, pending, sub }) => (
                <div key={label} className="card p-5">
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-navy-900">{value}</div>
                  <div className="text-sm text-gray-500 font-medium">{label}</div>
                  {pending > 0 && (
                    <div className="mt-2 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg inline-block">
                      {pending} pending approval
                    </div>
                  )}
                  {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
                </div>
              ))}
            </div>

            {/* Quick actions */}
            {pendingCount > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-amber-800">Pending Approvals</p>
                  <p className="text-sm text-amber-700">{pendingCount} user(s) waiting for approval</p>
                </div>
                <button onClick={() => setActiveTab('users')} className="bg-amber-500 text-white font-semibold px-4 py-2 rounded-xl text-sm hover:bg-amber-600 transition-colors">
                  Review Now
                </button>
              </div>
            )}

            {/* Platform metrics */}
            <div className="card p-6">
              <h2 className="font-bold text-navy-900 mb-4">Platform Metrics</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                {[
                  ['Placement Rate', `${Math.round((stats.selected_placements / stats.total_applications) * 100) || 0}%`],
                  ['Avg Applications/Listing', Math.round(stats.total_applications / stats.total_listings) || 0],
                  ['Active Listings Rate', `${Math.round((stats.active_listings / stats.total_listings) * 100) || 0}%`],
                  ['Student/Firm Ratio', `${Math.round(stats.total_students / stats.total_firms) || 0}:1`],
                  ['Total Applications', stats.total_applications?.toLocaleString()],
                  ['Total Registered', (stats.total_students + stats.total_firms)?.toLocaleString()],
                ].map(([k, v]) => (
                  <div key={k} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-gray-400 text-xs font-medium">{k}</p>
                    <p className="font-bold text-navy-900 text-xl mt-1">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="font-bold text-navy-900 text-xl">User Management</h2>
              <div className="flex gap-2">
                {['all', 'student', 'firm', 'pending'].map(f => (
                  <button key={f} onClick={() => setUserFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${userFilter === f ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-navy-300'}`}>
                    {f}
                    {f === 'pending' && pendingCount > 0 && ` (${pendingCount})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Email', 'Type', 'Status', 'Registered', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-navy-100 rounded-lg flex items-center justify-center text-navy-900 font-bold text-sm">
                            {user.email[0].toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-800 truncate max-w-[200px]">{user.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs capitalize ${user.user_type === 'student' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                          {user.user_type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${user.is_approved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {user.is_approved ? '✓ Approved' : '⏳ Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(user.created_at).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {!user.is_approved && (
                            <button onClick={() => approveUser(user.id, true)} className="flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-lg transition-colors">
                              <CheckCircle className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}
                          {user.is_approved ? (
                            <button onClick={() => approveUser(user.id, false)} className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors">
                              <X className="w-3.5 h-3.5" /> Revoke
                            </button>
                          ) : (
                            <button onClick={() => approveUser(user.id, false)} className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors">
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LISTINGS */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            <h2 className="font-bold text-navy-900 text-xl">Listing Management</h2>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Listing', 'Firm', 'City', 'Status', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {listings.map(listing => (
                    <tr key={listing.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-navy-900">{listing.title}</td>
                      <td className="px-4 py-3 text-gray-600">{listing.firm_name}</td>
                      <td className="px-4 py-3 text-gray-500">{listing.city}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${listing.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {listing.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(listing.created_at).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleListing(listing.id)}
                          className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors ${listing.is_active ? 'text-red-600 bg-red-50 hover:bg-red-100' : 'text-green-600 bg-green-50 hover:bg-green-100'}`}>
                          {listing.is_active ? <><ToggleRight className="w-3.5 h-3.5" /> Deactivate</> : <><ToggleLeft className="w-3.5 h-3.5" /> Activate</>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {activeTab === 'applications' && (
          <div className="space-y-4">
            <h2 className="font-bold text-navy-900 text-xl">Application Overview</h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {['applied', 'viewed', 'shortlisted', 'interview', 'selected', 'rejected'].map(status => (
                <div key={status} className="card p-4 text-center">
                  <div className="text-xl font-bold text-navy-900">{Math.floor(Math.random() * 500) + 100}</div>
                  <div className="text-xs text-gray-500 capitalize mt-0.5">{status}</div>
                </div>
              ))}
            </div>
            <div className="card p-8 text-center">
              <Activity className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">Detailed application analytics coming soon</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
