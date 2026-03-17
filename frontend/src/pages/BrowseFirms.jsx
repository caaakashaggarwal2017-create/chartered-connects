import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Search, MapPin, Building2, Filter, X, ChevronRight, Briefcase, Users, Star } from 'lucide-react'
import { STATES, CITIES_BY_STATE, WORK_AREAS, FIRM_SIZES, CA_LEVELS, STIPEND_RANGES } from '../data/india'

// Rich mock listings
const MOCK_LISTINGS = [
  {
    id: '1', title: 'Statutory Audit Article', firm_name: 'Deloitte India LLP', firm_size: 'Big4',
    city: 'Mumbai', state: 'Maharashtra', vacancies: 4, required_level: 'Intermediate',
    stipend_min: 2000, stipend_max: 3000, work_areas: ['Statutory Audit', 'Risk Advisory', 'IFRS'],
    description: 'Join our dynamic audit team working on Fortune 500 clients. Gain exposure to international standards and best practices.',
    created_at: '2024-03-10', is_active: 1
  },
  {
    id: '2', title: 'Tax Article (Final Level)', firm_name: 'KPMG India', firm_size: 'Big4',
    city: 'Bengaluru', state: 'Karnataka', vacancies: 3, required_level: 'Final',
    stipend_min: 2500, stipend_max: 3500, work_areas: ['Direct Tax', 'Tax Advisory', 'Transfer Pricing'],
    description: 'Work on complex tax structuring and advisory assignments for large corporates.',
    created_at: '2024-03-08', is_active: 1
  },
  {
    id: '3', title: 'Audit & Advisory Article', firm_name: 'Grant Thornton India', firm_size: 'Mid-size',
    city: 'Delhi', state: 'Delhi', vacancies: 5, required_level: 'Any',
    stipend_min: 1800, stipend_max: 2500, work_areas: ['Statutory Audit', 'Business Advisory', 'Due Diligence'],
    description: 'Comprehensive exposure across audit, advisory and transaction services.',
    created_at: '2024-03-07', is_active: 1
  },
  {
    id: '4', title: 'Tax & Compliance Article', firm_name: 'Mahajan & Aibara', firm_size: 'Mid-size',
    city: 'Mumbai', state: 'Maharashtra', vacancies: 2, required_level: 'Intermediate',
    stipend_min: 1500, stipend_max: 2200, work_areas: ['Direct Tax', 'Statutory Audit'],
    description: 'Established firm with 40+ years of experience. Great learning environment for motivated students.',
    created_at: '2024-03-05', is_active: 1
  },
  {
    id: '5', title: 'GST & Accounts Article', firm_name: 'Agarwal & Co.', firm_size: 'Small',
    city: 'Jaipur', state: 'Rajasthan', vacancies: 1, required_level: 'Intermediate',
    stipend_min: 1000, stipend_max: 1500, work_areas: ['GST Compliance', 'ITR Filing', 'Accounts & MIS'],
    description: 'Small firm with personalized mentoring. Ideal for students wanting hands-on experience.',
    created_at: '2024-03-04', is_active: 1
  },
  {
    id: '6', title: 'Audit Article', firm_name: 'MSKA & Associates', firm_size: 'Mid-size',
    city: 'Pune', state: 'Maharashtra', vacancies: 3, required_level: 'Any',
    stipend_min: 1500, stipend_max: 2000, work_areas: ['Statutory Audit', 'GST Compliance', 'Direct Tax'],
    description: 'Well-regarded mid-size firm with strong practice in audit and tax compliance.',
    created_at: '2024-03-03', is_active: 1
  },
  {
    id: '7', title: 'Tax & ITR Article', firm_name: 'P.C. Bindal & Co.', firm_size: 'Small',
    city: 'Delhi', state: 'Delhi', vacancies: 2, required_level: 'Foundation',
    stipend_min: 1000, stipend_max: 1500, work_areas: ['ITR Filing', 'GST Compliance', 'Company Law'],
    description: 'Learn compliance, ITR filing, and direct tax with experienced CAs.',
    created_at: '2024-03-02', is_active: 1
  },
  {
    id: '8', title: 'Statutory & Tax Audit Article', firm_name: 'Lodha & Co.', firm_size: 'Mid-size',
    city: 'Kolkata', state: 'West Bengal', vacancies: 4, required_level: 'Intermediate',
    stipend_min: 1600, stipend_max: 2200, work_areas: ['Statutory Audit', 'Tax Audit'],
    description: 'One of the most respected firms in Eastern India with diverse client base.',
    created_at: '2024-03-01', is_active: 1
  },
]

