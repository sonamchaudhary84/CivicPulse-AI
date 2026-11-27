import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  FilePlus2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';

const CITIZEN_NAV = [
  { to: '/citizen', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/citizen/complaints', label: 'My Complaints', icon: ClipboardList, end: true },
  { to: '/citizen/report', label: 'Report an Issue', icon: FilePlus2 },
  { to: '/track', label: 'Track Complaint', icon: Search },
  { to: '/', label: 'Public Portal', icon: Home },
];

export default function CitizenLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleLogout = async () => {
    await logout();
    addToast({ title: 'Signed out', description: 'You have exited the Citizen Portal.', type: 'info' });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#263445] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-[#E3E8EF] shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-[#E3E8EF]">
          <Logo to="/" />
        </div>

        <div className="px-4 py-5 flex-1 space-y-1">
          <p className="px-3 pb-2 text-xs font-semibold text-[#718096]">Citizen Portal</p>
          {CITIZEN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#183153] text-white'
                      : 'text-[#263445] hover:bg-[#F5F7FA] hover:text-[#183153]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#E3E8EF] space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-lg bg-[#F5F7FA] border border-[#E3E8EF] flex items-center justify-center text-[#183153]">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#263445] truncate">
                {user?.fullName || 'Citizen Account'}
              </p>
              <p className="text-xs text-[#718096] truncate">
                {user?.email || 'Authenticated Citizen'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-[#263445] border border-[#E3E8EF] rounded-lg hover:bg-[#F5F7FA] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#183153]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full flex flex-col border-r border-[#E3E8EF]">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#E3E8EF]">
              <Logo to="/" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-[#718096] hover:text-[#263445]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 flex-1 space-y-1">
              {CITIZEN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-[#183153] text-white' : 'text-[#263445] hover:bg-[#F5F7FA]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E3E8EF]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-[#263445] border border-[#E3E8EF] rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E3E8EF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E3E8EF] text-[#263445]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#718096]">
              Citizen Service Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/citizen/report"
              className="px-3.5 py-2 text-sm font-semibold text-white bg-[#168C85] hover:bg-[#168C85]/90 rounded-lg transition-colors whitespace-nowrap"
            >
              + Report New Issue
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
