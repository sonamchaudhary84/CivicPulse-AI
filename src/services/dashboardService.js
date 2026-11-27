import { ISSUE_CATEGORIES, MUNICIPAL_DEPARTMENTS } from '../data/mockData';

export const dashboardService = {
  async getDashboardStats(complaints = []) {
    const total = complaints.length;
    const pending = complaints.filter((c) =>
      ['Submitted', 'Under Review', 'Assigned'].includes(c.status)
    ).length;
    const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
    const resolvedItems = complaints.filter((c) => c.status === 'Resolved');
    const resolved = resolvedItems.length;
    const critical = complaints.filter(
      (c) => c.priority === 'Critical' && c.status !== 'Resolved'
    ).length;

    let avgResolutionHours = 0;
    if (resolvedItems.length > 0) {
      const totalHours = resolvedItems.reduce((acc, item) => {
        const start = new Date(item.reportedAt).getTime();
        const end = new Date(item.updatedAt || item.reportedAt).getTime();
        if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
          return acc + (end - start) / (1000 * 60 * 60);
        }
        return acc;
      }, 0);
      avgResolutionHours = Math.round(totalHours / resolvedItems.length);
    }

    const categoryMap = {};
    ISSUE_CATEGORIES.forEach((cat) => {
      categoryMap[cat] = 0;
    });
    complaints.forEach((c) => {
      categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
    });

    const byCategory = Object.entries(categoryMap)
      .filter(([, count]) => count > 0)
      .map(([category, count]) => ({ category, count }));

    const statusDistribution = [
      {
        name: 'Submitted / Review',
        value: complaints.filter((c) => ['Submitted', 'Under Review'].includes(c.status)).length,
        color: '#D6A83E',
      },
      {
        name: 'Assigned',
        value: complaints.filter((c) => c.status === 'Assigned').length,
        color: '#E58B35',
      },
      {
        name: 'In Progress',
        value: inProgress,
        color: '#168C85',
      },
      {
        name: 'Resolved',
        value: resolved,
        color: '#27845B',
      },
      {
        name: 'Rejected',
        value: complaints.filter((c) => c.status === 'Rejected').length,
        color: '#718096',
      },
    ].filter((s) => s.value > 0);

    const byDepartment = MUNICIPAL_DEPARTMENTS.map((dept) => {
      const assigned = complaints.filter((c) => c.department === dept.name);
      return {
        department: dept.shortName,
        fullName: dept.name,
        total: assigned.length,
        resolved: assigned.filter((c) => c.status === 'Resolved').length,
        active: assigned.filter((c) => c.status !== 'Resolved' && c.status !== 'Rejected').length,
      };
    });

    // Aggregate monthly trends directly from real Firestore complaints
    const monthBuckets = new Map();
    complaints.forEach((c) => {
      const d = new Date(c.reportedAt);
      if (Number.isNaN(d.getTime())) return;
      const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      const current = monthBuckets.get(sortKey) || { sortKey, month: label, reported: 0, resolved: 0 };
      current.reported += 1;
      if (c.status === 'Resolved') {
        current.resolved += 1;
      }
      monthBuckets.set(sortKey, current);
    });
    const monthlyTrends = Array.from(monthBuckets.values())
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map(({ month, reported, resolved: resCount }) => ({
        month,
        reported,
        resolved: resCount,
      }));

    // Aggregate zone/ward statistics directly from real Firestore complaints
    const regionMap = new Map();
    complaints.forEach((c) => {
      const region = (c.location?.ward || 'Unassigned Zone').trim() || 'Unassigned Zone';
      const current = regionMap.get(region) || { region, total: 0, resolved: 0, pending: 0 };
      current.total += 1;
      if (c.status === 'Resolved') {
        current.resolved += 1;
      } else if (c.status !== 'Rejected') {
        current.pending += 1;
      }
      regionMap.set(region, current);
    });
    const byRegion = Array.from(regionMap.values()).sort((a, b) => b.total - a.total);

    return {
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        critical,
        avgResolutionHours,
      },
      byCategory,
      statusDistribution,
      byDepartment,
      monthlyTrends,
      byRegion,
    };
  },
};
