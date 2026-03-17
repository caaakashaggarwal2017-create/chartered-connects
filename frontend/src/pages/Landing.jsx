import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap, Building2, MapPin, Users, Briefcase, TrendingUp,
  Search, FileText, CheckCircle, Star, ArrowRight, Shield,
  Scale, ChevronRight, Award, Clock, Globe
} from 'lucide-react'

const STATS = [
  { value: '2,500+', label: 'CA Students', icon: GraduationCap },
  { value: '800+', label: 'CA Firms', icon: Building2 },
  { value: '28', label: 'States Covered', icon: MapPin },
  { value: '94%', label: 'Placement Rate', icon: TrendingUp },
]

const FEATURED_FIRMS = [
  { name: 'Deloitte India', size: 'Big 4', city: 'Mumbai', vacancies: 12, areas: ['Audit', 'Tax', 'Advisory'] },
  { name: 'KPMG India', size: 'Big 4', city: 'Bengaluru', vacancies: 8, areas: ['Audit', 'Risk', 'Tax'] },
  { name: 'Grant Thornton', size: 'Mid-size', city: 'Delhi', vacancies: 6, areas: ['Audit', 'Tax'] },
  { name: 'Mahajan & Aibara', size: 'Mid-size', city: 'Mumbai', vacancies: 4, areas: ['Audit', 'Direct Tax'] },
  { name: 'Agarwal & Co.', size: 'Small', city: 'Jaipur', vacancies: 2, areas: ['GST', 'ITR'] },
  { name: 'MSKA & Associates', size: 'Mid-size', city: 'Pune', vacancies: 5, areas: ['Audit', 'GST'] },
]

const CITY_STATS = [
  { city: 'Mumbai', firms: 180, students: 520 },
  { city: 'Delhi', firms: 156, students: 480 },
  { city: 'Bengaluru', firms: 112, students: 320 },
  { city: 'Chennai', firms: 94, students: 280 },
  { city: 'Pune', firms: 88, students: 240 },
  { city: 'Hyderabad', firms: 76, students: 210 },
  { city: 'Ahmedabad', firms: 68, students: 190 },
  { city: 'Kolkata', firms: 64, students: 180 },
]

const TESTIMONIALS = [
  {
    name: 'Arjun Sharma',
    role: 'CA Intermediate, Now at Deloitte',
    city: 'Mumbai',
    text: 'Found my dream articleship at Deloitte within 2 weeks of registering. The location-based filter made it so easy to find firms in my city.',
    rating: 5
  },
  {
    name: 'Priya Patel',
    role: 'CA Final, Article at Grant Thornton',
    city: 'Delhi',
    text: 'The platform is incredibly easy to use on mobile. Applied to 5 firms in under 10 minutes and got shortlisted by 3!',
    rating: 5
  },
  {
    name: 'CA Ramesh Gupta',
    role: 'Partner, R.K. Gupta & Co.',
    city: 'Jaipur',
    text: 'Hired 3 excellent articles through this platform. The ICAI registration verification gives us confidence about student authenticity.',
    rating: 5
  },
]

