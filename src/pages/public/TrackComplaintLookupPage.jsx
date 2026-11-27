import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { complaintService } from '../../services/complaintService';
import { PriorityIndicator, StatusIndicator } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function TrackComplaintLookupPage() {
  const [complaintId, setComplaintId] = useState('');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  const { user, authReady } = useAuth();
  const { complaints, loading } = useComplaints();
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = complaintId.trim();

    if (!user) {
      setError('Please sign in to look up your private complaint records.');
      return;
    }

    if (!trimmed) {
      setError('Please enter a Complaint ID (for example, CP-2026-104201).');
      return;
    }

    const match = complaints.find((c) => c.id.toLowerCase() === trimmed.toLowerCase());
    if (match) {
      navigate(`/track/${match.id}`);
      return;
    }

    setSearching(true);
    try {
      const record = await complaintService.getComplaintById(trimmed, {
        uid: user.uid,
        role: user.role,
      });
      navigate(`/track/${record.id}`);
    } catch {
      setError(`No accessible complaint found matching "${trimmed}".`);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#168C85]">Complaint Tracker</p>
        <h1 className="font-display text-3xl font-bold text-[#183153] tracking-tight">
          Track Complaint Status
        </h1>
        <p className="text-sm sm:text-base text-[#718096]">
          Enter your CivicPulse Complaint ID to inspect AI analysis status, department assignment, and timeline progress.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4"
      >
        <label htmlFor="track-id-input" className="block text-sm font-semibold text-[#263445]">
          Complaint Reference ID
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="track-id-input"
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder="e.g. CP-2026-104201"
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            <span>{searching ? 'Checking...' : 'Track Status'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {error && <p className="text-xs font-medium text-[#D94848]">{error}</p>}
      </form>

      <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E3E8EF] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#183153]">
            Your Recent Complaints
          </h2>
          <span className="text-xs text-[#718096]">
            {user ? 'Click any row to view timeline' : 'Sign in required for private records'}
          </span>
        </div>

        <div className="divide-y divide-[#E3E8EF]">
          {!authReady || loading ? (
            <p className="px-6 py-6 text-sm text-[#718096]">Loading complaints...</p>
          ) : !user ? (
            <div className="px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#168C85] mt-0.5 shrink-0" />
                <p className="text-sm text-[#718096]">
                  Citizen complaint records are private. Sign in to inspect your submitted complaints and status updates.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            </div>
          ) : complaints.length === 0 ? (
            <div className="px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#718096]">No complaints found under your account yet.</p>
              <Link
                to="/citizen/report"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Report an Issue
              </Link>
            </div>
          ) : (
            complaints.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                to={`/track/${item.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-[#F5F7FA] transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#718096]">
                    <span className="font-mono font-semibold text-[#183153]">{item.id}</span>
                    <span>·</span>
                    <span>{item.category}</span>
                    <span>·</span>
                    <span className="tabular-nums">{formatDate(item.reportedAt)}</span>
                  </div>
                  <p className="text-sm font-medium text-[#263445] truncate">{item.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriorityIndicator priority={item.priority} />
                  <StatusIndicator status={item.status} />
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
