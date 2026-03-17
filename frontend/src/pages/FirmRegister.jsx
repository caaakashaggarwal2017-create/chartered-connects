import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { STATES, CITIES_BY_STATE, FIRM_SIZES, WORK_AREAS } from '../data/india'
import toast from 'react-hot-toast'
import { Building2, CheckCircle, Shield, Eye, EyeOff } from 'lucide-react'

const STEPS = ['Firm Details', 'Contact & Type', 'Password']

export default function FirmRegister() {
  const navigate = useNavigate()
  const { registerFirm } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [cities, setCities] = useState([])

  const [form, setForm] = useState({
    firm_name: '', icai_firm_reg_no: '', city: '', state: '',
    contact_person: '', email: '', phone: '',
    firm_size: 'Small', work_areas: [],
    password: '', confirm_password: ''
  })

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const toggleWorkArea = (area) => {
    setForm(f => ({
      ...f,
      work_areas: f.work_areas.includes(area)
        ? f.work_areas.filter(a => a !== area)
        : [...f.work_areas, area]
    }))
  }

  const handleStateChange = (state) => {
    set('state', state)
    set('city', '')
    setCities(CITIES_BY_STATE[state] || [])
  }

  const validate = () => {
    if (step === 0) {
      if (!form.firm_name.trim()) return 'Firm name is required'
      if (!form.icai_firm_reg_no.trim()) return 'ICAI Firm Registration No. is required'
      if (!form.state) return 'State is required'
      if (!form.city) return 'City is required'
    }
    if (step === 1) {
      if (!form.contact_person.trim()) return 'Contact person name is required'
      if (!form.email.includes('@')) return 'Valid email is required'
      if (form.phone.length < 10) return 'Valid phone number is required'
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
      await registerFirm({
        firm_name: form.firm_name,
        icai_firm_reg_no: form.icai_firm_reg_no.toUpperCase(),
        city: form.city,
        state: form.state,
        contact_person: form.contact_person,
        email: form.email,
        phone: form.phone,
        firm_size: form.firm_size,
        password: form.password,
      })
      toast.success('Firm registered! Welcome to CA Articleship Connect.')
      navigate('/firm/dashboard')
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
            <Building2 className="w-7 h-7 text-gold-400" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Firm Registration</h1>
          <p className="text-gray-500 text-sm mt-1">Post listings and find your next articles</p>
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
            {/* Step 0: Firm Details */}
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-navy-900 mb-4">Firm Information</h2>
                <div>
                  <label className="label">Firm Name <span className="text-red-500">*</span></label>
                  <input type="text" className="input-field" placeholder="M/s Kumar & Associates" value={form.firm_name} onChange={e => set('firm_name', e.target.value)} required />
                </div>
                <div>
                  <label className="label">ICAI Firm Registration Number <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="input-field font-mono"
                    placeholder="e.g. 001234W"
                    value={form.icai_firm_reg_no}
                    onChange={e => set('icai_firm_reg_no', e.target.value.toUpperCase())}
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">As per your ICAI firm registration certificate (FRN)</p>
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

            {/* Step 1: Contact & Type */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-navy-900 mb-4">Contact & Firm Type</h2>
                <div>
                  <label className="label">Contact Person Name <span className="text-red-500">*</span></label>
                  <input type="text" className="input-field" placeholder="CA Ramesh Kumar" value={form.contact_person} onChange={e => set('contact_person', e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Email <span className="text-red-500">*</span></label>
                    <input type="email" className="input-field" placeholder="firm@email.com" value={form.email} onChange={e => set('email', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Phone <span className="text-red-500">*</span></label>
                    <input type="tel" className="input-field" placeholder="9876543210" value={form.phone} onChange={e => set('phone', e.target.value)} required maxLength={10} />
                  </div>
                </div>
                <div>
                  <label className="label">Firm Category</label>
                  <div className="grid grid-cols-3 gap-3">
                    {FIRM_SIZES.map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => set('firm_size', size)}
                        className={`py-3 px-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                          form.firm_size === size ? 'border-navy-900 bg-navy-900 text-white' : 'border-gray-200 text-gray-600 hover:border-navy-300'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Big 4: Deloitte, EY, KPMG, PwC affiliates | Mid-size: 5+ partners</p>
                </div>

                <div>
                  <label className="label">Primary Work Areas (optional)</label>
                  <div className="flex flex-wrap gap-2">
                    {WORK_AREAS.slice(0, 8).map(area => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => toggleWorkArea(area)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          form.work_areas.includes(area) ? 'bg-navy-900 text-white border-navy-900' : 'border-gray-200 text-gray-600 hover:border-navy-300'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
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
                    <input type={showPwd ? 'text' : 'password'} className="input-field pr-11" placeholder="Min 6 characters" value={form.password} onChange={e => set('password', e.target.value)} required />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirm Password <span className="text-red-500">*</span></label>
                  <input type="password" className="input-field" placeholder="Re-enter password" value={form.confirm_password} onChange={e => set('confirm_password', e.target.value)} required />
                </div>

                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                  <p className="font-semibold text-gray-700 mb-2">Registration Summary</p>
                  {[
                    ['Firm', form.firm_name],
                    ['FRN', form.icai_firm_reg_no],
                    ['Location', `${form.city}, ${form.state}`],
                    ['Contact', form.contact_person],
                    ['Category', form.firm_size],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-medium text-gray-800 text-right ml-4">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <div className="flex gap-2">
                    <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700">
                      Your firm registration number will be verified. Ensure all details match your ICAI records.
                    </p>
                  </div>
                </div>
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
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" />Registering...</span>
                  ) : 'Register Firm'}
                </button>
              )}
            </div>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already registered?{' '}
            <Link to="/login/firm" className="text-navy-900 font-semibold hover:text-gold-600">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
