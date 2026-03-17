import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Search, Filter, MapPin, GraduationCap, Star, MessageSquare, Eye } from 'lucide-react'
import { STATES, CITIES_BY_STATE, CA_LEVELS, SKILLS } from '../data/india'

const MOCK_STUDENTS = [
  { id: '1', full_name: 'Arjun Sharma', city: 'Mumbai', state: 'Maharashtra', ca_level: 'Intermediate', articleship_status: 'seeking', skills: ['Tally ERP', 'GST Compliance', 'Statutory Audit', 'Excel'], available_from: '2024-04-01', languages: ['Hindi', 'English'], about: 'Passionate CA student with strong foundation in audit and GST.', icai_reg_no: 'IND100001' },
  { id: '2', full_name: 'Priya Patel', city: 'Ahmedabad', state: 'Gujarat', ca_level: 'Final', articleship_status: 'seeking', skills: ['Direct Tax', 'MIS Reporting', 'Company Law', 'SAP'], available_from: '2024-03-15', languages: ['Gujarati', 'Hindi', 'English'], about: 'CA Final student with experience in direct tax and corporate law.', icai_reg_no: 'IND100002' },
  { id: '3', full_name: 'Rohit Gupta', city: 'Delhi', state: 'Delhi', ca_level: 'Intermediate', articleship_status: 'seeking', skills: ['GST Compliance', 'ITR Filing', 'Tally ERP', 'Bank Reconciliation'], available_from: '2024-04-15', languages: ['Hindi', 'English'], about: 'Motivated student looking for practical exposure in taxation.', icai_reg_no: 'IND100003' },
  { id: '4', full_name: 'Sneha Iyer', city: 'Chennai', state: 'Tamil Nadu', ca_level: 'Final', articleship_status: 'seeking', skills: ['Statutory Audit', 'Company Law', 'FEMA/RBI', 'Transfer Pricing'], available_from: '2024-05-01', languages: ['Tamil', 'English'], about: 'Strong background in regulatory compliance and audit.', icai_reg_no: 'IND100004' },
  { id: '5', full_name: 'Vikram Singh', city: 'Jaipur', state: 'Rajasthan', ca_level: 'Intermediate', articleship_status: 'seeking', skills: ['ITR Filing', 'GST Compliance', 'Direct Tax', 'Excel/Advanced Excel'], available_from: '2024-04-01', languages: ['Hindi', 'Rajasthani', 'English'], about: 'Detail-oriented student with focus on taxation and compliance.', icai_reg_no: 'IND100005' },
  { id: '6', full_name: 'Ananya Reddy', city: 'Hyderabad', state: 'Telangana', ca_level: 'Intermediate', articleship_status: 'seeking', skills: ['Accounts Finalization', 'MIS Reporting', 'Tally ERP', 'Payroll'], available_from: '2024-04-01', languages: ['Telugu', 'Hindi', 'English'], about: 'Proficient in accounts and MIS reporting with working knowledge of Tally.', icai_reg_no: 'IND100006' },
  { id: '7', full_name: 'Karthik Nair', city: 'Kochi', state: 'Kerala', ca_level: 'Final', articleship_status: 'seeking', skills: ['Statutory Audit', 'Tax Audit', 'Direct Tax', 'Indirect Tax'], available_from: '2024-03-20', languages: ['Malayalam', 'English', 'Hindi'], about: 'CA Final student with comprehensive audit and tax knowledge.', icai_reg_no: 'IND100007' },
  { id: '8', full_name: 'Meghna Joshi', city: 'Pune', state: 'Maharashtra', ca_level: 'Intermediate', articleship_status: 'seeking', skills: ['GST Compliance', 'Accounts Finalization', 'Bank Reconciliation', 'Excel/Advanced Excel'], available_from: '2024-05-01', languages: ['Marathi', 'Hindi', 'English'], about: 'Systematic learner with strong base in accounts and GST.', icai_reg_no: 'IND100008' },
]

