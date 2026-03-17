import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { MapPin, Briefcase, Users, Clock, Star, Building2, CheckCircle, ArrowLeft, Scale, X } from 'lucide-react'

const MOCK_LISTING = {
  id: '1', title: 'Statutory Audit Article', firm_name: 'Deloitte India LLP', firm_size: 'Big4',
  city: 'Mumbai', state: 'Maharashtra', vacancies: 4, required_level: 'Intermediate',
  stipend_min: 2000, stipend_max: 3000, work_areas: ['Statutory Audit', 'Risk Advisory', 'IFRS', 'Internal Audit'],
  description: `Join our dynamic Statutory Audit team at Deloitte India. You will work alongside experienced professionals on audit assignments for large listed companies across sectors including BFSI, Manufacturing, FMCG, and IT.

As an article at Deloitte, you will gain exposure to:
• International Financial Reporting Standards (IFRS)
• Indian Accounting Standards (Ind AS)
• CARO reporting and Companies Act compliance
• Working with Big 4 audit methodology and tools
• Client interaction and professional communication`,
  requirements: `• CA Intermediate (Both Groups cleared preferred)
• Strong academic background
• Proficiency in MS Excel and Tally ERP
• Good analytical and communication skills
• Willingness to work at client locations across Mumbai`,
  start_date: '2024-04-01', is_active: 1,
  firm_about: 'Deloitte India is one of the leading professional services firms in the country. We provide audit, tax, consulting, and financial advisory services to clients across industries.',
  firm_city: 'Mumbai', firm_state: 'Maharashtra', established_year: 1994, total_partners: 300,
  website: 'https://www2.deloitte.com/in',
}

