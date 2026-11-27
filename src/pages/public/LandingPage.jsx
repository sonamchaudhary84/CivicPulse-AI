import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Camera,
  Construction,
  Droplets,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Trash2,
  Waves,
} from 'lucide-react';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { IMAGE_ASSETS, LANDING_DEMO_METRICS } from '../../data/mockData';

const STEPS = [
  {
    number: '01',
    title: 'Report an Issue',
    description:
      'Capture a clear photograph of the civic problem, write a brief description, and select an initial issue category.',
  },
  {
    number: '02',
    title: 'Share Location',
    description:
      'Pin the exact street or landmark on the interactive OpenStreetMap view or detect your current GPS coordinates.',
  },
  {
    number: '03',
    title: 'AI Analyses the Report',
    description:
      'When connected to the ML backend, the system classifies the image, checks for nearby duplicates, and recommends priority.',
  },
  {
    number: '04',
    title: 'Authorities Take Action',
    description:
      'Municipal departments receive the verified ticket, dispatch field crews, and publish transparent status updates.',
  },
];

const COMMON_ISSUES = [
  {
    label: 'Road Damage',
    category: 'Road Damage',
    detail: 'Potholes, broken asphalt, damaged speed breakers, and footpath cracks.',
    icon: Construction,
  },
  {
    label: 'Garbage',
    category: 'Garbage',
    detail: 'Overflowing community bins, uncollected waste piles, and roadside dumping.',
    icon: Trash2,
  },
  {
    label: 'Streetlights',
    category: 'Streetlight',
    detail: 'Non-functional LED poles, dark intersections, and damaged feeder boxes.',
    icon: Lightbulb,
  },
  {
    label: 'Water Leakage',
    category: 'Water Leakage',
    detail: 'Burst supply mains, leaking roadside valves, and contaminated supply lines.',
    icon: Droplets,
  },
  {
    label: 'Drainage',
    category: 'Drainage',
    detail: 'Clogged storm grates, waterlogging after rain, and uncovered manhole drains.',
    icon: Waves,
  },
  {
    label: 'Public Infrastructure',
    category: 'Public Infrastructure',
    detail: 'Damaged guardrails, broken bus shelters, park benches, and civic signage.',
    icon: Building2,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E3E8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[#168C85] tracking-wide">
                Municipal Citizen Reporting & Operations Portal
              </p>
              <h1
                className="font-display font-extrabold text-[#183153] tracking-tight leading-[1.12] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)' }}
              >
                Your City. Your Voice. Our Responsibility.
              </h1>
              <p className="text-base sm:text-lg text-[#718096] leading-relaxed max-w-xl">
                Report civic problems, track their progress, and help build cleaner, safer, and better-connected communities.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Report an Issue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#183153] bg-white border border-[#E3E8EF] hover:bg-[#F5F7FA] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4 text-[#168C85]" />
                  <span>Track Complaint</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-[#E3E8EF] bg-[#EEF2F6]">
                <ImageWithFallback
                  src={IMAGE_ASSETS.heroCity}
                  alt="Clean modern urban Indian city boulevard with paved lanes, sidewalks, and municipal streetlights"
                  className="w-full h-full object-cover"
                  fallbackTitle="Urban Civic Infrastructure View"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demonstration Statistics Strip */}
      <section className="bg-[#F5F7FA] border-b border-[#E3E8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h2 className="text-sm font-semibold text-[#183153]">
              Municipal Service Snapshot
            </h2>
            <p className="text-xs text-[#718096]">
              Demonstration baseline figures for prototype evaluation
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANDING_DEMO_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="bg-white border border-[#E3E8EF] rounded-xl px-5 py-4"
              >
                <p className="text-xs font-medium text-[#718096]">{metric.label}</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tabular-nums mt-1">
                  {metric.value}
                </p>
                <p className="text-xs text-[#718096] mt-1">{metric.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-b border-[#E3E8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
              How It Works
            </h2>
            <p className="text-sm sm:text-base text-[#718096] mt-2 leading-relaxed">
              A transparent four-step workflow from citizen observation to verified municipal field action.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="border border-[#E3E8EF] rounded-xl p-6 bg-[#F5F7FA]/50 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-[#168C85] tabular-nums">
                    {step.number}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#183153] mt-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#718096] mt-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Common Civic Issues */}
      <section className="bg-[#F5F7FA] border-b border-[#E3E8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
                Common Civic Issues
              </h2>
              <p className="text-sm sm:text-base text-[#718096] mt-2">
                Select a category below to begin a geo-tagged report for your neighborhood.
              </p>
            </div>
            <Link
              to="/report"
              className="text-sm font-semibold text-[#168C85] hover:text-[#183153] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Start new report</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {COMMON_ISSUES.map((issue) => {
              const Icon = issue.icon;
              return (
                <button
                  key={issue.label}
                  type="button"
                  onClick={() => navigate(`/report?category=${encodeURIComponent(issue.category)}`)}
                  className="text-left bg-white border border-[#E3E8EF] hover:border-[#168C85] rounded-xl p-6 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F5F7FA] border border-[#E3E8EF] flex items-center justify-center text-[#183153] group-hover:bg-[#168C85]/10 group-hover:text-[#168C85] transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#183153] mt-4">
                    {issue.label}
                  </h3>
                  <p className="text-sm text-[#718096] mt-1.5 leading-relaxed">
                    {issue.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="border border-[#E3E8EF] rounded-xl p-8 sm:p-10 bg-[#F5F7FA] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#168C85]">
                <ShieldCheck className="w-4 h-4" />
                <span>Accountable Urban Administration</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
                Every Report Matters.
              </h2>
              <p className="text-sm sm:text-base text-[#263445] leading-relaxed max-w-2xl">
                Reliable public infrastructure depends on shared visibility. When citizens document street-level problems with verified photos and coordinates, municipal departments can prioritize safety hazards, eliminate duplicate dispatches, and remain accountable through public resolution timelines.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap"
              >
                <Camera className="w-4 h-4" />
                <span>Create Citizen Account</span>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#183153] bg-white border border-[#E3E8EF] hover:bg-[#F5F7FA] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Municipal Staff Login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
