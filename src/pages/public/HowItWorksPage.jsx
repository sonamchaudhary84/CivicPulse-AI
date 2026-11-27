import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Cpu, MapPinned, Wrench } from 'lucide-react';

const WORKFLOW = [
  {
    step: 'Step 01',
    title: 'Citizen Submits Photo & Description',
    icon: Camera,
    body: 'Residents capture an on-site image of potholes, garbage piles, broken streetlights, or water leaks and describe the severity or traffic impact.',
  },
  {
    step: 'Step 02',
    title: 'Geotagged Location Pinning',
    icon: MapPinned,
    body: 'Using Leaflet and OpenStreetMap, the reporter clicks the exact road segment or uses GPS coordinates so field crews do not waste time searching.',
  },
  {
    step: 'Step 03',
    title: 'AI Triage & Duplicate Detection (ML Pipeline)',
    icon: Cpu,
    body: 'Once linked to the FastAPI AI/ML service, uploaded photos are analyzed to suggest the category, flag nearby duplicate complaints within the same radius, and recommend priority.',
  },
  {
    step: 'Step 04',
    title: 'Department Dispatch & Public Tracking',
    icon: Wrench,
    body: 'Municipal engineers review the ticket, assign it to the responsible department (PWD, Sanitation, Jal Nigam, or Electrical), and update status through resolution.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold text-[#168C85]">Platform Workflow</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#183153] tracking-tight">
          How CivicPulse AI Works
        </h1>
        <p className="text-base text-[#718096] leading-relaxed">
          From initial citizen observation to verified municipal repair, every complaint follows an auditable five-stage lifecycle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WORKFLOW.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#168C85]">{item.step}</span>
                <Icon className="w-5 h-5 text-[#183153]" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#183153]">{item.title}</h2>
              <p className="text-sm text-[#718096] leading-relaxed">{item.body}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#183153]">
            Ready to test the reporting flow?
          </h3>
          <p className="text-sm text-[#718096] mt-1">
            Submit a demonstration report with an uploaded image and map coordinates.
          </p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap"
        >
          <span>Report an Issue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
