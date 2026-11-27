import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin } from 'lucide-react';
import { useComplaints } from '../../context/ComplaintContext';
import AdminComplaintMapView from '../../components/maps/AdminComplaintMapView';
import { PriorityIndicator, StatusIndicator } from '../../components/common/StatusBadge';

const PRIORITY_FILTER_OPTIONS = [
  { key: 'All', label: 'All Complaints', color: '#183153' },
  { key: 'Critical', label: 'Critical', color: '#D94848' },
  { key: 'High', label: 'High', color: '#E58B35' },
  { key: 'Medium', label: 'Medium', color: '#D6A83E' },
  { key: 'Low', label: 'Low', color: '#27845B' },
];

export default function AdminMapPage() {
  const { complaints, loading, error } = useComplaints();
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = useMemo(() => {
    if (priorityFilter === 'All') return complaints;
    return complaints.filter((c) => c.priority === priorityFilter);
  }, [complaints, priorityFilter]);

  const counts = useMemo(() => {
    return {
      All: complaints.length,
      Critical: complaints.filter((c) => c.priority === 'Critical').length,
      High: complaints.filter((c) => c.priority === 'High').length,
      Medium: complaints.filter((c) => c.priority === 'Medium').length,
      Low: complaints.filter((c) => c.priority === 'Low').length,
    };
  }, [complaints]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
            Geospatial Complaint Map
          </h1>
          <p className="text-sm text-[#718096] mt-1">
            Interactive OpenStreetMap distribution of live citizen complaint coordinates.
          </p>
        </div>

        {/* Priority Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E3E8EF] rounded-xl">
          {PRIORITY_FILTER_OPTIONS.map((opt) => {
            const active = priorityFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPriorityFilter(opt.key)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#183153] text-white'
                    : 'text-[#263445] hover:bg-[#F5F7FA]'
                }`}
              >
                {opt.key !== 'All' && (
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: opt.color }}
                    aria-hidden="true"
                  />
                )}
                <span>{opt.label}</span>
                <span className={`font-mono tabular-nums ${active ? 'text-white/80' : 'text-[#718096]'}`}>
                  ({counts[opt.key]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {loading && complaints.length === 0 && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl px-4 py-3 text-xs text-[#718096]">
          Loading complaint coordinates from Firestore...
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-9">
          <AdminComplaintMapView
            complaints={filtered}
            detailBasePath="/admin/complaints"
            heightClass="h-[460px] sm:h-[580px]"
          />
        </div>

        {/* Summary Panel Alongside Map */}
        <aside className="xl:col-span-3 bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E3E8EF] space-y-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#183153]">Plotted Complaints</h2>
              <span className="font-mono text-xs font-semibold text-[#168C85] tabular-nums">
                {filtered.length} pins
              </span>
            </div>
            <p className="text-xs text-[#718096]">
              Click any map pin for details or jump to a ticket below.
            </p>
          </div>

          <div className="px-4 py-3 border-b border-[#E3E8EF] bg-[#F5F7FA] grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#D94848]" aria-hidden="true" />
              <span>Critical: {counts.Critical}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#E58B35]" aria-hidden="true" />
              <span>High: {counts.High}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#D6A83E]" aria-hidden="true" />
              <span>Medium: {counts.Medium}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#27845B]" aria-hidden="true" />
              <span>Low: {counts.Low}</span>
            </div>
          </div>

          <div className="divide-y divide-[#E3E8EF] max-h-[420px] overflow-y-auto">
            {filtered.map((item) => (
              <Link
                key={item.id}
                to={`/admin/complaints/${item.id}`}
                className="block p-4 hover:bg-[#F5F7FA] transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#183153]">{item.id}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#718096]" />
                </div>
                <p className="text-xs font-semibold text-[#263445] line-clamp-1">{item.title}</p>
                <div className="flex items-center gap-1 text-[11px] text-[#718096]">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{item.location.ward}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <PriorityIndicator priority={item.priority} />
                  <StatusIndicator status={item.status} />
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