export default function BrowseFirms() {
  const [searchParams] = useSearchParams()
  const { user, isStudent } = useAuth()
  const navigate = useNavigate()

  const [listings, setListings] = useState(MOCK_LISTINGS)
  const [filtered, setFiltered] = useState(MOCK_LISTINGS)
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [cities, setCities] = useState([])
  const [applyingId, setApplyingId] = useState(null)
  const [coverNote, setCoverNote] = useState('')
  const [showApplyModal, setShowApplyModal] = useState(null)

  const [filters, setFilters] = useState({
    search: '',
    state: searchParams.get('state') || '',
    city: searchParams.get('city') || '',
    required_level: '',
    firm_size: '',
    work_area: '',
    stipend_min: '',
  })

  useEffect(() => {
    fetchListings()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filters, listings])

  const fetchListings = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/listings', { params: { limit: 50 } })
      if (res.data.listings?.length > 0) setListings(res.data.listings)
    } catch { } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let result = [...listings]
    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(l =>
        l.firm_name?.toLowerCase().includes(q) ||
        l.title?.toLowerCase().includes(q) ||
        l.city?.toLowerCase().includes(q) ||
        l.work_areas?.some(a => a.toLowerCase().includes(q))
      )
    }
    if (filters.state) result = result.filter(l => l.state === filters.state)
    if (filters.city) result = result.filter(l => l.city === filters.city)
    if (filters.required_level) result = result.filter(l => l.required_level === filters.required_level || l.required_level === 'Any')
    if (filters.firm_size) result = result.filter(l => l.firm_size === filters.firm_size)
    if (filters.work_area) result = result.filter(l => l.work_areas?.includes(filters.work_area))
    if (filters.stipend_min) result = result.filter(l => l.stipend_max >= parseInt(filters.stipend_min))
    setFiltered(result)
  }

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  const handleApply = async () => {
    if (!user) { navigate('/login/student'); return }
    if (!isStudent) { toast.error('Only students can apply to listings'); return }
    setApplyingId(showApplyModal.id)
    try {
      await axios.post(`/api/listings/${showApplyModal.id}/apply`, { cover_note: coverNote })
      toast.success('Application submitted!')
      setShowApplyModal(null)
      setCoverNote('')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply')
    } finally {
      setApplyingId(null)
    }
  }

  const activeFilters = Object.entries(filters).filter(([k, v]) => k !== 'search' && v).length

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      {/* Header */}
      <div className="bg-navy-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Browse Articleship Openings</h1>
          <p className="text-gray-300">Find the perfect firm for your 3-year articleship journey</p>
          <div className="mt-6 flex gap-3">
            <div className="flex-1 relative max-w-xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by firm, city, or work area..."
                value={filters.search}
                onChange={e => setFilter('search', e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white text-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${showFilters ? 'bg-gold-500 text-navy-900' : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'}`}
            >
              <Filter className="w-4 h-4" /> Filters {activeFilters > 0 && <span className="bg-gold-500 text-navy-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{activeFilters}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters Panel */}
        {showFilters && (
          <div className="card p-5 mb-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-navy-900">Filters</h2>
              <button onClick={() => setFilters({ search: filters.search, state: '', city: '', required_level: '', firm_size: '', work_area: '', stipend_min: '' })}
                className="text-sm text-red-500 font-semibold hover:text-red-700">Clear All</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="label text-xs">State</label>
                <select className="input-field text-sm !py-2" value={filters.state} onChange={e => { setFilter('state', e.target.value); setFilter('city', ''); setCities(CITIES_BY_STATE[e.target.value] || []) }}>
                  <option value="">All States</option>
                  {STATES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">City</label>
                <select className="input-field text-sm !py-2" value={filters.city} onChange={e => setFilter('city', e.target.value)} disabled={!filters.state}>
                  <option value="">All Cities</option>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">CA Level</label>
                <select className="input-field text-sm !py-2" value={filters.required_level} onChange={e => setFilter('required_level', e.target.value)}>
                  <option value="">Any Level</option>
                  {CA_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">Firm Size</label>
                <select className="input-field text-sm !py-2" value={filters.firm_size} onChange={e => setFilter('firm_size', e.target.value)}>
                  <option value="">Any Size</option>
                  {FIRM_SIZES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">Work Area</label>
                <select className="input-field text-sm !py-2" value={filters.work_area} onChange={e => setFilter('work_area', e.target.value)}>
                  <option value="">Any Area</option>
                  {WORK_AREAS.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">Min Stipend</label>
                <select className="input-field text-sm !py-2" value={filters.stipend_min} onChange={e => setFilter('stipend_min', e.target.value)}>
                  {STIPEND_RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500 font-medium">
            <span className="font-bold text-navy-900">{filtered.length}</span> listings found
          </p>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
                <div className="h-3 bg-gray-100 rounded mb-4 w-1/2" />
                <div className="h-3 bg-gray-100 rounded mb-2" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="font-semibold text-gray-500">No listings match your filters</p>
            <button onClick={() => setFilters({ search: '', state: '', city: '', required_level: '', firm_size: '', work_area: '', stipend_min: '' })} className="text-navy-700 font-semibold text-sm mt-2 hover:text-gold-600">Clear filters</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(listing => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onApply={() => {
                  if (!user || !isStudent) { navigate(user ? '/' : '/login/student'); return }
                  setShowApplyModal(listing)
                }}
                isStudent={isStudent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-bold text-navy-900">Apply to {showApplyModal.firm_name}</h2>
                <p className="text-sm text-gray-500">{showApplyModal.title}</p>
              </div>
              <button onClick={() => setShowApplyModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="label">Cover Note (Optional)</label>
              <textarea
                rows={4}
                className="input-field"
                placeholder="Tell the firm why you're a great fit..."
                value={coverNote}
                onChange={e => setCoverNote(e.target.value)}
              />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleApply} disabled={!!applyingId} className="btn-primary flex-1 justify-center">
                {applyingId === showApplyModal.id ? 'Submitting...' : 'Submit Application'}
              </button>
              <button onClick={() => setShowApplyModal(null)} className="btn-outline flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ListingCard({ listing, onApply, isStudent }) {
  const sizeColor = listing.firm_size === 'Big4' ? 'bg-gold-100 text-gold-800' : listing.firm_size === 'Mid-size' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'

  return (
    <div className="card p-5 flex flex-col hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
          {listing.firm_name?.[0]}
        </div>
        <span className={`badge text-xs ${sizeColor}`}>{listing.firm_size}</span>
      </div>

      <h3 className="font-bold text-navy-900 text-base leading-tight mb-1">{listing.title}</h3>
      <p className="text-sm font-semibold text-gray-600 mb-2">{listing.firm_name}</p>

      <div className="flex items-center gap-1 text-gray-400 text-xs mb-3">
        <MapPin className="w-3.5 h-3.5" /> {listing.city}, {listing.state}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {listing.work_areas?.slice(0, 3).map(area => (
          <span key={area} className="badge-navy text-xs">{area}</span>
        ))}
      </div>

      <div className="mt-auto">
        <div className="flex items-center justify-between text-sm py-3 border-t border-gray-100">
          <div>
            <span className="font-bold text-navy-900">₹{listing.stipend_min?.toLocaleString()}</span>
            {listing.stipend_max > listing.stipend_min && <span className="text-gray-400"> – ₹{listing.stipend_max?.toLocaleString()}</span>}
            <span className="text-gray-400 text-xs">/mo</span>
          </div>
          <div className="text-xs text-gray-400">
            {listing.required_level === 'Any' ? 'Any Level' : listing.required_level} · {listing.vacancies} seats
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <Link to={`/listings/${listing.id}`} className="btn-outline flex-1 justify-center text-sm !py-2">
            View Details
          </Link>
          {isStudent && (
            <button onClick={onApply} className="btn-primary flex-1 justify-center text-sm !py-2">
              Apply Now
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
