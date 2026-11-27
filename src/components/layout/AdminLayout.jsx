import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/complaints', label: 'All Complaints', icon: ClipboardList },
  { to: '/admin/map', label: 'Complaint Map', icon: Map },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const ROUTE_LABELS = {
  '/admin': 'Overview',
  '/admin/complaints': 'All Complaints',
  '/admin/map': 'Complaint Map',
  '/admin/departments': 'Departments',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const headerActionsRef = useRef(null);

  const { user, logout } = useAuth();
  const { complaints } = useComplaints();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  useEffect(() => {
    const handleOutside = (event) => {
      if (headerActionsRef.current && !headerActionsRef.current.contains(event.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const currentSection = useMemo(() => {
    if (location.pathname.startsWith('/admin/complaints/')) {
      return 'Complaint Inspection';
    }
    return ROUTE_LABELS[location.pathname] || 'Municipal Operations';
  }, [location.pathname]);

  const urgentNotifications = useMemo(() => {
    return complaints
      .filter((c) => c.priority === 'Critical' || c.status === 'Submitted')
      .slice(0, 4);
  }, [complaints]);

  const handleLogout = async () => {
    await logout();
    addToast({
      title: 'Signed out',
      description: 'Municipal Administrator session closed.',
      type: 'info',
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#263445] flex">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#183153] text-white shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-white/10">
          <Logo to="/admin" light />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Admin Navigation">
          <p className="px-3 pb-2 text-xs font-medium text-white/60">
            Municipal Administration
          </p>
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#168C85] text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Citizen View</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#183153]/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-[#183153] text-white h-full flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <Logo to="/admin" light />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-white/75 hover:text-white"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-[#168C85] text-white' : 'text-white/80 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/85 hover:bg-white/10"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E3E8EF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E3E8EF] text-[#263445]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#718096] hidden sm:inline">Municipal Control</span>
              <span className="text-[#718096] hidden sm:inline">/</span>
              <span className="font-semibold text-[#183153] truncate">{currentSection}</span>
            </div>
          </div>

          <div ref={headerActionsRef} className="flex items-center gap-3 shrink-0 relative">
            {/* Notification Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E3E8EF] bg-white text-[#263445] hover:bg-[#F5F7FA] transition-colors"
                aria-label="View complaint alerts"
                aria-expanded={notifOpen}
              >
                <Bell className="w-4 h-4" />
                {urgentNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded bg-[#D94848] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {urgentNotifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E3E8EF] rounded-xl shadow-sm z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E3E8EF] flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#183153]">Priority Queue Alerts</span>
                    <span className="text-xs text-[#718096] tabular-nums">
                      {urgentNotifications.length} active
                    </span>
                  </div>
                  <div className="divide-y divide-[#E3E8EF] max-h-72 overflow-y-auto">
                    {urgentNotifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#718096]">No critical alerts pending.</p>
                    ) : (
                      urgentNotifications.map((item) => (
                        <Link
                          key={item.id}
                          to={`/admin/complaints/${item.id}`}
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-3 hover:bg-[#F5F7FA] transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs text-[#718096] tabular-nums">
                            <span className="font-mono font-medium text-[#183153]">{item.id}</span>
                            <span>{formatDate(item.reportedAt)}</span>
                          </div>
                          <p className="text-xs font-medium text-[#263445] mt-1 line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#718096] mt-0.5">
                            {item.priority} · {item.status}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-lg border border-[#E3E8EF] bg-white hover:bg-[#F5F7FA] transition-colors"
                aria-expanded={profileOpen}
              >
                <div className="w-7 h-7 rounded-md bg-[#183153] text-white text-xs font-semibold flex items-center justify-center">
                  {(user?.fullName || 'MC').slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#263445] leading-tight whitespace-nowrap">
                    {user?.fullName || 'Municipal Admin'}
                  </p>
                  <p className="text-[11px] text-[#718096] leading-tight whitespace-nowrap">
                    Operations Desk
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#718096]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E3E8EF] rounded-xl shadow-sm z-50 py-1.5">
                  <div className="px-4 py-2 border-b border-[#E3E8EF]">
                    <p className="text-xs font-semibold text-[#263445] truncate">
                      {user?.fullName || 'Municipal Commissioner Desk'}
                    </p>
                    <p className="text-[11px] text-[#718096] truncate">
                      {user?.email || 'admin@mathura-demo.gov.in'}
                    </p>
                  </div>
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2 text-sm text-[#263445] hover:bg-[#F5F7FA]"
                  >
                    Portal Settings
                  </Link>
                  <Link
                    to="/citizen"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2 text-sm text-[#263445] hover:bg-[#F5F7FA]"
                  >
                    Switch to Citizen View
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[#D94848] hover:bg-[#F5F7FA]"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
