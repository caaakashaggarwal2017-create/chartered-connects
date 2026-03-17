import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { STATES, CITIES_BY_STATE, CA_LEVELS } from '../data/india'
import toast from 'react-hot-toast'
import { GraduationCap, Eye, EyeOff, CheckCircle, Shield } from 'lucide-react'

const STEPS = ['Personal Info', 'CA Details', 'Password']

export default function StudentRegister() {
  const navigate = useNavigate()
  const { registerStudent } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [cities, setCities] = useState([])

  const [form, setForm] = useState({
    full_name: '', email: '', phone: '',
    city: '', state: '',
    icai_reg_no: '', ca_level: '',
    password: '', confirm_password: ''
  })

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleStateChange = (state) => {
    set('state', state)
    set('city', '')
    setCities(CITIES_BY_STATE[state] || [])
  }

  const validate = () => {
    if (step === 0) {
      if (!form.full_name.trim()) return 'Full name is required'
      if (!form.email.includes('@')) return 'Valid email is required'
      if (form.phone.length < 10) return 'Valid phone number is required'
      if (!form.state) return 'State is required'
      if (!form.city) return 'City is required'
    }
    if (step === 1) {
      if (!form.icai_reg_no.trim()) return 'ICAI Registration No. is required'
      if (!form.ca_level) return 'CA Level is required'
    }
    if (step === 2) {
      if (form.password.length < 6) return 'Password must be at least 6 characters'
      if (form.password !== form.confirm_password) return 'Passwords do not match'
    }
    return null
  }

  const handleNext = () => {
    const err = validate()
    if (err) { toast.error(err); return }
    setStep(s => s + 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { toast.error(err); return }

    setLoading(true)
    try {
      await registerStudent({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        city: form.city,
        state: form.state,
        icai_reg_no: form.icai_reg_no.toUpperCase(),
        ca_level: form.ca_level,
        password: form.password,
      })
      toast.success('Account created! Welcome to CA Articleship Connect.')
      navigate('/student/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-navy-900 rounded-2xl mb-3">
            <GraduationCap className="w-7 h-7 text-gold-400" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Student Registration</h1>
          <p className="text-gray-500 text-sm mt-1">Create your profile to find articleship opportunities</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                i < step ? 'bg-green-500 text-white' : i === step ? 'bg-navy-900 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-navy-900' : 'text-gray-400'}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-green-500' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit}>
            {/* Step 0: Personal Info */}
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-navy-900 mb-4">Personal Information</h2>
                <div>
                  <label className="label">Full Name <span className="text-red-500">*</span></label>
                  <input type="text" className="input-field" placeholder="Arjun Kumar Sharma" value={form.full_name} onChange={e => set('full_name', e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Email <span className="text-red-500">*</span></label>
                    <input type="email" className="input-field" placeholder="arjun@email.com" value={form.email} onChange={e => set('email', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Phone <span className="text-red-500">*</span></label>
                    <input type="tel" className="input-field" placeholder="9876543210" value={form.phone} onChange={e => set('phone', e.target.value)} required maxLength={10} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">State <span className="text-red-500">*</span></label>
                    <select className="input-field" value={form.state} onChange={e => handleStateChange(e.target.value)} required>
                      <option value="">Select State</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">City <span className="text-red-500">*</span></label>
                    <select className="input-field" value={form.city} onChange={e => set('city', e.target.value)} required disabled={!form.state}>
                      <option value="">Select City</option>
                      {cities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: CA Details */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-navy-900 mb-4">CA Examination Details</h2>
                <div>
                  <label className="label">ICAI Registration Number <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="input-field font-mono"
                    placeholder="e.g. IND/0123456/2023"
                    value={form.icai_reg_no}
                    onChange={e => set('icai_reg_no', e.target.value.toUpperCase())}
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">As per your ICAI registration certificate</p>
                </div>
                <div>
                  <label className="label">CA Level <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-3 gap-3">
                    {CA_LEVELS.map(level => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => set('ca_level', level)}
                        className={`py-3 px-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                          form.ca_level === level
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-gray-200 text-gray-600 hover:border-navy-300'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ICAI Info */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-4">
                  <div className="flex gap-2">
                    <Shield className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-blue-800">ICAI Articleship Info</p>
                      <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                        Articleship is a 3-year mandatory practical training under a practicing CA member.
                        Foundation students are eligible after clearing Foundation exams, Intermediate after clearing Group 1/Both Groups.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Password */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-navy-900 mb-4">Set Your Password</h2>
                <div>
                  <label className="label">Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      className="input-field pr-11"
                      placeholder="Min 6 characters"
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      required
                    />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirm Password <span className="text-red-500">*</span></label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Re-enter password"
                    value={form.confirm_password}
                    onChange={e => set('confirm_password', e.target.value)}
                    required
                  />
                </div>

                {/* Summary */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                  <p className="font-semibold text-gray-700 mb-2">Registration Summary</p>
                  {[
                    ['Name', form.full_name],
                    ['Email', form.email],
                    ['Location', `${form.city}, ${form.state}`],
                    ['ICAI Reg.', form.icai_reg_no],
                    ['CA Level', form.ca_level],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-medium text-gray-800 text-right ml-4">{v}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-gray-400">
                  By registering, you agree to our Terms of Service and confirm that all provided information is accurate.
                </p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-6">
              {step > 0 && (
                <button type="button" onClick={() => setStep(s => s - 1)} className="btn-outline flex-1 justify-center !py-3">
                  Back
                </button>
              )}
              {step < STEPS.length - 1 ? (
                <button type="button" onClick={handleNext} className="btn-secondary flex-1 justify-center !py-3">
                  Continue
                </button>
              ) : (
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center !py-3">
                  {loading ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" /> Creating Account...</span>
                  ) : 'Create Account'}
                </button>
              )}
            </div>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already registered?{' '}
            <Link to="/login/student" className="text-navy-900 font-semibold hover:text-gold-600">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
