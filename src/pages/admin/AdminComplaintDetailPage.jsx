import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  MapPin,
  MessageSquarePlus,
  Save,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../hooks/useToast';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import ComplaintTimeline from '../../components/complaints/ComplaintTimeline';
import { PriorityIndicator, StatusIndicator } from '../../components/common/StatusBadge';
import {
  COMPLAINT_STATUSES,
  MUNICIPAL_DEPARTMENTS,
  PRIORITY_LEVELS,
} from '../../data/mockData';
import { formatCoordinates, formatDateTime } from '../../utils/formatters';

function createAdminPin() {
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

export default function AdminComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { complaints, loading: listLoading, updateComplaint } = useComplaints();
  const { addToast } = useToast();

  const contextMatch = useMemo(
    () => complaints.find((c) => c.id.toLowerCase() === String(id).toLowerCase()) || null,
    [complaints, id]
  );

  const [hydrated, setHydrated] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [status, setStatus] = useState('Submitted');
  const [priority, setPriority] = useState('Medium');
  const [department, setDepartment] = useState('Unassigned');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [checkingAi, setCheckingAi] = useState(false);

  const pinIcon = useMemo(() => createAdminPin(), []);
  const targetComplaintId = contextMatch?.id || id;

  useEffect(() => {
    let active = true;
    if (!user?.uid) {
      setFetching(false);
      return;
    }

    setFetching(true);
    setFetchError('');
    complaintService
      .getComplaintById(targetComplaintId, { uid: user.uid, role: user.role })
      .then((docData) => {
        if (active) setHydrated(docData);
      })
      .catch((err) => {
        if (active) {
          let message = `Record ${targetComplaintId} does not exist in Firestore.`;
          try {
            const parsed = JSON.parse(err.message);
            if (parsed?.error) message = parsed.error;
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
  }, [targetComplaintId, user?.uid, user?.role, contextMatch?.updatedAt, contextMatch?.status]);

  const complaint = hydrated || contextMatch;

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setPriority(complaint.priority);
      setDepartment(complaint.department);
    }
  }, [complaint?.id, complaint?.updatedAt]);

  if (fetching || (listLoading && !complaint)) {
    return (
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-sm text-[#718096]">
        Loading complaint details...
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 text-center space-y-3">
        <h1 className="font-display text-xl font-bold text-[#183153]">Complaint Not Found</h1>
        <p className="text-sm text-[#718096]">
          {fetchError || `Record ${id} does not exist in Firestore.`}
        </p>
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#183153] rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Complaints</span>
        </Link>
      </div>
    );
  }

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (['Assigned', 'In Progress'].includes(status) && department === 'Unassigned') {
      addToast({
        title: 'Department required',
        description: `Please assign a responsible department before marking this complaint as "${status}".`,
        type: 'error',
      });
      return;
    }
    setSaving(true);
    try {
      const updated = await updateComplaint(complaint.id, {
        status,
        priority,
        department,
        note: note.trim() ? note : undefined,
        author: user?.fullName || 'Municipal Administrator',
      });
      setHydrated(updated);
      setNote('');
      addToast({
        title: 'Complaint updated',
        description: `${complaint.id} updated to ${status} (${department}).`,
        type: 'success',
      });
    } catch (err) {
      let message = 'Unable to save changes.';
      if (err?.message) {
        try {
          const parsed = JSON.parse(err.message);
          message = parsed?.error || message;
        } catch {
          message = err.message;
        }
      }
      addToast({
        title: 'Update failed',
        description: message,
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerAiEndpoint = async () => {
    setCheckingAi(true);
    try {
      const res = await complaintService.analyzeComplaint(complaint.id, {
        imageUrl: complaint.imageUrl,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        latitude: complaint.location?.lat,
        longitude: complaint.location?.lng,
      });
      addToast({
        title: res.status === 'Pending' ? 'AI Service Pending' : 'AI Analysis Requested',
        description: res.message || 'Analysis request processed.',
        type: 'info',
      });
    } catch (err) {
      addToast({
        title: 'AI check error',
        description: err.message || 'Unable to reach AI analysis endpoint.',
        type: 'error',
      });
    } finally {
      setCheckingAi(false);
    }
  };

  const ai = complaint.aiAnalysis;
  const aiPending = !ai || ai.status === 'Pending';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#718096] hover:text-[#183153]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Complaints</span>
        </Link>
        <div className="flex items-center gap-2">
          <PriorityIndicator priority={complaint.priority} />
          <StatusIndicator status={complaint.status} />
        </div>
      </div>

      {/* Main Title Card */}
      <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#718096]">
          <span className="font-mono font-semibold text-[#183153] tabular-nums">{complaint.id}</span>
          <span>·</span>
          <span>{complaint.category}</span>
          <span>·</span>
          <span>Reported by {complaint.citizenName}</span>
          <span>·</span>
          <span className="tabular-nums">{formatDateTime(complaint.reportedAt)}</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#183153]">
          {complaint.title}
        </h1>
        <p className="text-sm text-[#263445] leading-relaxed">{complaint.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Photo, Map, Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E3E8EF] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#183153]">Submitted Photograph</h2>
              <span className="text-xs text-[#718096]">Citizen evidence</span>
            </div>
            <div className="aspect-[16/10] bg-[#F5F7FA]">
              <ImageWithFallback
                src={complaint.imageUrl}
                alt={complaint.title}
                className="w-full h-full object-cover"
                fallbackTitle="Submitted Evidence Photo"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#168C85] mt-1 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-[#183153]">Geospatial Location</h2>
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
                    icon={pinIcon}
                  />
                </MapContainer>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#183153] border-b border-[#E3E8EF] pb-3">
              Audit & Resolution Timeline
            </h2>
            <ComplaintTimeline timeline={complaint.timeline} />
          </div>
        </div>

        {/* Right Column: AI Advisory Panel + Admin Action Form + Notes */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Analysis Panel */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3E8EF] pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#168C85]" />
                <h2 className="text-sm font-semibold text-[#183153]">
                  AI Triage Advisory
                </h2>
              </div>
              <span className="text-xs font-medium text-[#718096]">
                {aiPending ? 'Pending ML Service' : 'AI Prediction'}
              </span>
            </div>

            {aiPending ? (
              <div className="space-y-3">
                <p className="text-xs text-[#718096] leading-relaxed">
                  Automated image classification, duplicate radius checks, and priority scoring are pending external ML service connection.
                </p>
                <button
                  type="button"
                  onClick={handleTriggerAiEndpoint}
                  disabled={checkingAi}
                  className="w-full px-3.5 py-2 text-xs font-semibold text-[#183153] bg-[#F5F7FA] border border-[#E3E8EF] hover:border-[#168C85] rounded-lg transition-colors"
                >
                  {checkingAi ? 'Checking Endpoint...' : 'Check /api/complaints/{id}/analyze'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3">
                    <p className="text-xs text-[#718096]">AI Category Suggestion</p>
                    <p className="font-semibold text-[#183153] mt-0.5">{ai.recommendedCategory}</p>
                  </div>
                  <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3">
                    <p className="text-xs text-[#718096]">AI Confidence</p>
                    <p className="font-mono font-semibold text-[#168C85] tabular-nums mt-0.5">
                      {ai.confidenceScore}%
                    </p>
                  </div>
                </div>

                <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#718096]">Recommended Priority</span>
                    <span className="font-semibold text-[#183153]">{ai.recommendedPriority}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#718096]">Recommended Department</span>
                    <span className="font-medium text-[#263445] text-right">
                      {ai.recommendedDepartment}
                    </span>
                  </div>
                </div>

                {ai.duplicateWarning?.isPotentialDuplicate ? (
                  <div className="bg-[#E58B35]/10 border border-[#E58B35]/35 rounded-lg p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#B45D12]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Possible Duplicate Warning</span>
                    </div>
                    <p className="text-xs text-[#263445] leading-relaxed">
                      {ai.duplicateWarning.similarityNote}
                    </p>
                    <Link
                      to={`/admin/complaints/${ai.duplicateWarning.matchedComplaintId}`}
                      className="inline-block text-xs font-mono font-semibold text-[#183153] underline pt-1"
                    >
                      Inspect {ai.duplicateWarning.matchedComplaintId}
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-[#27845B] bg-[#27845B]/8 border border-[#27845B]/25 rounded-lg p-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{ai.duplicateWarning?.similarityNote || 'No duplicate complaints flagged.'}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Administrative Action Form */}
          <form
            onSubmit={handleSaveChanges}
            className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-[#183153] border-b border-[#E3E8EF] pb-3">
              Manage Complaint Action
            </h2>

            <div>
              <label htmlFor="admin-status" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Complaint Status
              </label>
              <select
                id="admin-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
              >
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-priority" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Priority Level
              </label>
              <select
                id="admin-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
              >
                {PRIORITY_LEVELS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-dept" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Assign Department
              </label>
              <select
                id="admin-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
              >
                <option value="Unassigned">Unassigned</option>
                {MUNICIPAL_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-note" className="block text-xs font-semibold text-[#263445] mb-1.5">
                Add Internal Administrative Note
              </label>
              <textarea
                id="admin-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Log field crew instructions, inspection findings, or reason for status change..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 disabled:opacity-60 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Update...' : 'Save Status & Assignment'}</span>
            </button>
          </form>

          {/* Internal Notes Log */}
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E3E8EF] pb-3">
              <MessageSquarePlus className="w-4 h-4 text-[#168C85]" />
              <h2 className="text-sm font-semibold text-[#183153]">
                Internal Administrative Notes
              </h2>
            </div>

            {(!complaint.adminNotes || complaint.adminNotes.length === 0) ? (
              <p className="text-xs text-[#718096]">No administrative notes recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {complaint.adminNotes.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#718096]">
                      <span className="font-semibold text-[#183153]">{entry.author}</span>
                      <span className="tabular-nums">{formatDateTime(entry.createdAt)}</span>
                    </div>
                    <p className="text-xs text-[#263445] leading-relaxed">{entry.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
