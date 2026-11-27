import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import Logo from '../../components/common/Logo';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { IMAGE_ASSETS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { formatAuthOrFirestoreError } from '../../services/authService';
import { useToast } from '../../hooks/useToast';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const { register, loading, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s-]{10,15}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const user = await register({
        fullName: form.fullName,
        email: form.email,
        mobile: form.mobile,
        password: form.password,
      });
      addToast({
        title: 'Registration complete',
        description: `Citizen account created for ${user.fullName}.`,
        type: 'success',
      });
      navigate('/citizen', { replace: true });
    } catch (err) {
      setError(formatAuthOrFirestoreError(err, 'Registration failed.'));
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split */}
      <div className="hidden lg:block lg:col-span-5 relative bg-[#183153]">
        <ImageWithFallback
          src={IMAGE_ASSETS.authBuilding}
          alt="Municipal civic administration building"
          className="w-full h-full object-cover opacity-85"
          fallbackTitle="Municipal Administration Building"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#183153]/95 via-[#183153]/50 to-[#183153]/30 p-10 flex flex-col justify-between">
          <Logo to="/" light />
          <div className="space-y-3 text-white max-w-md">
            <p className="text-xs font-semibold text-[#168C85] bg-white/95 inline-block px-2.5 py-1 rounded">
              Citizen Registration
            </p>
            <h2 className="font-display text-2xl font-bold leading-snug">
              Join Your Neighborhood Civic Network
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Register once to submit geo-tagged infrastructure reports, receive status updates, and track municipal resolution timelines.
            </p>
          </div>
        </div>
      </div>

      {/* Right Split */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-10">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="lg:hidden">
            <Logo to="/" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
              Create your account
            </h1>
            <p className="text-sm text-[#718096]">
              Register as a citizen to report civic issues and track municipal action.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="flex items-start gap-2.5 bg-[#E58B35]/10 border border-[#E58B35]/35 rounded-xl p-3.5 text-xs text-[#263445]">
              <AlertCircle className="w-4 h-4 text-[#B45D12] shrink-0 mt-0.5" />
              <p>
                Firebase Web API key is not configured yet. Add <span className="font-mono">VITE_FIREBASE_API_KEY</span> in your environment configuration to enable registration.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-7 space-y-4"
            noValidate
          >
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-mobile" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => updateField('mobile', e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Create a password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#263445]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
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
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="text-center text-sm text-[#718096]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#168C85] hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
