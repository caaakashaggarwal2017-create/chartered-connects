import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  Building2, Users, Briefcase, Plus, TrendingUp, MapPin, Clock,
  ChevronRight, Eye, Check, X, Star, MessageSquare, ToggleLeft,
  ToggleRight, Edit2, Trash2, AlertCircle
} from 'lucide-react'
import { WORK_AREAS, CA_LEVELS, STATES, CITIES_BY_STATE, APPLICATION_STATUSES } from '../data/india'

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'listings', label: 'My Listings', icon: Briefcase },
  { id: 'applications', label: 'Applications', icon: Users },
  { id: 'shortlists', label: 'Shortlisted', icon: Star },
]

// Mock data
const MOCK_LISTINGS = [
  { id: '1', title: 'Statutory Audit Article', vacancies: 3, required_level: 'Intermediate', city: 'Mumbai', state: 'Maharashtra', stipend_min: 2000, stipend_max: 3000, work_areas: ['Statutory Audit', 'Risk'], is_active: 1, total_applications: 12, shortlisted_count: 3, created_at: '2024-03-01' },
  { id: '2', title: 'Tax Article (Final Level)', vacancies: 2, required_level: 'Final', city: 'Mumbai', state: 'Maharashtra', stipend_min: 2500, stipend_max: 3500, work_areas: ['Direct Tax', 'Tax Audit'], is_active: 1, total_applications: 8, shortlisted_count: 2, created_at: '2024-02-20' },
]

const MOCK_APPLICATIONS = [
  { id: '1', full_name: 'Arjun Sharma', student_city: 'Mumbai', ca_level: 'Intermediate', skills: ['Tally', 'GST', 'Audit'], listing_title: 'Statutory Audit Article', status: 'applied', applied_at: '2024-03-10' },
  { id: '2', full_name: 'Priya Patel', student_city: 'Pune', ca_level: 'Final', skills: ['Direct Tax', 'MIS', 'Excel'], listing_title: 'Tax Article', status: 'shortlisted', applied_at: '2024-03-08' },
  { id: '3', full_name: 'Rohit Gupta', student_city: 'Mumbai', ca_level: 'Intermediate', skills: ['GST', 'Tally', 'Accounts'], listing_title: 'Statutory Audit Article', status: 'viewed', applied_at: '2024-03-07' },
]

