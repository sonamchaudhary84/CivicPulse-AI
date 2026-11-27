import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import { COMPLAINT_STATUSES, ISSUE_CATEGORIES } from '../../data/mockData';

export default function MyComplaintsPage() {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
            My Complaints
          </h1>
          <p className="text-sm text-[#718096] mt-1">
            All civic issue reports submitted under {user?.fullName || 'your account'} ({myComplaints.length} total).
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
            placeholder="Search your Complaint ID, title, or location..."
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

      {loading ? (
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center text-sm text-[#718096]">
          Loading your complaints...
        </div>
      ) : myComplaints.length === 0 ? (
        <ComplaintTable
          complaints={[]}
          mode="citizen"
          detailBasePath="/citizen/complaints"
          emptyTitle="You have not submitted any complaints yet"
          emptyDescription="Submit your first civic issue report with a photo and OpenStreetMap location to track its resolution here."
          onResetFilters={() => navigate('/citizen/report')}
        />
      ) : (
        <ComplaintTable
          complaints={filtered}
          mode="citizen"
          detailBasePath="/citizen/complaints"
          currentPage={currentPage}
          pageSize={6}
          onPageChange={setCurrentPage}
          emptyTitle="No matching complaints"
          emptyDescription="No submitted complaints match your current search or filter criteria."
          onResetFilters={hasActiveFilters ? resetFilters : undefined}
        />
      )}
    </div>
  );
}
