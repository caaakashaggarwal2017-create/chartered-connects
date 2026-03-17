import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  GraduationCap, MapPin, FileText, Briefcase, Bell, ChevronRight,
  Upload, CheckCircle, Clock, XCircle, Eye, Star, Plus, Search,
  Building2, TrendingUp, AlertCircle
} from 'lucide-react'
import { APPLICATION_STATUSES, SKILLS, CA_LEVELS, STATES, CITIES_BY_STATE, LANGUAGES } from '../data/india'

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'profile', label: 'My Profile', icon: GraduationCap },
  { id: 'applications', label: 'Applications', icon: Briefcase },
  { id: 'resume', label: 'Resume', icon: FileText },
]

// Mock applications for demo
const MOCK_APPLICATIONS = [
  { id: '1', listing_title: 'Statutory Audit Article', firm_name: 'Deloitte India LLP', listing_city: 'Mumbai', status: 'shortlisted', applied_at: '2024-03-10', stipend_min: 2000, stipend_max: 3000, work_areas: ['Statutory Audit', 'Risk Advisory'] },
  { id: '2', listing_title: 'Tax Audit Article', firm_name: 'Grant Thornton India', listing_city: 'Delhi', status: 'viewed', applied_at: '2024-03-08', stipend_min: 1800, stipend_max: 2500, work_areas: ['Tax Audit', 'Direct Tax'] },
  { id: '3', listing_title: 'GST Compliance Article', firm_name: 'Agarwal & Co.', listing_city: 'Jaipur', status: 'applied', applied_at: '2024-03-05', stipend_min: 1000, stipend_max: 1500, work_areas: ['GST', 'ITR Filing'] },
  { id: '4', listing_title: 'Accounts Article', firm_name: 'Krishnamoorthy & Assoc.', listing_city: 'Chennai', status: 'rejected', applied_at: '2024-02-28', stipend_min: 1200, stipend_max: 1800, work_areas: ['Accounts', 'MIS'] },
]

