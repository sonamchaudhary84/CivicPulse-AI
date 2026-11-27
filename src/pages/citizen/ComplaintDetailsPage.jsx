import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { ArrowLeft, Building2, Calendar, Cpu, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { complaintService } from '../../services/complaintService';
import ComplaintTimeline from '../../components/complaints/ComplaintTimeline';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { PriorityIndicator, StatusIndicator } from '../../components/common/StatusBadge';
import { formatCoordinates, formatDateTime } from '../../utils/formatters';

function createStaticPin() {
  return L.divIcon({
    className: 'civic-map-pin',
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="#183153"/>
      <circle cx="14" cy="14" r="5" fill="#FFFFFF"/>
    </svg>`,
  });
}

export default function ComplaintDetailsPage({ backTo = '/citizen', backLabel = 'Back to Dashboard' }) {
  const { id } = useParams();
  const { user, authReady } = useAuth();
  const { complaints, loading: listLoading } = useComplaints();

  const contextMatch = useMemo(
    () => complaints.find((c) => c.id.toLowerCase() === String(id).toLowerCase()) || null,
    [complaints, id]
  );

  const [hydrated, setHydrated] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const staticPin = useMemo(() => createStaticPin(), []);

  const targetComplaintId = contextMatch?.id || id;

  useEffect(() => {
    let active = true;
    if (!authReady) return;

    if (!user?.uid) {
      setHydrated(null);
      setFetching(false);
      return;
    }

    setFetching(true);
    setFetchError('');
    complaintService
      .getComplaintById(targetComplaintId, { uid: user.uid, role: user.role })
      .then((docData) => {
        if (active) {
          setHydrated(docData);
        }
      })
      .catch((err) => {
        if (active) {
          let message = 'Unable to retrieve complaint details.';
          try {
            const parsed = JSON.parse(err.message);
            message = parsed.error || message;
          } catch {
            if (err?.message) message = err.message;
          }
          setFetchError(message);
        }
      })
      .finally(() => {
        if (active) setFetching(false);
      });

    return () => {
      active = false;
    };
  }, [targetComplaintId, authReady, user?.uid, user?.role, contextMatch?.updatedAt, contextMatch?.status]);

  const complaint = hydrated || contextMatch;

  if (!authReady || fetching || (listLoading && !complaint)) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-[#718096]">
        Loading complaint details...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-[#183153]">Sign In Required</h1>
          <p className="text-sm text-[#718096]">
            Please sign in with the citizen or administrator account associated with complaint <span className="font-mono">{id}</span>.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#183153] rounded-lg"
            >
              Sign In
            </Link>
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#183153] border border-[#E3E8EF] rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-[#183153]">Complaint Not Found</h1>
          <p className="text-sm text-[#718096]">
            {fetchError || (
              <>
                No accessible complaint record matched ID <span className="font-mono">{id}</span>.
              </>
            )}
          </p>
          <Link
            to={backTo}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#183153] rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </Link>
        </div>
      </div>
    );
  }

  const aiPending = !complaint.aiAnalysis || complaint.aiAnalysis.status === 'Pending';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#718096] hover:text-[#183153]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </Link>
        <div className="flex items-center gap-2">
          <PriorityIndicator priority={complaint.priority} />
          <StatusIndicator status={complaint.status} />
        </div>
      </div>

      {/* Header Summary */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#718096]">
          <span className="font-mono font-semibold text-[#183153] tabular-nums">{complaint.id}</span>
          <span aria-hidden="true">·</span>
          <span>{complaint.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Reported {formatDateTime(complaint.reportedAt)}</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#183153]">
          {complaint.title}
        </h1>
        <p className="text-sm text-[#263445] leading-relaxed">{complaint.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Evidence Photo & Location */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF]">
              <h2 className="text-sm font-semibold text-[#183153]">Uploaded Photograph</h2>
            </div>
            <div className="aspect-[16/10] bg-[#F5F7FA]">
              <ImageWithFallback
                src={complaint.imageUrl}
                alt={complaint.title}
                className="w-full h-full object-cover"
                fallbackTitle="Submitted Issue Photograph"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#168C85] mt-1 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-[#183153]">Location Details</h2>
                <p className="text-sm text-[#263445] mt-0.5">{complaint.location.address}</p>
                <p className="text-xs text-[#718096] font-mono tabular-nums mt-0.5">
                  {complaint.location.ward} · {formatCoordinates(complaint.location.lat, complaint.location.lng)}
                </p>
              </div>
            </div>

            {typeof complaint.location.lat === 'number' && (
              <div className="h-56 rounded-lg overflow-hidden border border-[#E3E8EF]">
                <MapContainer
                  center={[complaint.location.lat, complaint.location.lng]}
                  zoom={15}
                  scrollWheelZoom={false}
                  className="w-full h-full"
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker
                    position={[complaint.location.lat, complaint.location.lng]}
                    icon={staticPin}
                  />
                </MapContainer>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Metadata & Vertical 5-Step Status Timeline */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#183153] border-b border-[#E3E8EF] pb-3">
              Assignment & AI Triage Status
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#718096] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" />
                  <span>Department</span>
                </dt>
                <dd className="font-medium text-[#263445] text-right">{complaint.department}</dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#718096] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>Last Updated</span>
                </dt>
                <dd className="font-medium text-[#263445] tabular-nums text-right">
                  {formatDateTime(complaint.updatedAt)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#718096] flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" />
                  <span>AI Analysis</span>
                </dt>
                <dd className="font-medium text-right">
                  {aiPending ? (
                    <span className="text-[#8C6A15]">Pending ML Backend</span>
                  ) : (
                    <span className="text-[#168C85]">
                      {complaint.aiAnalysis.recommendedCategory}
                      {typeof complaint.aiAnalysis.confidenceScore === 'number'
                        ? ` (${complaint.aiAnalysis.confidenceScore}%)`
                        : ''}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#183153] border-b border-[#E3E8EF] pb-3">
              Resolution Timeline
            </h2>
            <ComplaintTimeline timeline={complaint.timeline} />
          </div>
        </div>
      </div>
    </div>
  );
}
