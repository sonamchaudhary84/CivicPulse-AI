import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useComplaints } from '../../context/ComplaintContext';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/dashboard/StatCard';
import CategoryBarChart from '../../components/charts/CategoryBarChart';
import StatusDonutChart from '../../components/charts/StatusDonutChart';
import ComplaintsTrendChart from '../../components/charts/ComplaintsTrendChart';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import { COMPLAINT_STATUSES, PRIORITY_LEVELS } from '../../data/mockData';

const PRIORITY_WEIGHT = { Critical: 4, High: 3, Medium: 2, Low: 1 };

export default function AdminOverviewPage() {
  const { complaints, loading, error } = useComplaints();
  const [statsData, setStatsData] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortField, setSortField] = useState('reportedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    dashboardService.getDashboardStats(complaints).then((res) => {
      if (active) setStatsData(res);
    });
    return () => {
      active = false;
    };
  }, [complaints]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  const filteredSorted = useMemo(() => {
    const filtered = complaints.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.location.address.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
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
  }, [complaints, statusFilter, priorityFilter, search, sortField, sortOrder]);

  const summary = statsData?.summary || {
    total: complaints.length,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
            Municipal Operations Overview
          </h1>
          <p className="text-sm text-[#718096] mt-1">
            Live administrative control view across civic wards and municipal departments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/map"
            className="px-4 py-2 text-sm font-medium text-[#183153] bg-white border border-[#E3E8EF] hover:bg-[#F5F7FA] rounded-lg transition-colors whitespace-nowrap"
          >
            Open Complaint Map
          </Link>
          <Link
            to="/admin/complaints"
            className="px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap"
          >
            Manage All Tickets
          </Link>
        </div>
      </div>

      {/* 5 Statistic Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Total Complaints" value={summary.total} subtitle="All logged reports" />
        <StatCard
          label="Pending Complaints"
          value={summary.pending}
          subtitle="Awaiting field work"
          tone="high"
        />
        <StatCard
          label="In Progress"
          value={summary.inProgress}
          subtitle="Crew actively assigned"
          tone="teal"
        />
        <StatCard
          label="Resolved"
          value={summary.resolved}
          subtitle="Verified closed"
          tone="resolved"
        />
        <StatCard
          label="Critical Issues"
          value={summary.critical}
          subtitle="Active high-risk alerts"
          tone="critical"
        />
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <CategoryBarChart data={statsData?.byCategory || []} />
        </div>
        <div className="lg:col-span-3">
          <StatusDonutChart data={statsData?.statusDistribution || []} />
        </div>
        <div className="lg:col-span-4">
          <ComplaintsTrendChart data={statsData?.monthlyTrends || []} />
        </div>
      </div>

      {/* Recent Complaints Table with Search, Filter, Sort, Pagination */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#183153]">
            Recent Complaints Queue
          </h2>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#718096] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search ID, location, dept..."
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
              className="px-3 py-2 text-xs bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Statuses</option>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by priority"
              className="px-3 py-2 text-xs bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            >
              <option value="All">All Priorities</option>
              {PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center text-sm text-[#718096]">
            Loading complaints from Firestore...
          </div>
        ) : (
          <ComplaintTable
            complaints={filteredSorted}
            mode="admin"
            detailBasePath="/admin/complaints"
            currentPage={currentPage}
            pageSize={6}
            onPageChange={setCurrentPage}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
            onResetFilters={() => {
              setSearch('');
              setStatusFilter('All');
              setPriorityFilter('All');
              setCurrentPage(1);
            }}
          />
        )}
      </div>
    </div>
  );
}
