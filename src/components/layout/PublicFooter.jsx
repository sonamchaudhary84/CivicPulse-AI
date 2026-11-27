import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function PublicFooter() {
  return (
    <footer className="bg-[#183153] text-white border-t border-[#183153]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <Logo to="/" light />
            <p className="text-sm text-white/75 max-w-sm leading-relaxed">
              Better Cities Begin With Your Voice. CivicPulse AI connects residents with municipal engineering and sanitation departments for transparent civic issue resolution.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">Citizen Services</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/report" className="hover:text-white transition-colors">
                  Report an Issue
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition-colors">
                  Track Complaint
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Municipal & Citizen Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">Governance & Legal</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} CivicPulse AI Municipal Platform. Frontend Demonstration Prototype.</p>
          <p>Sample geographic coordinates reference Mathura, Uttar Pradesh for demonstration only.</p>
        </div>
      </div>
    </footer>
  );
}
