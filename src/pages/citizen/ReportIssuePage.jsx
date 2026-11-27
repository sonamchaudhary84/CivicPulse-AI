import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import ImageUploadDropzone from '../../components/complaints/ImageUploadDropzone';
import LocationPickerMap from '../../components/maps/LocationPickerMap';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { useToast } from '../../hooks/useToast';
import { MATHURA_CENTER } from '../../data/mockData';
import { uploadService } from '../../services/uploadService';
import { predictionService } from '../../services/predictionService';

const REPORT_CATEGORIES = [
  'Pothole',
  'Garbage',
  'Road Damage',
  'Streetlight',
  'Water Leakage',
  'Drainage',
  'Public Infrastructure',
  'Other',
];

export default function ReportIssuePage({ insideCitizenPortal = false }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const initialCategory = searchParams.get('category');

  const { user } = useAuth();
  const { submitComplaint } = useComplaints();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageData, setImageData] = useState(null);
  const [lat, setLat] = useState(MATHURA_CENTER.lat);
  const [lng, setLng] = useState(MATHURA_CENTER.lng);
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState(
    REPORT_CATEGORIES.includes(initialCategory) ? initialCategory : 'Pothole'
  );
  const [confirmed, setConfirmed] = useState(false);

  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatusText, setSubmitStatusText] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (initialCategory && REPORT_CATEGORIES.includes(initialCategory)) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast({
        title: 'Geolocation unavailable',
        description: 'Your browser does not support GPS location. Click the map to place a pin.',
        type: 'error',
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        if (!address.trim()) {
          setAddress(
            `Detected GPS Location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`
          );
        }
        setLocating(false);
        addToast({
          title: 'Location updated',
          description: 'Current coordinates pinned on the map.',
          type: 'success',
        });
      },
      () => {
        setLocating(false);
        addToast({
          title: 'Location permission declined',
          description: 'Please click directly on the map to select the issue location.',
          type: 'info',
        });
      },
      { timeout: 8000 }
    );
  };

  const validate = () => {
    const next = {};
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanAddress = address.trim();

    if (cleanTitle.length < 5) {
      next.title = 'Please enter a concise issue title (at least 5 characters).';
    } else if (cleanTitle.length > 180) {
      next.title = 'Issue title must be 180 characters or fewer.';
    }

    if (cleanDesc.length < 15) {
      next.description = 'Please describe the problem in at least 15 characters.';
    } else if (cleanDesc.length > 2000) {
      next.description = 'Description must be 2000 characters or fewer.';
    }

    if (!imageData?.file) {
      next.image = 'Please upload a photograph (JPG or PNG, up to 5 MB) of the civic issue.';
    }
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      next.location = 'Please select a location pin on the map.';
    }
    if (cleanAddress.length < 5) {
      next.address = 'Please enter the street address or nearby landmark.';
    } else if (cleanAddress.length > 300) {
      next.address = 'Address must be 300 characters or fewer.';
    }
    if (!confirmed) {
      next.confirmed = 'Please confirm that the submitted details are accurate.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      addToast({
        title: 'Sign in required',
        description: 'Please sign in or register as a citizen before submitting a complaint.',
        type: 'error',
      });
      return;
    }

    if (!validate()) {
      addToast({
        title: 'Please review the form',
        description: 'Some required fields need attention before submission.',
        type: 'error',
      });
      return;
    }

    setSubmitting(true);
    setSubmitStatusText('Uploading photograph...');
    try {
      const uploadResult = await uploadService.uploadComplaintImage(imageData.file);

      setSubmitStatusText('Saving complaint...');
      const created = await submitComplaint({
        title,
        description,
        imageUrl: uploadResult.imageUrl,
        lat,
        lng,
        address,
        ward: user.ward || 'Citizen Reported Zone',
        category,
        citizenId: user.uid,
        citizenName: user.fullName || 'Citizen Reporter',
      });

      // Notify prepared AI/ML endpoint asynchronously without blocking submission
      predictionService
        .requestAnalysis(created.id, {
          imageUrl: uploadResult.imageUrl,
          title,
          description,
          category,
          latitude: lat,
          longitude: lng,
        })
        .catch(() => {
          // AI/ML backend optional until configured
        });

      setSubmittedRecord(created);
      addToast({
        title: 'Complaint submitted',
        description: `Reference ID ${created.id} created.`,
        type: 'success',
      });
    } catch (err) {
      let message = 'Could not submit complaint.';
      if (err?.message) {
        try {
          const parsed = JSON.parse(err.message);
          message = parsed?.error || message;
        } catch {
          message = err.message;
        }
      }
      addToast({
        title: 'Submission error',
        description: message,
        type: 'error',
      });
    } finally {
      setSubmitting(false);
      setSubmitStatusText('');
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setImageData(null);
    setAddress('');
    setConfirmed(false);
    setErrors({});
    setSubmittedRecord(null);
  };

  if (submittedRecord) {
    const trackPath = insideCitizenPortal
      ? `/citizen/complaints/${submittedRecord.id}`
      : `/track/${submittedRecord.id}`;

    return (
      <div className="max-w-2xl mx-auto py-8 sm:py-12 px-4">
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="w-12 h-12 rounded-xl bg-[#27845B]/12 border border-[#27845B]/30 flex items-center justify-center text-[#27845B]">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#27845B]">Submission Recorded</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153]">
              Complaint Submitted Successfully
            </h1>
            <p className="text-sm text-[#718096] leading-relaxed">
              Your report and uploaded photograph have been saved to the CivicPulse registry. Use your reference ID below to track progress.
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-xl p-4 sm:p-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#718096]">Complaint Reference ID</span>
              <span className="font-mono text-base font-bold text-[#183153] tabular-nums">
                {submittedRecord.id}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#718096]">Selected Category</span>
              <span className="font-medium text-[#263445]">{submittedRecord.category}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#718096]">AI Image Analysis</span>
              <span className="font-medium text-[#8C6A15]">
                Pending (awaiting ML service)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={trackPath}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
            >
              <span>Track This Complaint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleResetForm}
              className="px-4 py-2.5 text-sm font-medium text-[#183153] bg-white border border-[#E3E8EF] hover:bg-[#F5F7FA] rounded-lg transition-colors"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={insideCitizenPortal ? 'max-w-4xl mx-auto space-y-6' : 'max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6'}>
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#168C85]">Civic Issue Reporting Form</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#183153] tracking-tight">
          Report a Civic Issue
        </h1>
        <p className="text-sm text-[#718096]">
          Provide clear details, upload an on-site photograph, and pin the location on OpenStreetMap.
        </p>
      </div>

      {!user && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E58B35]/40 rounded-xl p-4">
          <div className="flex items-start gap-2.5 text-xs text-[#263445]">
            <AlertCircle className="w-4 h-4 text-[#B45D12] shrink-0 mt-0.5" />
            <p>
              Please sign in or create a citizen account before submitting a report so your complaints remain securely tied to your profile.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              state={{ from: location }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3.5 py-2 text-xs font-semibold text-[#183153] bg-[#F5F7FA] border border-[#E3E8EF] hover:border-[#168C85] rounded-lg transition-colors"
            >
              Register
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* SECTION 1: ISSUE DETAILS */}
        <section className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-5">
          <div className="border-b border-[#E3E8EF] pb-3">
            <h2 className="font-display text-base font-bold text-[#183153]">
              1. Issue Details
            </h2>
            <p className="text-xs text-[#718096] mt-0.5">
              Describe the problem clearly and attach photographic evidence.
            </p>
          </div>

          <div>
            <label htmlFor="issue-title" className="block text-xs font-semibold text-[#263445] mb-1.5">
              Issue Title
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Waterlogged pothole near Holi Gate intersection"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            />
            {errors.title && <p className="text-xs font-medium text-[#D94848] mt-1">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="issue-description" className="block text-xs font-semibold text-[#263445] mb-1.5">
              Description
            </label>
            <textarea
              id="issue-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened, how severe it is, and any safety hazards for pedestrians or commuters..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            />
            {errors.description && (
              <p className="text-xs font-medium text-[#D94848] mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#263445] mb-1.5">
              Upload Photograph
            </span>
            <ImageUploadDropzone
              value={imageData}
              onChange={setImageData}
              error={errors.image}
            />
          </div>
        </section>

        {/* SECTION 2: LOCATION */}
        <section className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-5">
          <div className="border-b border-[#E3E8EF] pb-3">
            <h2 className="font-display text-base font-bold text-[#183153]">
              2. Location
            </h2>
            <p className="text-xs text-[#718096] mt-0.5">
              Pinpoint the location on OpenStreetMap and provide the street address.
            </p>
          </div>

          <LocationPickerMap
            lat={lat}
            lng={lng}
            locating={locating}
            onSelectLocation={(nextLat, nextLng) => {
              setLat(nextLat);
              setLng(nextLng);
            }}
            onUseCurrentLocation={handleUseCurrentLocation}
          />
          {errors.location && <p className="text-xs font-medium text-[#D94848]">{errors.location}</p>}

          <div>
            <label htmlFor="issue-address" className="block text-xs font-semibold text-[#263445] mb-1.5">
              Street Address / Landmark
            </label>
            <input
              id="issue-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., Near Bhuteshwar Railway Overbridge, Mathura, UP"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
            />
            {errors.address && <p className="text-xs font-medium text-[#D94848] mt-1">{errors.address}</p>}
          </div>
        </section>

        {/* SECTION 3: ISSUE CATEGORY */}
        <section className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
          <div className="border-b border-[#E3E8EF] pb-3">
            <h2 className="font-display text-base font-bold text-[#183153]">
              3. Issue Category
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {REPORT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-center transition-colors ${
                  category === cat
                    ? 'bg-[#183153] text-white border-[#183153]'
                    : 'bg-[#F5F7FA] text-[#263445] border-[#E3E8EF] hover:border-[#168C85]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2.5 bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg p-3.5 text-xs text-[#263445]">
            <Info className="w-4 h-4 text-[#168C85] shrink-0 mt-0.5" />
            <p>
              Our AI system will suggest the issue category after image analysis. Until the ML service is connected, AI analysis remains marked as pending after submission.
            </p>
          </div>
        </section>

        {/* SECTION 4: SUBMISSION */}
        <section className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4">
          <div className="border-b border-[#E3E8EF] pb-3">
            <h2 className="font-display text-base font-bold text-[#183153]">
              4. Submission Confirmation
            </h2>
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[#E3E8EF] accent-[#168C85]"
            />
            <span className="text-sm text-[#263445] leading-relaxed">
              I confirm that the photograph, location coordinates, and description provided in this report are accurate to the best of my knowledge.
            </span>
          </label>
          {errors.confirmed && (
            <p className="text-xs font-medium text-[#D94848]">{errors.confirmed}</p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            <Link
              to={insideCitizenPortal ? '/citizen' : '/'}
              className="px-4 py-2.5 text-sm font-medium text-[#718096] hover:text-[#263445]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || !user}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? submitStatusText || 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