export default function ListingDetail() {
  const { id } = useParams()
  const { user, isStudent } = useAuth()
  const navigate = useNavigate()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showApply, setShowApply] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    fetchListing()
  }, [id])

  const fetchListing = async () => {
    try {
      const res = await axios.get(`/api/listings/${id}`)
      setListing(res.data)
    } catch {
      setListing(MOCK_LISTING)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!user) { navigate('/login/student'); return }
    if (!isStudent) { toast.error('Only students can apply'); return }
    setApplying(true)
    try {
      await axios.post(`/api/listings/${id}/apply`, { cover_note: coverNote })
      toast.success('Application submitted successfully!')
      setShowApply(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!listing) return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500">Listing not found</p>
        <Link to="/browse-firms" className="btn-primary mt-4 inline-flex">Browse Firms</Link>
      </div>
    </div>
  )

  const sizeColor = listing.firm_size === 'Big4' ? 'bg-gold-100 text-gold-800' : listing.firm_size === 'Mid-size' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/browse-firms" className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Browse
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-16 h-16 bg-navy-900 rounded-2xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                  {listing.firm_name?.[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h1 className="text-2xl font-bold text-navy-900">{listing.title}</h1>
                  </div>
                  <p className="text-lg font-semibold text-gray-600">{listing.firm_name}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className={`badge ${sizeColor}`}>{listing.firm_size}</span>
                    <span className="flex items-center gap-1 text-sm text-gray-500"><MapPin className="w-3.5 h-3.5" />{listing.city}, {listing.state}</span>
                    {listing.is_active ? (
                      <span className="badge bg-green-100 text-green-700">● Accepting Applications</span>
                    ) : (
                      <span className="badge bg-gray-100 text-gray-600">Closed</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-gray-50 rounded-xl">
                {[
                  { label: 'Vacancies', value: listing.vacancies, icon: Users },
                  { label: 'CA Level', value: listing.required_level, icon: Star },
                  { label: 'Stipend', value: `₹${listing.stipend_min?.toLocaleString()}–${listing.stipend_max?.toLocaleString()}`, icon: Briefcase },
                  { label: 'Start Date', value: listing.start_date ? new Date(listing.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Immediate', icon: Clock },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="text-center">
                    <div className="flex items-center justify-center mb-1"><Icon className="w-4 h-4 text-navy-600" /></div>
                    <p className="font-bold text-navy-900 text-sm">{value}</p>
                    <p className="text-xs text-gray-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Work Areas */}
            <div className="card p-5">
              <h2 className="font-bold text-navy-900 mb-3">Work Areas</h2>
              <div className="flex flex-wrap gap-2">
                {listing.work_areas?.map(area => (
                  <span key={area} className="badge-navy px-3 py-1.5 text-sm">{area}</span>
                ))}
              </div>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="card p-5">
                <h2 className="font-bold text-navy-900 mb-3">About the Role</h2>
                <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{listing.description}</div>
              </div>
            )}

            {/* Requirements */}
            {listing.requirements && (
              <div className="card p-5">
                <h2 className="font-bold text-navy-900 mb-3">Requirements</h2>
                <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{listing.requirements}</div>
              </div>
            )}

            {/* ICAI Guidelines */}
            <div className="bg-navy-50 border border-navy-100 rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <Scale className="w-5 h-5 text-navy-900 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-navy-900 text-sm mb-1">ICAI Articleship Guidelines</p>
                  <p className="text-xs text-navy-700 leading-relaxed">
                    Stipend ranges are in line with ICAI's guidelines. The minimum stipend for articles is ₹1,000/month (Year 1), ₹1,500/month (Year 2), and ₹2,000/month (Year 3).
                    All listings on this platform follow ICAI's prescribed working hours and training norms.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <div className="card p-5 sticky top-20">
              <div className="text-center mb-4">
                <div className="text-3xl font-extrabold text-navy-900">
                  ₹{listing.stipend_min?.toLocaleString()} – ₹{listing.stipend_max?.toLocaleString()}
                </div>
                <p className="text-sm text-gray-500">per month stipend</p>
              </div>
              {listing.is_active ? (
                isStudent ? (
                  <button onClick={() => setShowApply(true)} className="btn-primary w-full justify-center !py-3.5">
                    Apply Now
                  </button>
                ) : user ? (
                  <div className="text-center text-sm text-gray-500 bg-gray-50 rounded-xl p-3">Only students can apply</div>
                ) : (
                  <Link to="/login/student" className="btn-primary w-full justify-center !py-3.5">
                    Login to Apply
                  </Link>
                )
              ) : (
                <div className="text-center text-sm text-gray-500 bg-gray-50 rounded-xl p-3">This listing is closed</div>
              )}
              <p className="text-xs text-gray-400 text-center mt-3">{listing.vacancies} seats available</p>
            </div>

            {/* Firm info */}
            <div className="card p-5">
              <h2 className="font-bold text-navy-900 mb-3">About {listing.firm_name}</h2>
              {listing.firm_about && <p className="text-sm text-gray-600 leading-relaxed mb-3">{listing.firm_about}</p>}
              <div className="space-y-2 text-sm">
                {listing.established_year && (
                  <div className="flex justify-between"><span className="text-gray-400">Established</span><span className="font-medium">{listing.established_year}</span></div>
                )}
                {listing.total_partners && (
                  <div className="flex justify-between"><span className="text-gray-400">Partners</span><span className="font-medium">{listing.total_partners}+</span></div>
                )}
                <div className="flex justify-between"><span className="text-gray-400">Category</span><span className={`badge text-xs ${sizeColor}`}>{listing.firm_size}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApply && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-bold text-navy-900">Apply for {listing.title}</h2>
                <p className="text-sm text-gray-500">{listing.firm_name} · {listing.city}</p>
              </div>
              <button onClick={() => setShowApply(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="label">Cover Note (Optional)</label>
              <textarea rows={4} className="input-field" placeholder="Tell the firm why you're a great fit for this role..." value={coverNote} onChange={e => setCoverNote(e.target.value)} />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1 justify-center">
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
              <button onClick={() => setShowApply(false)} className="btn-outline flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
