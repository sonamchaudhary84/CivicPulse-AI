import { useEffect, useState } from 'react';
import { useComplaints } from '../../context/ComplaintContext';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/dashboard/StatCard';
import CategoryBarChart from '../../components/charts/CategoryBarChart';
import DepartmentBarChart from '../../components/charts/DepartmentBarChart';
import RegionBarChart from '../../components/charts/RegionBarChart';
import ComplaintsTrendChart from '../../components/charts/ComplaintsTrendChart';
import StatusDonutChart from '../../components/charts/StatusDonutChart';

export default function AdminAnalyticsPage() {
  const { complaints, loading, error } = useComplaints();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    let active = true;
    dashboardService.getDashboardStats(complaints).then((res) => {
      if (active) setAnalytics(res);
    });
    return () => {
      active = false;
    };
  }, [complaints]);

  const summary = analytics?.summary || {
    total: complaints.length,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    avgResolutionHours: 36,
  };

  const resolutionRate =
    summary.total > 0 ? Math.round((summary.resolved / summary.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
          Municipal Analytics
        </h1>
        <p className="text-sm text-[#718096] mt-1">
          Category, department, ward-level, and monthly trend performance computed from live Firestore records.
        </p>
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {loading && complaints.length === 0 && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl px-4 py-3 text-xs text-[#718096]">
          Loading live analytics from Firestore...
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Resolved vs Pending"
          value={`${summary.resolved} / ${summary.pending + summary.inProgress}`}
          subtitle="Closed vs open queue"
          tone="teal"
        />
        <StatCard
          label="Resolution Rate"
          value={`${resolutionRate}%`}
          subtitle="Current registry ratio"
          tone="resolved"
        />
        <StatCard
          label="Average Resolution Time"
          value={`${summary.avgResolutionHours} hrs`}
          subtitle="From reported to resolved"
        />
        <StatCard
          label="Total Tracked Issues"
          value={summary.total}
          subtitle="Across 6 departments"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <CategoryBarChart data={analytics?.byCategory || []} />
        </div>
        <div className="lg:col-span-6">
          <DepartmentBarChart data={analytics?.byDepartment || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RegionBarChart data={analytics?.byRegion || []} />
        </div>
        <div className="lg:col-span-5">
          <StatusDonutChart data={analytics?.statusDistribution || []} />
        </div>
      </div>

      <ComplaintsTrendChart
        data={analytics?.monthlyTrends || []}
        title="Monthly Complaint Trends"
        subtitle="Comparison of citizen reports received vs resolved over time"
      />
    </div>
  );
}
