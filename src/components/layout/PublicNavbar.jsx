import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
  { to: '/track', label: 'Track Issue' },
  { to: '/report', label: 'Report an Issue' },
];

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const portalPath = user?.role === 'admin' ? '/admin' : '/citizen';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E3E8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Logo to="/" />

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#718096]" aria-label="Primary Navigation">
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#183153] border-[#168C85]'
                    : 'border-transparent hover:text-[#183153] hover:border-[#E3E8EF]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <Link
              to={portalPath}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {user.role === 'admin' ? 'Admin Console' : 'Citizen Portal'}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#263445] hover:text-[#168C85] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E3E8EF] text-[#263445] hover:bg-[#F5F7FA]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E3E8EF] px-4 py-4 space-y-2">
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#F5F7FA] text-[#183153]' : 'text-[#263445] hover:bg-[#F5F7FA]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[#E3E8EF] flex items-center gap-3">
            {user ? (
              <Link
                to={portalPath}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#183153] rounded-lg"
              >
                {user.role === 'admin' ? 'Open Admin Console' : 'Open Citizen Portal'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-[#263445] border border-[#E3E8EF] rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#183153] rounded-lg"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
