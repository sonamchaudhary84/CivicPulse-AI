import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E3E8EF] rounded-xl px-6 py-5 text-sm text-[#718096]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === 'admin' ? '/admin' : '/citizen';
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E3E8EF] rounded-xl p-6 text-center space-y-4">
          <div className="mx-auto w-11 h-11 rounded-lg bg-[#D94848]/10 border border-[#D94848]/25 flex items-center justify-center text-[#D94848]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-bold text-[#183153]">
              Access Restricted
            </h1>
            <p className="text-sm text-[#718096]">
              Your account role does not have permission to access this portal.
            </p>
          </div>
          <Link
            to={fallbackPath}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
          >
            Return to Your Portal
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
