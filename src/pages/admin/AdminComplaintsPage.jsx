import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { useComplaints } from '../../context/ComplaintContext';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import {
  COMPLAINT_STATUSES,
  ISSUE_CATEGORIES,
  MUNICIPAL_DEPARTMENTS,
  PRIORITY_LEVELS,
} from '../../data/mockData';

const PRIORITY_WEIGHT = { Critical: 4, High: 3, Medium: 2, Low: 1 };

export default function AdminComplaintsPage() {
  const [searchParams] = useSearchParams();
  const initialDept = searchParams.get('department') || 'All';

  const { complaints, loading, error } = useComplaints();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState(initialDept);
  const [sortField, setSortField] = useState('reportedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  const resetAll = () => {
    setSearch('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setDepartmentFilter('All');
    setCurrentPage(1);
  };

  const filtered = useMemo(() => {
    const items = complaints.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (departmentFilter !== 'All' && item.department !== departmentFilter) return false;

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

    return [...items].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'priority') {
        cmp = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
      } else if (sortField === 'id') {
        cmp = a.id.localeCompare(b.id);
      } else {
        cmp = new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [
    complaints,
    categoryFilter,
    priorityFilter,
    statusFilter,
    departmentFilter,
    search,
    sortField,
    sortOrder,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
            All Complaints
          </h1>
          <p className="text-sm text-[#718096] mt-1">
            Search, filter, inspect AI recommendations, and manage department dispatches.
          </p>
        </div>
        <span className="text-xs font-medium text-[#718096] tabular-nums">
          {filtered.length} of {complaints.length} records displayed
        </span>
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Complaint ID (e.g. CP-2026-1042)..."
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85] focus:bg-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by category"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Categories</option>
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by priority"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Priorities</option>
              {PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Statuses</option>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by department"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Departments</option>
              <option value="Unassigned">Unassigned</option>
              {MUNICIPAL_DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(search ||
          categoryFilter !== 'All' ||
          priorityFilter !== 'All' ||
          statusFilter !== 'All' ||
          departmentFilter !== 'All') && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#168C85] hover:text-[#183153]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center text-sm text-[#718096]">
          Loading complaints from Firestore...
        </div>
      ) : (
        <ComplaintTable
          complaints={filtered}
          mode="admin"
          detailBasePath="/admin/complaints"
          currentPage={currentPage}
          pageSize={8}
          onPageChange={setCurrentPage}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          onResetFilters={resetAll}
        />
      )}
    </div>
  );
}
