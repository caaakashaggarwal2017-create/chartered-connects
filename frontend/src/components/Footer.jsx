import { Link } from 'react-router-dom'
import { Scale, Mail, Phone, MapPin, ExternalLink } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gold-500 rounded-lg flex items-center justify-center">
                <Scale className="w-5 h-5 text-navy-900" />
              </div>
              <div>
                <span className="font-bold text-white">CA Articleship</span>
                <span className="font-bold text-gold-400"> Connect</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-4">
              India's premier platform connecting CA students with leading CA firms for articleship placements.
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
              Aligned with ICAI Guidelines
            </div>
          </div>

          {/* For Students */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm">For Students</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register/student" className="hover:text-gold-400 transition-colors">Create Profile</Link></li>
              <li><Link to="/browse-firms" className="hover:text-gold-400 transition-colors">Browse Firms</Link></li>
              <li><Link to="/login/student" className="hover:text-gold-400 transition-colors">Track Applications</Link></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">ICAI Articleship Guidelines</a></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">Resume Tips</a></li>
            </ul>
          </div>

          {/* For Firms */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm">For Firms</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register/firm" className="hover:text-gold-400 transition-colors">Register Firm</Link></li>
              <li><Link to="/login/firm" className="hover:text-gold-400 transition-colors">Post Listings</Link></li>
              <li><Link to="/firm/students" className="hover:text-gold-400 transition-colors">Browse Students</Link></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">ICAI Stipend Norms</a></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">Articleship Regulations</a></li>
            </ul>
          </div>

          {/* Contact & ICAI */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm">Connect</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-500 flex-shrink-0" />
                <span>support@caconnect.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold-500 flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold-500 flex-shrink-0 mt-0.5" />
                <span>ICAI Bhawan, New Delhi - 110002</span>
              </li>
              <li>
                <a href="https://www.icai.org" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-gold-400 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> ICAI Official Website
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © 2024 CA Articleship Connect. All rights reserved. Not affiliated with ICAI.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Disclaimer</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
