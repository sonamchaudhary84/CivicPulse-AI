import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import Logo from '../../components/common/Logo';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { IMAGE_ASSETS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { formatAuthOrFirestoreError } from '../../services/authService';
import { useToast } from '../../hooks/useToast';

export default function LoginPage() {
  const location = useLocation();
  const initialRole = location.state?.from?.pathname?.startsWith('/admin') ? 'admin' : 'citizen';

  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const { login, loading, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      const user = await login({
        email: email.trim(),
        password,
        rememberMe,
        expectedRole: selectedRole,
      });

      if (selectedRole === 'admin' && user?.role !== 'admin') {
        setError(
          'Access denied: This account does not have Administrator privileges. Only authorized municipal staff with role "admin" can sign in to the Administrator Console.'
        );
        return;
      }

      const targetPortal = selectedRole === 'admin' && user?.role === 'admin' ? '/admin' : '/citizen';

      addToast({
        title: `Welcome, ${user.fullName}`,
        description:
          targetPortal === '/admin'
            ? 'Signed in to Municipal Administration Console.'
            : 'Signed in to Citizen Portal.',
        type: 'success',
      });

      const redirectFrom = location.state?.from?.pathname;
      if (
        redirectFrom &&
        (targetPortal === '/admin' || !redirectFrom.startsWith('/admin'))
      ) {
        navigate(redirectFrom, { replace: true });
      } else {
        navigate(targetPortal, { replace: true });
      }
    } catch (err) {
      setError(formatAuthOrFirestoreError(err, 'Unable to sign in.'));
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split: Civic Building Photography */}
      <div className="hidden lg:block lg:col-span-5 relative bg-[#183153]">
        <ImageWithFallback
          src={IMAGE_ASSETS.authBuilding}
          alt="Municipal administration building plaza"
          className="w-full h-full object-cover opacity-85"
          fallbackTitle="Municipal Administration Building"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#183153]/95 via-[#183153]/50 to-[#183153]/30 p-10 flex flex-col justify-between">
          <Logo to="/" light />
          <div className="space-y-3 text-white max-w-md">
            <p className="text-xs font-semibold text-[#168C85] bg-white/95 inline-block px-2.5 py-1 rounded">
              Better Cities Begin With Your Voice.
            </p>
            <h2 className="font-display text-2xl font-bold leading-snug">
              Unified Civic Reporting & Municipal Dispatch
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Sign in as a citizen to monitor reported neighborhood issues, or access the municipal administration workspace with an authorized staff account.
            </p>
          </div>
        </div>
      </div>

      {/* Right Split: Login Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-10">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="lg:hidden">
            <Logo to="/" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
              Sign in to CivicPulse AI
            </h1>
            <p className="text-sm text-[#718096]">
              Select your portal and sign in with your Firebase account credentials.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="flex items-start gap-2.5 bg-[#E58B35]/10 border border-[#E58B35]/35 rounded-xl p-3.5 text-xs text-[#263445]">
              <AlertCircle className="w-4 h-4 text-[#B45D12] shrink-0 mt-0.5" />
              <p>
                Firebase Web API key is not configured yet. Add <span className="font-mono">VITE_FIREBASE_API_KEY</span> in your environment configuration to enable sign-in.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-7 space-y-4"
            noValidate
          >
            <div>
              <span className="block text-xs font-semibold text-[#263445] mb-1.5">
                Login As
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('citizen');
                    setError('');
                  }}
                  aria-pressed={selectedRole === 'citizen'}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedRole === 'citizen'
                      ? 'bg-[#183153] text-white border-[#183153]'
                      : 'bg-[#F5F7FA] text-[#263445] border-[#E3E8EF] hover:border-[#168C85]'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Citizen</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('admin');
                    setError('');
                  }}
                  aria-pressed={selectedRole === 'admin'}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedRole === 'admin'
                      ? 'bg-[#183153] text-white border-[#183153]'
                      : 'bg-[#F5F7FA] text-[#263445] border-[#E3E8EF] hover:border-[#168C85]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Administrator</span>
                </button>
              </div>
              {selectedRole === 'admin' && (
                <p className="text-[11px] text-[#718096] mt-1.5">
                  Restricted to authorized municipal staff accounts configured with administrator role in Firestore.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={selectedRole === 'admin' ? 'admin@civicpulse.gov.in' : 'name@example.com'}
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#263445]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-[#263445] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E3E8EF] accent-[#168C85]"
                />
                <span>Remember me</span>
              </label>
              <Link to="/" className="text-xs font-medium text-[#168C85] hover:underline">
                Back to Home
              </Link>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#D94848] bg-[#D94848]/8 border border-[#D94848]/25 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 disabled:opacity-60 rounded-lg transition-colors"
            >
              {loading
                ? 'Signing in...'
                : selectedRole === 'admin'
                ? 'Login as Administrator'
                : 'Login as Citizen'}
            </button>
          </form>

          <p className="text-center text-sm text-[#718096]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#168C85] hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