export default function StudentDashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [applications, setApplications] = useState(MOCK_APPLICATIONS)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    about: '', available_from: '', preferred_cities: [],
    skills: [], languages: [], city: '', state: ''
  })
  const [cities, setCities] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (profile) {
      setProfileForm({
        about: profile.about || '',
        available_from: profile.available_from || '',
        preferred_cities: profile.preferred_cities || [],
        skills: profile.skills || [],
        languages: profile.languages || [],
        city: profile.city || '',
        state: profile.state || '',
      })
      if (profile.state) setCities(CITIES_BY_STATE[profile.state] || [])
    }
    fetchApplications()
  }, [profile])

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/api/students/me/applications')
      if (res.data.applications.length > 0) setApplications(res.data.applications)
    } catch { /* use mock data */ }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      await axios.put('/api/students/profile', profileForm)
      toast.success('Profile updated!')
      setEditingProfile(false)
    } catch {
      toast.error('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const toggleSkill = (skill) => {
    setProfileForm(f => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill]
    }))
  }

  const toggleLang = (lang) => {
    setProfileForm(f => ({
      ...f,
      languages: f.languages.includes(lang) ? f.languages.filter(l => l !== lang) : [...f.languages, lang]
    }))
  }

  const displayName = user?.display_name || profile?.full_name || user?.email?.split('@')[0] || 'Student'
  const stats = {
    applied: applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    selected: applications.filter(a => a.status === 'selected').length,
    total: applications.length,
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex-shrink-0 hidden md:flex flex-col p-4">
        {/* Profile card */}
        <div className="bg-navy-50 rounded-2xl p-4 mb-4">
          <div className="w-14 h-14 bg-navy-900 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-3">
            {displayName[0].toUpperCase()}
          </div>
          <h2 className="font-bold text-navy-900 text-sm leading-tight">{displayName}</h2>
          <p className="text-xs text-gray-500 mt-0.5">{profile?.ca_level || 'CA'} Student</p>
          <div className="flex items-center gap-1 mt-2">
            <MapPin className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500">{profile?.city || 'Location not set'}</span>
          </div>
          <div className={`mt-2 text-xs font-semibold px-2 py-0.5 rounded-full inline-block ${profile?.articleship_status === 'seeking' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {profile?.articleship_status === 'seeking' ? '● Seeking' : '● Placed'}
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id)}
              className={`sidebar-link w-full text-left ${activeSection === id ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4" /> {label}
              {id === 'applications' && applications.length > 0 && (
                <span className="ml-auto bg-navy-100 text-navy-700 text-xs px-1.5 py-0.5 rounded-full font-semibold">{applications.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-100">
          <Link to="/browse-firms" className="btn-primary w-full justify-center text-sm !py-2.5">
            <Search className="w-4 h-4" /> Browse Firms
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        {/* Mobile: section switcher */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 md:hidden">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-all ${activeSection === id ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="space-y-6 page-enter">
            <div>
              <h1 className="text-2xl font-bold text-navy-900">Welcome back, {displayName.split(' ')[0]}!</h1>
              <p className="text-gray-500 text-sm mt-1">Track your articleship applications and manage your profile.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Applied', value: stats.total, icon: Briefcase, color: 'text-blue-600 bg-blue-50' },
                { label: 'Shortlisted', value: stats.shortlisted, icon: Star, color: 'text-purple-600 bg-purple-50' },
                { label: 'Under Review', value: stats.applied, icon: Clock, color: 'text-yellow-600 bg-yellow-50' },
                { label: 'Selected', value: stats.selected, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-4">
                  <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-navy-900">{value}</div>
                  <div className="text-xs text-gray-500 font-medium">{label}</div>
                </div>
              ))}
            </div>

            {/* Profile completeness */}
            {!profile?.profile_complete && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-amber-800 text-sm">Complete your profile</p>
                  <p className="text-amber-700 text-xs mt-0.5">Add your skills, availability date, and preferred cities to get better matches.</p>
                </div>
                <button onClick={() => setActiveSection('profile')} className="text-xs font-semibold text-amber-700 hover:text-amber-900 bg-amber-100 px-3 py-1.5 rounded-lg flex-shrink-0">
                  Complete Now
                </button>
              </div>
            )}

            {/* Recent Applications */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-navy-900">Recent Applications</h2>
                <button onClick={() => setActiveSection('applications')} className="text-sm text-navy-700 font-semibold hover:text-gold-600 flex items-center gap-1">
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {applications.slice(0, 3).map(app => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE */}
        {activeSection === 'profile' && (
          <div className="space-y-6 page-enter">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-navy-900">My Profile</h1>
              <button onClick={() => setEditingProfile(!editingProfile)} className={editingProfile ? 'btn-outline text-sm !py-2' : 'btn-secondary text-sm !py-2'}>
                {editingProfile ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            <div className="card p-6 space-y-5">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Full Name', profile?.full_name || displayName],
                  ['ICAI Reg. No.', profile?.icai_reg_no || 'Not set'],
                  ['CA Level', profile?.ca_level || 'Not set'],
                  ['Phone', profile?.phone || 'Not set'],
                  ['Email', user?.email],
                  ['Location', `${profile?.city || '—'}, ${profile?.state || '—'}`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">{k}</p>
                    <p className="font-semibold text-navy-900 text-sm">{v}</p>
                  </div>
                ))}
              </div>

              {editingProfile && (
                <div className="space-y-4 border-t pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">State</label>
                      <select className="input-field" value={profileForm.state} onChange={e => { setProfileForm(f => ({...f, state: e.target.value, city: ''})); setCities(CITIES_BY_STATE[e.target.value] || []) }}>
                        <option value="">Select</option>
                        {STATES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">City</label>
                      <select className="input-field" value={profileForm.city} onChange={e => setProfileForm(f => ({...f, city: e.target.value}))}>
                        <option value="">Select</option>
                        {cities.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="label">Available From</label>
                    <input type="date" className="input-field" value={profileForm.available_from} onChange={e => setProfileForm(f => ({...f, available_from: e.target.value}))} />
                  </div>
                  <div>
                    <label className="label">About / Bio</label>
                    <textarea rows={3} className="input-field" placeholder="Tell firms about yourself..." value={profileForm.about} onChange={e => setProfileForm(f => ({...f, about: e.target.value}))} />
                  </div>
                  <div>
                    <label className="label">Skills</label>
                    <div className="flex flex-wrap gap-2">
                      {SKILLS.map(skill => (
                        <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${profileForm.skills.includes(skill) ? 'bg-navy-900 text-white border-navy-900' : 'border-gray-200 text-gray-600 hover:border-navy-300'}`}>
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label">Languages Known</label>
                    <div className="flex flex-wrap gap-2">
                      {['Hindi', 'English', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Punjabi'].map(lang => (
                        <button key={lang} type="button" onClick={() => toggleLang(lang)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${profileForm.languages.includes(lang) ? 'bg-navy-900 text-white border-navy-900' : 'border-gray-200 text-gray-600 hover:border-navy-300'}`}>
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button onClick={saveProfile} disabled={saving} className="btn-primary w-full justify-center">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

              {/* Skills display */}
              {!editingProfile && profile?.skills?.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-xs text-gray-400 font-medium mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map(s => <span key={s} className="badge-navy">{s}</span>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {activeSection === 'applications' && (
          <div className="space-y-4 page-enter">
            <h1 className="text-2xl font-bold text-navy-900">My Applications</h1>
            {applications.length === 0 ? (
              <div className="card p-12 text-center">
                <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="font-semibold text-gray-500">No applications yet</p>
                <p className="text-sm text-gray-400 mt-1">Browse firms and apply to get started</p>
                <Link to="/browse-firms" className="btn-primary mt-4 inline-flex">Browse Firms</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.map(app => <ApplicationCard key={app.id} app={app} expanded />)}
              </div>
            )}
          </div>
        )}

        {/* RESUME */}
        {activeSection === 'resume' && (
          <div className="space-y-6 page-enter">
            <h1 className="text-2xl font-bold text-navy-900">Resume</h1>
            <div className="card p-8 text-center">
              {profile?.resume_url ? (
                <div>
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-navy-900">Resume Uploaded</p>
                  <p className="text-sm text-gray-500 mt-1">{profile.resume_filename}</p>
                  <div className="flex items-center justify-center gap-3 mt-4">
                    <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm !py-2">
                      <Eye className="w-4 h-4" /> View Resume
                    </a>
                    <label className="btn-secondary text-sm !py-2 cursor-pointer">
                      <Upload className="w-4 h-4" /> Update Resume
                      <input type="file" className="hidden" accept=".pdf" onChange={handleResumeUpload} />
                    </label>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="font-semibold text-navy-900">No resume uploaded</p>
                  <p className="text-sm text-gray-500 mt-1 mb-4">Upload your CV in PDF format (max 5MB)</p>
                  <label className="btn-primary cursor-pointer inline-flex">
                    <Upload className="w-4 h-4" /> Upload Resume (PDF)
                    <input type="file" className="hidden" accept=".pdf" onChange={handleResumeUpload} />
                  </label>
                </div>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="font-semibold text-blue-800 text-sm mb-2">Resume Tips for CA Students</p>
              <ul className="text-xs text-blue-700 space-y-1.5">
                {['Include your ICAI registration number prominently', 'List all CA subjects cleared with marks/grades', 'Mention practical skills: Tally, GST, Excel, etc.', 'Keep it to 1-2 pages maximum', 'Include languages known and city preference'].map(tip => (
                  <li key={tip} className="flex items-start gap-1.5"><CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function ApplicationCard({ app, expanded = false }) {
  const statusInfo = APPLICATION_STATUSES[app.status] || { label: app.status, color: 'bg-gray-100 text-gray-700' }

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-navy-900 text-sm truncate">{app.listing_title}</h3>
            <span className={`badge text-xs ${statusInfo.color}`}>{statusInfo.label}</span>
          </div>
          <p className="text-sm text-gray-600 mt-0.5 font-medium">{app.firm_name}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{app.listing_city}</span>
            {app.stipend_max > 0 && <span>₹{app.stipend_min?.toLocaleString()}–{app.stipend_max?.toLocaleString()}/mo</span>}
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(app.applied_at).toLocaleDateString('en-IN')}</span>
          </div>
          {expanded && app.work_areas?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {app.work_areas.map(area => <span key={area} className="badge-navy text-xs">{area}</span>)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

async function handleResumeUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const formData = new FormData()
  formData.append('resume', file)
  try {
    await axios.post('/api/students/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    toast.success('Resume uploaded!')
    window.location.reload()
  } catch {
    toast.error('Upload failed. Ensure file is PDF under 5MB.')
  }
}
