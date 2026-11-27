import { Link } from 'react-router-dom';
import { Building2, Map, ShieldCheck } from 'lucide-react';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { IMAGE_ASSETS } from '../../data/mockData';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-[#168C85]">About the Platform</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#183153] tracking-tight">
            Built for Transparent Municipal Governance
          </h1>
          <p className="text-base text-[#718096] leading-relaxed">
            CivicPulse AI is an intelligent civic issue management interface designed to bridge the gap between neighborhood residents and city engineering departments.
          </p>
          <p className="text-sm text-[#263445] leading-relaxed">
            This frontend demonstration uses realistic sample data mapped across Mathura, Uttar Pradesh, and includes centralized API service layers ready to connect to Python FastAPI endpoints and computer-vision ML triage models.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E3E8EF]">
            <ImageWithFallback
              src={IMAGE_ASSETS.authBuilding}
              alt="Modern municipal civic administration building"
              className="w-full h-full object-cover"
              fallbackTitle="Municipal Administration Building"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-2">
          <Building2 className="w-5 h-5 text-[#168C85]" />
          <h2 className="font-display text-base font-bold text-[#183153]">Department Routing</h2>
          <p className="text-sm text-[#718096] leading-relaxed">
            Structured routing across PWD Roads, Sanitation, Electrical, Jal Nigam, and Drainage divisions.
          </p>
        </div>
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-2">
          <Map className="w-5 h-5 text-[#168C85]" />
          <h2 className="font-display text-base font-bold text-[#183153]">Open Geospatial Standards</h2>
          <p className="text-sm text-[#718096] leading-relaxed">
            Powered by Leaflet and OpenStreetMap for accurate ward-level pinpointing and severity heat mapping.
          </p>
        </div>
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#168C85]" />
          <h2 className="font-display text-base font-bold text-[#183153]">Backend-Ready Architecture</h2>
          <p className="text-sm text-[#718096] leading-relaxed">
            Clean separation between UI views, mock persistence, and FastAPI service contracts.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/report"
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
        >
          Report an Issue
        </Link>
        <Link
          to="/admin"
          className="px-5 py-2.5 text-sm font-semibold text-[#183153] bg-white border border-[#E3E8EF] hover:bg-[#F5F7FA] rounded-lg transition-colors"
        >
          Explore Admin Operations Demo
        </Link>
      </div>
    </div>
  );
}
