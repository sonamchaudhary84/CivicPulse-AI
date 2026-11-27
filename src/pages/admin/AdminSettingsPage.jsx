import { useEffect, useState } from 'react';
import { Save, Server } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { firebaseConfig, isFirebaseConfigured } from '../../config/firebase';
import { useToast } from '../../hooks/useToast';

const ENDPOINTS = [
  { method: 'GET', path: '/api/health', purpose: 'Backend, Firebase, Cloudinary, and ML health check' },
  { method: 'GET', path: '/api/auth/me', purpose: 'Verify Firebase ID token and current user claims' },
  { method: 'POST', path: '/api/auth/logout', purpose: 'Acknowledge client session sign-out' },
  { method: 'POST', path: '/api/uploads/image', purpose: 'Authenticated Cloudinary complaint photo upload (<= 5 MB)' },
  { method: 'POST', path: '/api/complaints/{id}/analyze', purpose: 'Trigger AI image classification & duplicate detection' },
  { method: 'GET', path: '/api/complaints/{id}/predictions', purpose: 'Check AI prediction status for complaint' },
];

export default function AdminSettingsPage() {
  const { addToast } = useToast();

  const [cityName, setCityName] = useState('CivicPulse Municipal Operations');
  const [duplicateRadius, setDuplicateRadius] = useState('100');
  const [autoRouteEnabled, setAutoRouteEnabled] = useState(true);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest('/api/health')
      .then((res) => {
        if (active) setHealth(res);
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    addToast({
      title: 'Preferences saved',
      description: 'Municipal portal configuration updated for this session.',
      type: 'success',
    });
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
          Portal Settings & Backend Integrations
        </h1>
        <p className="text-sm text-[#718096] mt-1">
          Configure operational preferences and verify Firebase, Cloudinary, and AI/ML backend connectivity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSavePreferences}
          className="lg:col-span-6 bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-[#183153] border-b border-[#E3E8EF] pb-3">
            Municipal Administration Preferences
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#263445] mb-1.5">
              Municipality Display Name
            </label>
            <input
              type="text"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263445] mb-1.5">
              Duplicate Detection Radius (meters)
            </label>
            <input
              type="number"
              min="25"
              max="1000"
              value={duplicateRadius}
              onChange={(e) => setDuplicateRadius(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            />
          </div>

          <label className="flex items-center gap-3 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRouteEnabled}
              onChange={(e) => setAutoRouteEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-[#E3E8EF] accent-[#168C85]"
            />
            <span className="text-sm text-[#263445]">
              Allow AI department recommendations once ML service is connected
            </span>
          </label>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[#168C85]" />
              <h2 className="font-display text-base font-bold text-[#183153]">
                Live Backend & Integration Status
              </h2>
            </div>
            <span className="text-xs font-mono text-[#718096]">
              {firebaseConfig.projectId}
            </span>
          </div>

          <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#718096]">Firebase Web SDK</span>
              <span className="font-mono text-[#183153]">
                {isFirebaseConfigured ? 'Configured' : 'Missing VITE_FIREBASE_API_KEY'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#718096]">Cloudinary Uploads</span>
              <span className="font-mono text-[#183153]">
                {health ? (health.cloudinaryConfigured ? 'Configured' : 'Pending Credentials') : 'Checking...'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#718096]">AI / ML Service</span>
              <span className="font-mono text-[#183153]">
                {health ? (health.aiServiceConfigured ? 'Connected' : 'Pending AI_ML_SERVICE_URL') : 'Checking...'}
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#E3E8EF] border border-[#E3E8EF] rounded-lg overflow-hidden">
            {ENDPOINTS.map((ep) => (
              <div key={`${ep.method}-${ep.path}`} className="px-3.5 py-2.5 text-xs flex items-start gap-3">
                <span className="font-mono font-semibold text-[#168C85] w-12 shrink-0">
                  {ep.method}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[#183153] truncate">{ep.path}</p>
                  <p className="text-[#718096] mt-0.5">{ep.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
