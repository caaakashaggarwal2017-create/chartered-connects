import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { MapPin, Phone, Mail, FileText, Star, ArrowLeft, Eye, GraduationCap, Shield } from 'lucide-react'

const MOCK_STUDENT = {
  id: '1', full_name: 'Arjun Sharma', city: 'Mumbai', state: 'Maharashtra',
  ca_level: 'Intermediate', articleship_status: 'seeking',
  skills: ['Tally ERP', 'GST Compliance', 'Statutory Audit', 'Excel/Advanced Excel', 'ITR Filing'],
  available_from: '2024-04-01', languages: ['Hindi', 'English', 'Marathi'],
  about: 'Passionate and motivated CA Intermediate student with a strong foundation in audit and GST compliance. Looking for a challenging articleship with a reputed firm where I can apply my knowledge and grow professionally.',
  icai_reg_no: 'IND/100001/2022', phone: '+91 98765 43210',
  email: 'arjun.sharma@demo.com', resume_url: null,
  preferred_cities: ['Mumbai', 'Pune', 'Navi Mumbai'],
}

export default function StudentProfile() {
  const { id } = useParams()
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [shortlisting, setShortlisting] = useState(false)

  useEffect(() => {
    fetchStudent()
  }, [id])

  const fetchStudent = async () => {
    try {
      const res = await axios.get(`/api/students/${id}`)
      setStudent(res.data)
    } catch {
      setStudent(MOCK_STUDENT)
    } finally {
      setLoading(false)
    }
  }

  const shortlist = async () => {
    setShortlisting(true)
    try {
      await axios.post(`/api/firms/shortlist/${id}`)
      toast.success('Student shortlisted!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to shortlist')
    } finally {
      setShortlisting(false)
    }
  }

  if (loading) return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center"><div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin" /></div>
  if (!student) return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center"><p className="text-gray-500">Student not found</p></div>

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/firm/students" className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6">
              <div className="flex items-start gap-5">
                <div className="w-20 h-20 bg-navy-900 rounded-2xl flex items-center justify-center text-white font-bold text-3xl flex-shrink-0">
                  {student.full_name?.[0]}
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-navy-900">{student.full_name}</h1>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`badge ${student.ca_level === 'Final' ? 'bg-gold-100 text-gold-800' : student.ca_level === 'Intermediate' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
                      CA {student.ca_level}
                    </span>
                    <span className={`badge ${student.articleship_status === 'seeking' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {student.articleship_status === 'seeking' ? '● Seeking' : '● Placed'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-gray-500 text-sm">
                    <MapPin className="w-4 h-4" /> {student.city}, {student.state}
                  </div>
                  {student.available_from && (
                    <p className="text-sm text-green-600 font-medium mt-1">
                      Available from {new Date(student.available_from).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>

              {student.about && (
                <div className="mt-5 pt-5 border-t border-gray-100">
                  <h2 className="font-bold text-navy-900 mb-2">About</h2>
                  <p className="text-sm text-gray-600 leading-relaxed">{student.about}</p>
                </div>
              )}
            </div>

            {/* Skills */}
            {student.skills?.length > 0 && (
              <div className="card p-5">
                <h2 className="font-bold text-navy-900 mb-3">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {student.skills.map(skill => (
                    <span key={skill} className="badge-navy px-3 py-1.5 text-sm">{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Languages & Preferences */}
            <div className="card p-5">
              <h2 className="font-bold text-navy-900 mb-4">Preferences</h2>
              <div className="space-y-3">
                {student.languages?.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-1.5">Languages Known</p>
                    <div className="flex flex-wrap gap-2">
                      {student.languages.map(lang => <span key={lang} className="badge bg-purple-50 text-purple-700 text-sm px-3 py-1">{lang}</span>)}
                    </div>
                  </div>
                )}
                {student.preferred_cities?.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-1.5">Preferred Cities</p>
                    <div className="flex flex-wrap gap-2">
                      {student.preferred_cities.map(city => (
                        <span key={city} className="flex items-center gap-1 badge bg-navy-50 text-navy-700 text-sm px-3 py-1"><MapPin className="w-3 h-3" />{city}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Actions */}
            <div className="card p-5 sticky top-20 space-y-3">
              <button onClick={shortlist} disabled={shortlisting} className="btn-primary w-full justify-center !py-3">
                <Star className="w-4 h-4" /> {shortlisting ? 'Shortlisting...' : 'Shortlist Student'}
              </button>
              {student.resume_url && (
                <a href={student.resume_url} target="_blank" rel="noopener noreferrer" className="btn-outline w-full justify-center !py-3">
                  <Eye className="w-4 h-4" /> View Resume
                </a>
              )}
            </div>

            {/* Contact */}
            <div className="card p-5">
              <h2 className="font-bold text-navy-900 mb-3">Contact Info</h2>
              <div className="space-y-3">
                {student.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600 truncate">{student.email}</span>
                  </div>
                )}
                {student.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600">{student.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* ICAI */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-navy-900" />
                <h2 className="font-bold text-navy-900 text-sm">ICAI Verification</h2>
              </div>
              <p className="text-xs text-gray-400 mb-1">Registration No.</p>
              <p className="font-mono text-sm font-semibold text-navy-900">{student.icai_reg_no}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
