import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Clock, Phone } from 'lucide-react';
import { MUNICIPAL_DEPARTMENTS } from '../../data/mockData';
import { useComplaints } from '../../context/ComplaintContext';

export default function AdminDepartmentsPage() {
  const { complaints, loading, error } = useComplaints();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
          Municipal Departments
        </h1>
        <p className="text-sm text-[#718096] mt-1">
          Active complaint workloads, SLA targets, and supervisory contacts across city divisions.
        </p>
      </div>

      {error && (
        <div className="bg-[#D94848]/8 border border-[#D94848]/25 rounded-xl px-4 py-3 text-xs font-medium text-[#D94848]">
          {error}
        </div>
      )}

      {loading && complaints.length === 0 && (
        <div className="bg-white border border-[#E3E8EF] rounded-xl px-4 py-3 text-xs text-[#718096]">
          Loading department workloads from Firestore...
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {MUNICIPAL_DEPARTMENTS.map((dept) => {
          const deptComplaints = complaints.filter((c) => c.department === dept.name);
          const active = deptComplaints.filter(
            (c) => c.status !== 'Resolved' && c.status !== 'Rejected'
          ).length;
          const resolved = deptComplaints.filter((c) => c.status === 'Resolved').length;

          return (
            <div
              key={dept.id}
              className="bg-white border border-[#E3E8EF] rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F5F7FA] border border-[#E3E8EF] flex items-center justify-center text-[#183153]">
                    <Building2 className="w-5 h-5 text-[#168C85]" />
                  </div>
                  <span className="text-xs font-mono text-[#718096] tabular-nums">
                    Ext. {dept.contactExt}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-base font-bold text-[#183153]">
                    {dept.name}
                  </h2>
                  <p className="text-xs text-[#718096] mt-0.5">Head: {dept.head}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3">
                    <p className="text-xs text-[#718096]">Active Queue</p>
                    <p className="font-display text-xl font-bold text-[#E58B35] tabular-nums mt-0.5">
                      {active}
                    </p>
                  </div>
                  <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3">
                    <p className="text-xs text-[#718096]">Resolved</p>
                    <p className="font-display text-xl font-bold text-[#27845B] tabular-nums mt-0.5">
                      {resolved}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E3E8EF] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#718096] tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>SLA: {dept.slaHours} hrs</span>
                </span>
                <Link
                  to={`/admin/complaints?department=${encodeURIComponent(dept.name)}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#168C85] hover:text-[#183153]"
                >
                  <span>View Tickets</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 flex items-center gap-3 text-xs text-[#718096]">
        <Phone className="w-4 h-4 text-[#168C85] shrink-0" />
        <p>
          Department assignment rules and SLA escalation matrices will synchronize directly with FastAPI backend endpoints once configured.
        </p>
      </div>
    </div>
  );
}