export default function BrowseStudents() {
  const [students, setStudents] = useState(MOCK_STUDENTS)
  const [filtered, setFiltered] = useState(MOCK_STUDENTS)
  const [showFilters, setShowFilters] = useState(false)
  const [cities, setCities] = useState([])

  const [filters, setFilters] = useState({
    search: '', state: '', city: '', ca_level: '', skill: ''
  })

  useEffect(() => {
    fetchStudents()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filters, students])

  const fetchStudents = async () => {
    try {
      const res = await axios.get('/api/students', { params: { limit: 50 } })
      if (res.data.students?.length > 0) setStudents(res.data.students)
    } catch { }
  }

  const applyFilters = () => {
    let result = [...students]
    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(s =>
        s.full_name?.toLowerCase().includes(q) ||
        s.city?.toLowerCase().includes(q) ||
        s.skills?.some(sk => sk.toLowerCase().includes(q))
      )
    }
    if (filters.state) result = result.filter(s => s.state === filters.state)
    if (filters.city) result = result.filter(s => s.city === filters.city)
    if (filters.ca_level) result = result.filter(s => s.ca_level === filters.ca_level)
    if (filters.skill) result = result.filter(s => s.skills?.includes(filters.skill))
    setFiltered(result)
  }

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  const shortlistStudent = async (studentId) => {
    try {
      await axios.post(`/api/firms/shortlist/${studentId}`)
      toast.success('Student shortlisted!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to shortlist')
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="bg-navy-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Browse CA Students</h1>
          <p className="text-gray-300">Find talented students seeking articleship opportunities</p>
          <div className="mt-6 flex gap-3">
            <div className="flex-1 relative max-w-xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Search by name, city, or skill..." value={filters.search}
                onChange={e => setFilter('search', e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white text-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold-500" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm ${showFilters ? 'bg-gold-500 text-navy-900' : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'}`}>
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {showFilters && (
          <div className="card p-5 mb-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-navy-900">Filters</h2>
              <button onClick={() => setFilters({ search: filters.search, state: '', city: '', ca_level: '', skill: '' })} className="text-sm text-red-500 font-semibold">Clear All</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                <select className="input-field text-sm !py-2" value={filters.ca_level} onChange={e => setFilter('ca_level', e.target.value)}>
                  <option value="">Any Level</option>
                  {CA_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label text-xs">Key Skill</label>
                <select className="input-field text-sm !py-2" value={filters.skill} onChange={e => setFilter('skill', e.target.value)}>
                  <option value="">Any Skill</option>
                  {SKILLS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500"><span className="font-bold text-navy-900">{filtered.length}</span> students found</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(student => (
            <div key={student.id} className="card p-5 flex flex-col hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {student.full_name[0]}
                </div>
                <span className={`badge text-xs ${student.ca_level === 'Final' ? 'bg-gold-100 text-gold-800' : student.ca_level === 'Intermediate' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
                  {student.ca_level}
                </span>
              </div>
              <h3 className="font-bold text-navy-900 text-sm">{student.full_name}</h3>
              <div className="flex items-center gap-1 text-gray-400 text-xs mt-1 mb-2">
                <MapPin className="w-3 h-3" /> {student.city}, {student.state}
              </div>
              {student.available_from && (
                <p className="text-xs text-green-600 font-medium mb-2">Available from {new Date(student.available_from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              )}
              <div className="flex flex-wrap gap-1.5 mb-3 flex-1">
                {student.skills?.slice(0, 3).map(skill => (
                  <span key={skill} className="badge-navy text-xs">{skill}</span>
                ))}
                {student.skills?.length > 3 && <span className="badge bg-gray-100 text-gray-600 text-xs">+{student.skills.length - 3}</span>}
              </div>
              {student.languages?.length > 0 && (
                <p className="text-xs text-gray-400 mb-3">🗣 {student.languages.slice(0, 2).join(', ')}</p>
              )}
              <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                <Link to={`/students/${student.id}`} className="btn-outline flex-1 justify-center text-xs !py-1.5">
                  <Eye className="w-3.5 h-3.5" /> View
                </Link>
                <button onClick={() => shortlistStudent(student.id)} className="btn-primary flex-1 justify-center text-xs !py-1.5">
                  <Star className="w-3.5 h-3.5" /> Shortlist
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