export default function FirmDashboard() {
  const { user, profile } = useAuth()
  const [activeSection, setActiveSection] = useState('overview')
  const [listings, setListings] = useState(MOCK_LISTINGS)
  const [applications, setApplications] = useState(MOCK_APPLICATIONS)
  const [shortlists, setShortlists] = useState([])
  const [showNewListing, setShowNewListing] = useState(false)
  const [savingListing, setSavingListing] = useState(false)
  const [cities, setCities] = useState([])

  const [newListing, setNewListing] = useState({
    title: '', vacancies: 1, work_areas: [], required_level: 'Any',
    stipend_min: 1000, stipend_max: 2000, city: '', state: '',
    description: '', requirements: '', start_date: ''
  })

  useEffect(() => {
    fetchListings()
    fetchApplications()
  }, [])

  const fetchListings = async () => {
    try {
      const res = await axios.get('/api/listings/firm/mine')
      if (res.data.listings?.length > 0) setListings(res.data.listings)
    } catch { }
  }

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/api/firms/me/applications')
      if (res.data.applications?.length > 0) setApplications(res.data.applications)
    } catch { }
  }

  const createListing = async (e) => {
    e.preventDefault()
    if (!newListing.title || !newListing.city) { toast.error('Title and city are required'); return }
    setSavingListing(true)
    try {
      await axios.post('/api/listings', newListing)
      toast.success('Listing created successfully!')
      setShowNewListing(false)
      fetchListings()
      setNewListing({ title: '', vacancies: 1, work_areas: [], required_level: 'Any', stipend_min: 1000, stipend_max: 2000, city: '', state: '', description: '', requirements: '', start_date: '' })
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create listing')
    } finally {
      setSavingListing(false)
    }
  }

  const updateAppStatus = async (appId, status) => {
    try {
      await axios.put(`/api/firms/applications/${appId}/status`, { status })
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a))
      toast.success(`Application ${status}`)
    } catch {
      toast.error('Failed to update status')
    }
  }

  const toggleWorkArea = (area) => {
    setNewListing(f => ({
      ...f,
      work_areas: f.work_areas.includes(area) ? f.work_areas.filter(a => a !== area) : [...f.work_areas, area]
    }))
  }

  const displayName = profile?.firm_name || user?.display_name || 'Firm'
  const stats = {
    total_listings: listings.length,
    active_listings: listings.filter(l => l.is_active).length,
    total_apps: applications.length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex-shrink-0 hidden md:flex flex-col p-4">
        <div className="bg-navy-50 rounded-2xl p-4 mb-4">
          <div className="w-14 h-14 bg-navy-900 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-3">
            {displayName[0].toUpperCase()}
          </div>
          <h2 className="font-bold text-navy-900 text-sm leading-tight">{displayName}</h2>
          <p className="text-xs text-gray-500 mt-0.5">{profile?.firm_size || 'CA Firm'}</p>
          <div className="flex items-center gap-1 mt-2">
            <MapPin className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500">{profile?.city || 'Location not set'}</span>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveSection(id)} className={`sidebar-link w-full text-left ${activeSection === id ? 'active' : ''}`}>
              <Icon className="w-4 h-4" /> {label}
              {id === 'applications' && applications.length > 0 && (
                <span className="ml-auto bg-navy-100 text-navy-700 text-xs px-1.5 py-0.5 rounded-full font-semibold">{applications.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-100">
          <Link to="/firm/students" className="btn-secondary w-full justify-center text-sm !py-2.5">
            <Users className="w-4 h-4" /> Browse Students
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 md:hidden">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveSection(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex-shrink-0 ${activeSection === id ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="space-y-6 page-enter">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-navy-900">Welcome, {displayName.split(' ')[0]}!</h1>
                <p className="text-gray-500 text-sm mt-1">Manage your listings and find the best articles.</p>
              </div>
              <button onClick={() => { setActiveSection('listings'); setShowNewListing(true) }} className="btn-primary text-sm !py-2.5">
                <Plus className="w-4 h-4" /> New Listing
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Active Listings', value: stats.active_listings, icon: Briefcase, color: 'text-blue-600 bg-blue-50' },
                { label: 'Total Applications', value: stats.total_apps, icon: Users, color: 'text-purple-600 bg-purple-50' },
                { label: 'Shortlisted', value: stats.shortlisted, icon: Star, color: 'text-gold-600 bg-gold-50' },
                { label: 'Total Listings', value: stats.total_listings, icon: TrendingUp, color: 'text-green-600 bg-green-50' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-4">
                  <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center mb-3`}><Icon className="w-5 h-5" /></div>
                  <div className="text-2xl font-bold text-navy-900">{value}</div>
                  <div className="text-xs text-gray-500 font-medium">{label}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Recent Applications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-navy-900">Recent Applications</h2>
                  <button onClick={() => setActiveSection('applications')} className="text-sm text-navy-700 font-semibold hover:text-gold-600 flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2">
                  {applications.slice(0, 3).map(app => (
                    <div key={app.id} className="card p-3 flex items-center gap-3">
                      <div className="w-9 h-9 bg-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {app.full_name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-navy-900 truncate">{app.full_name}</p>
                        <p className="text-xs text-gray-500">{app.ca_level} · {app.listing_title}</p>
                      </div>
                      <span className={`badge text-xs ${APPLICATION_STATUSES[app.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                        {APPLICATION_STATUSES[app.status]?.label || app.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Listings */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-navy-900">Active Listings</h2>
                  <button onClick={() => setActiveSection('listings')} className="text-sm text-navy-700 font-semibold hover:text-gold-600 flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
                </div>
                <div className="space-y-2">
                  {listings.filter(l => l.is_active).slice(0, 3).map(l => (
                    <div key={l.id} className="card p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-navy-900">{l.title}</p>
                          <p className="text-xs text-gray-500">{l.required_level} · {l.vacancies} vacancies · ₹{l.stipend_min?.toLocaleString()}–{l.stipend_max?.toLocaleString()}/mo</p>
                        </div>
                        <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full flex-shrink-0">{l.total_applications} apps</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LISTINGS */}
        {activeSection === 'listings' && (
          <div className="space-y-4 page-enter">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-navy-900">My Listings</h1>
              <button onClick={() => setShowNewListing(!showNewListing)} className="btn-primary text-sm !py-2.5">
                <Plus className="w-4 h-4" /> {showNewListing ? 'Cancel' : 'New Listing'}
              </button>
            </div>

            {/* New Listing Form */}
            {showNewListing && (
              <div className="card p-6">
                <h2 className="font-bold text-navy-900 mb-4">Create New Listing</h2>
                <form onSubmit={createListing} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="label">Listing Title <span className="text-red-500">*</span></label>
                      <input type="text" className="input-field" placeholder="e.g. Statutory Audit Article" value={newListing.title} onChange={e => setNewListing(f => ({...f, title: e.target.value}))} required />
                    </div>
                    <div>
                      <label className="label">Vacancies</label>
                      <input type="number" min="1" max="20" className="input-field" value={newListing.vacancies} onChange={e => setNewListing(f => ({...f, vacancies: parseInt(e.target.value)}))} />
                    </div>
                    <div>
                      <label className="label">Required CA Level</label>
                      <select className="input-field" value={newListing.required_level} onChange={e => setNewListing(f => ({...f, required_level: e.target.value}))}>
                        <option value="Any">Any Level</option>
                        {CA_LEVELS.map(l => <option key={l}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Stipend Min (₹/month)</label>
                      <input type="number" step="500" className="input-field" value={newListing.stipend_min} onChange={e => setNewListing(f => ({...f, stipend_min: parseInt(e.target.value)}))} />
                    </div>
                    <div>
                      <label className="label">Stipend Max (₹/month)</label>
                      <input type="number" step="500" className="input-field" value={newListing.stipend_max} onChange={e => setNewListing(f => ({...f, stipend_max: parseInt(e.target.value)}))} />
                    </div>
                    <div>
                      <label className="label">State <span className="text-red-500">*</span></label>
                      <select className="input-field" value={newListing.state} onChange={e => { setNewListing(f => ({...f, state: e.target.value, city: ''})); setCities(CITIES_BY_STATE[e.target.value] || []) }}>
                        <option value="">Select State</option>
                        {STATES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">City <span className="text-red-500">*</span></label>
                      <select className="input-field" value={newListing.city} onChange={e => setNewListing(f => ({...f, city: e.target.value}))} disabled={!newListing.state}>
                        <option value="">Select City</option>
                        {cities.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Start Date</label>
                      <input type="date" className="input-field" value={newListing.start_date} onChange={e => setNewListing(f => ({...f, start_date: e.target.value}))} />
                    </div>
                  </div>
                  <div>
                    <label className="label">Work Areas</label>
                    <div className="flex flex-wrap gap-2">
                      {WORK_AREAS.map(area => (
                        <button key={area} type="button" onClick={() => toggleWorkArea(area)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${newListing.work_areas.includes(area) ? 'bg-navy-900 text-white border-navy-900' : 'border-gray-200 text-gray-600 hover:border-navy-300'}`}>
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea rows={3} className="input-field" placeholder="Describe the role and what the article will learn..." value={newListing.description} onChange={e => setNewListing(f => ({...f, description: e.target.value}))} />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={savingListing} className="btn-primary flex-1 justify-center">
                      {savingListing ? 'Creating...' : 'Create Listing'}
                    </button>
                    <button type="button" onClick={() => setShowNewListing(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Listings */}
            <div className="space-y-3">
              {listings.map(listing => (
                <div key={listing.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-navy-900">{listing.title}</h3>
                        <span className={`badge text-xs ${listing.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {listing.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                        <span>{listing.required_level} Level</span>
                        <span>·</span>
                        <span>{listing.vacancies} vacancies</span>
                        <span>·</span>
                        <span>₹{listing.stipend_min?.toLocaleString()}–{listing.stipend_max?.toLocaleString()}/mo</span>
                        <span>·</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{listing.city}</span>
                      </div>
                      {listing.work_areas?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {listing.work_areas.map(a => <span key={a} className="badge-navy text-xs">{a}</span>)}
                        </div>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-navy-900">{listing.total_applications || 0}</div>
                      <div className="text-xs text-gray-400">applications</div>
                      <div className="text-sm font-semibold text-purple-600 mt-1">{listing.shortlisted_count || 0} shortlisted</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {activeSection === 'applications' && (
          <div className="space-y-4 page-enter">
            <h1 className="text-2xl font-bold text-navy-900">Applications Received</h1>
            <div className="space-y-3">
              {applications.map(app => (
                <div key={app.id} className="card p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                      {app.full_name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-navy-900">{app.full_name}</h3>
                        <span className={`badge text-xs ${APPLICATION_STATUSES[app.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                          {APPLICATION_STATUSES[app.status]?.label || app.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{app.ca_level} · Applied for: {app.listing_title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span className="text-xs text-gray-400">{app.student_city}</span>
                      </div>
                      {app.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {app.skills.slice(0, 4).map(s => <span key={s} className="badge-navy text-xs">{s}</span>)}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {app.status === 'applied' || app.status === 'viewed' ? (
                        <>
                          <button onClick={() => updateAppStatus(app.id, 'shortlisted')} className="flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors">
                            <Check className="w-3.5 h-3.5" /> Shortlist
                          </button>
                          <button onClick={() => updateAppStatus(app.id, 'rejected')} className="flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      ) : app.status === 'shortlisted' ? (
                        <button onClick={() => updateAppStatus(app.id, 'selected')} className="flex items-center gap-1 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors">
                          <Star className="w-3.5 h-3.5" /> Select
                        </button>
                      ) : null}
                      {app.resume_url && (
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-navy-700 bg-navy-50 hover:bg-navy-100 px-3 py-1.5 rounded-lg transition-colors">
                          <Eye className="w-3.5 h-3.5" /> Resume
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SHORTLISTS */}
        {activeSection === 'shortlists' && (
          <div className="space-y-4 page-enter">
            <h1 className="text-2xl font-bold text-navy-900">Shortlisted Students</h1>
            {shortlists.length === 0 ? (
              <div className="card p-12 text-center">
                <Star className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="font-semibold text-gray-500">No students shortlisted yet</p>
                <p className="text-sm text-gray-400 mt-1">Browse student profiles and shortlist promising candidates</p>
                <Link to="/firm/students" className="btn-primary mt-4 inline-flex">Browse Students</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {shortlists.map(s => (
                  <div key={s.id} className="card p-4">
                    <p className="font-bold">{s.full_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
