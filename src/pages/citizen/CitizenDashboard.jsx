import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import StatCard from '../../components/dashboard/StatCard';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import { COMPLAINT_STATUSES, ISSUE_CATEGORIES } from '../../data/mockData';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { complaints, loading, error } = useComplaints();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const myComplaints = useMemo(() => {
    if (!user?.uid) return [];
    if (user.role === 'admin') return complaints;
    return complaints.filter((c) => c.userId === user.uid || c.citizenId === user.uid);
  }, [complaints, user?.uid, user?.role]);

  const stats = useMemo(() => {
    const total = myComplaints.length;
    const pending = myComplaints.filter((c) =>
      ['Submitted', 'Under Review', 'Assigned'].includes(c.status)
    ).length;
    const inProgress = myComplaints.filter((c) => c.status === 'In Progress').length;
    const resolved = myComplaints.filter((c) => c.status === 'Resolved').length;
    return { total, pending, inProgress, resolved };
  }, [myComplaints]);

  const filtered = useMemo(() => {
    return myComplaints.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.location.address.toLowerCase().includes(q) ||
          item.location.ward.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [myComplaints, statusFilter, categoryFilter, search]);

  const hasActiveFilters = Boolean(search.trim() || statusFilter !== 'All' || categoryFilter !== 'All');

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
            Welcome back{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-sm text-[#718096] mt-1">
            Monitor your reported civic issues and track municipal resolution updates.
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Report New Issue</span>
        </Link>
      </div>

      {/* Quick Navigation Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#718096]">
          Showing complaints registered under your account
        </p>
        <Link
          to="/citizen/complaints"
          className="text-xs font-semibold text-[#168C85] hover:text-[#183153]"
        >
          Open My Complaints Page →
        </Link>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Complaints" value={stats.total} subtitle="Your submitted reports" />
        <StatCard label="Pending" value={stats.pending} subtitle="Submitted & assigned" tone="high" />
        <StatCard label="In Progress" value={stats.inProgress} subtitle="Active field work" tone="teal" />
        <StatCard label="Resolved" value={stats.resolved} subtitle="Closed & verified" tone="resolved" />
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Complaint ID, title, or street address..."
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85] focus:bg-white"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className="px-3.5 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
          >
            <option value="All">All Statuses</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by category"
            className="px-3.5 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
          >
            <option value="All">All Categories</option>
            {ISSUE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#183153]">Recent Complaints</h2>
          <span className="text-xs text-[#718096] tabular-nums">{filtered.length} records</span>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center text-sm text-[#718096]">
            Loading complaints...
          </div>
        ) : myComplaints.length === 0 ? (
          <ComplaintTable
            complaints={[]}
            mode="citizen"
            detailBasePath="/citizen/complaints"
            emptyTitle="No personal complaints submitted yet"
            emptyDescription="You have not filed any civic issues yet. Submit a new report with a photograph and OpenStreetMap location."
            onResetFilters={() => navigate('/citizen/report')}
          />
        ) : (
          <ComplaintTable
            complaints={filtered}
            mode="citizen"
            detailBasePath="/citizen/complaints"
            currentPage={currentPage}
            pageSize={5}
            onPageChange={setCurrentPage}
            onResetFilters={hasActiveFilters ? resetFilters : undefined}
            emptyTitle="No matching complaints"
            emptyDescription="Adjust your search or filter selections to view your submitted complaints."
          />
        )}
      </div>
    </div>
  );
}