function StepCard({ number, title, desc, icon: Icon, color }) {
  return (
    <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-4`}>
        <Icon className="w-7 h-7" />
      </div>
      <div className="w-7 h-7 bg-navy-900 text-white rounded-full flex items-center justify-center text-sm font-bold mb-3">
        {number}
      </div>
      <h3 className="font-bold text-navy-900 text-lg mb-2">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

export default function Landing() {
  const [activeTab, setActiveTab] = useState('student')

  return (
    <div className="page-enter">
      {/* ===== HERO ===== */}
      <section className="bg-navy-900 bg-hero-pattern text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-950" />

        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full translate-x-32 -translate-y-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-500/5 rounded-full -translate-x-20 translate-y-20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-gold-500/20 border border-gold-500/30 rounded-full px-4 py-1.5 mb-6">
              <Shield className="w-3.5 h-3.5 text-gold-400" />
              <span className="text-gold-300 text-xs font-semibold">ICAI-Aligned Platform • Verified Registrations</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6">
              Find Your Perfect{' '}
              <span className="text-gold-400">Articleship.</span>
              <br />Build Your CA Career.
            </h1>

            <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              India's most trusted platform connecting CA students with leading firms.
              From Big 4 to boutique firms — find the right fit for your 3-year journey.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <Link to="/register/student" className="btn-primary text-base !px-8 !py-4 w-full sm:w-auto justify-center">
                <GraduationCap className="w-5 h-5" />
                I'm a CA Student
              </Link>
              <Link to="/register/firm" className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 w-full sm:w-auto">
                <Building2 className="w-5 h-5" />
                I'm a CA Firm
              </Link>
            </div>

            {/* Quick search */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 max-w-2xl mx-auto border border-white/20">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search firms by city or name..."
                    className="w-full pl-9 pr-4 py-2.5 bg-white rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                  />
                </div>
                <Link to="/browse-firms" className="btn-primary text-sm !px-5 !py-2.5 flex-shrink-0">
                  Search
                </Link>
              </div>
              <p className="text-xs text-gray-400 mt-2">Popular: Mumbai • Delhi • Bengaluru • Pune • Hyderabad</p>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L48 51.7C96 43.3 192 26.7 288 23.3C384 20 480 30 576 33.3C672 36.7 768 33.3 864 26.7C960 20 1056 10 1152 8.3C1248 6.7 1344 13.3 1392 16.7L1440 20V60H1392C1344 60 1248 60 1152 60C1056 60 960 60 864 60C768 60 672 60 576 60C480 60 384 60 288 60C192 60 96 60 48 60H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="card p-6 text-center">
                <div className="w-12 h-12 bg-navy-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <stat.icon className="w-6 h-6 text-navy-900" />
                </div>
                <div className="text-3xl font-extrabold text-navy-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Simple steps to find or fill your articleship</p>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center justify-center mb-10">
            <div className="bg-gray-100 rounded-xl p-1 flex gap-1">
              <button
                onClick={() => setActiveTab('student')}
                className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${activeTab === 'student' ? 'bg-navy-900 text-white shadow-md' : 'text-gray-600 hover:text-gray-900'}`}
              >
                <GraduationCap className="w-4 h-4" /> For Students
              </button>
              <button
                onClick={() => setActiveTab('firm')}
                className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${activeTab === 'firm' ? 'bg-navy-900 text-white shadow-md' : 'text-gray-600 hover:text-gray-900'}`}
              >
                <Building2 className="w-4 h-4" /> For Firms
              </button>
            </div>
          </div>

          {activeTab === 'student' ? (
            <div className="grid md:grid-cols-3 gap-6">
              <StepCard number="1" icon={FileText} color="bg-blue-50 text-blue-600" title="Create Your Profile" desc="Register with your ICAI number, upload your resume, and add your skills — Tally, GST, Audit and more." />
              <StepCard number="2" icon={Search} color="bg-purple-50 text-purple-600" title="Browse & Apply" desc="Filter firms by city, work area, CA level required, and stipend. Apply with one click." />
              <StepCard number="3" icon={CheckCircle} color="bg-green-50 text-green-600" title="Get Placed" desc="Track your applications, receive notifications, and start your articleship journey." />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              <StepCard number="1" icon={Building2} color="bg-gold-50 text-gold-600" title="Register Your Firm" desc="Create your firm profile with ICAI firm registration number, city, and areas of practice." />
              <StepCard number="2" icon={Briefcase} color="bg-blue-50 text-blue-600" title="Post Listings" desc="Create articleship listings specifying vacancies, work areas, stipend, and required CA level." />
              <StepCard number="3" icon={Users} color="bg-green-50 text-green-600" title="Hire Articles" desc="Browse student profiles, shortlist candidates, and contact them directly. Simple and fast." />
            </div>
          )}
        </div>
      </section>

      {/* ===== FEATURED FIRMS ===== */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Featured CA Firms</h2>
              <p className="text-gray-500 mt-1">Top firms actively hiring articles</p>
            </div>
            <Link to="/browse-firms" className="btn-ghost text-navy-900 !px-4 !py-2 text-sm hidden sm:flex">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURED_FIRMS.map((firm) => (
              <Link key={firm.name} to="/browse-firms" className="card p-5 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 bg-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {firm.name[0]}
                  </div>
                  <span className={`badge text-xs ${firm.size === 'Big 4' ? 'bg-gold-100 text-gold-800' : firm.size === 'Mid-size' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
                    {firm.size}
                  </span>
                </div>
                <h3 className="font-bold text-navy-900 mb-1 group-hover:text-navy-700 transition-colors">{firm.name}</h3>
                <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
                  <MapPin className="w-3.5 h-3.5" /> {firm.city}
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {firm.areas.map(area => (
                    <span key={area} className="badge-navy text-xs">{area}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <span className="text-sm font-semibold text-green-700">{firm.vacancies} vacancies</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-navy-900 transition-colors" />
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-6 sm:hidden">
            <Link to="/browse-firms" className="btn-outline text-sm">View All Firms</Link>
          </div>
        </div>
      </section>

      {/* ===== CITY STATS ===== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">Across India</h2>
            <p className="section-subtitle">Find opportunities in every major city</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CITY_STATS.map((c) => (
              <Link key={c.city} to={`/browse-firms?city=${c.city}`} className="card p-4 text-center hover:border-navy-200 hover:shadow-md transition-all group cursor-pointer">
                <div className="w-10 h-10 bg-navy-50 group-hover:bg-navy-100 rounded-xl flex items-center justify-center mx-auto mb-2 transition-colors">
                  <MapPin className="w-5 h-5 text-navy-900" />
                </div>
                <h3 className="font-bold text-navy-900 text-sm mb-1">{c.city}</h3>
                <p className="text-xs text-gray-500">{c.firms} firms • {c.students} students</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ICAI TRUST ===== */}
      <section className="py-12 bg-navy-50 border-y border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-navy-900 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Scale className="w-8 h-8 text-gold-400" />
              </div>
              <div>
                <h3 className="font-bold text-navy-900 text-xl">Aligned with ICAI Guidelines</h3>
                <p className="text-gray-600 text-sm mt-1">
                  We follow ICAI's articleship norms — 3-year term, stipend guidelines, working hours regulations.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-8">
              {[
                { icon: Shield, label: 'Verified ICAI Reg. Nos.' },
                { icon: Award, label: 'Authentic Firm Profiles' },
                { icon: Clock, label: 'Real-time Updates' },
                { icon: Globe, label: 'Pan-India Coverage' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 text-center">
                  <Icon className="w-5 h-5 text-navy-900" />
                  <span className="text-xs text-gray-600 font-medium max-w-[70px]">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">What They Say</h2>
            <p className="section-subtitle">Success stories from our community</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-6">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-gold-500 fill-gold-500" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <div className="w-10 h-10 bg-navy-900 rounded-full flex items-center justify-center text-white font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-navy-900 text-sm">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-16 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900 to-navy-950" />
        <div className="absolute right-0 top-0 w-80 h-80 bg-gold-500/10 rounded-full translate-x-20 -translate-y-20" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of CA students and firms already using CA Articleship Connect.
            Your perfect match is just a few clicks away.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register/student" className="btn-primary !py-4 !px-8 w-full sm:w-auto justify-center text-base">
              <GraduationCap className="w-5 h-5" /> Register as Student
            </Link>
            <Link to="/register/firm" className="flex items-center justify-center gap-2 bg-white/10 border border-white/30 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-lg transition-all w-full sm:w-auto text-base">
              <Building2 className="w-5 h-5" /> Register Your Firm
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
