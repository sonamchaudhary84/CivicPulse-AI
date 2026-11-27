import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export default function LegalPage({ type = 'contact' }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  if (type === 'privacy') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        <h1 className="font-display text-3xl font-bold text-[#183153]">Privacy Policy</h1>
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-8 space-y-4 text-sm text-[#263445] leading-relaxed">
          <p>
            CivicPulse AI collects submitted civic issue photographs, street coordinates, and reporter contact details solely to route municipal repair tickets and communicate resolution progress.
          </p>
          <p>
            Account credentials are managed by Firebase Authentication, complaint records and status history are persisted in Cloud Firestore with role-based access rules, and uploaded issue photographs are stored via Cloudinary.
          </p>
          <p>
            Uploaded images and GPS coordinates are retained strictly to coordinate municipal inspection and communicate resolution progress to the reporting citizen.
          </p>
        </div>
      </div>
    );
  }

  if (type === 'terms') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
        <h1 className="font-display text-3xl font-bold text-[#183153]">Terms and Conditions</h1>
        <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 sm:p-8 space-y-4 text-sm text-[#263445] leading-relaxed">
          <p>
            By submitting a civic issue report on CivicPulse AI, citizens affirm that uploaded photographs accurately depict public infrastructure conditions and do not contain sensitive personal information.
          </p>
          <p>
            Demonstration metrics, Mathura sample coordinates, and AI classification previews displayed in this prototype are illustrative placeholders prior to live backend integration.
          </p>
          <p>
            For life-threatening emergencies, fire hazards, or live downed power lines, citizens should always contact local emergency response helplines directly.
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      addToast({
        title: 'Incomplete form',
        description: 'Please fill in your name, email address, and inquiry.',
        type: 'error',
      });
      return;
    }
    setSubmitted(true);
    addToast({
      title: 'Inquiry logged',
      description: 'Your message has been recorded in this demonstration portal.',
      type: 'success',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#168C85]">Civic Support Desk</p>
        <h1 className="font-display text-3xl font-bold text-[#183153]">Contact Municipal Helpdesk</h1>
        <p className="text-sm text-[#718096]">
          Reach out for civic portal assistance, department coordination inquiries, or technical feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#168C85] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#183153]">Municipal Control Office (Demo)</p>
                <p className="text-[#718096] mt-0.5">Civic Plaza, Dampier Nagar, Mathura, Uttar Pradesh 281001</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#168C85] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#183153]">Citizen Helpline</p>
                <p className="text-[#718096] mt-0.5 tabular-nums">1800-180-0000 (Demo Toll-Free)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#168C85] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#183153]">Email Desk</p>
                <p className="text-[#718096] mt-0.5">support@civicpulse-demo.org</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          {submitted ? (
            <div className="bg-white border border-[#E3E8EF] rounded-xl p-8 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#183153]">Message Recorded</h2>
              <p className="text-sm text-[#718096]">
                Thank you, {form.name}. Your inquiry has been logged for demonstration review.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', message: '' });
                }}
                className="px-4 py-2 text-sm font-medium text-[#183153] border border-[#E3E8EF] rounded-lg hover:bg-[#F5F7FA]"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#263445] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263445] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263445] mb-1.5">Message</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your inquiry..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E3E8EF] rounded-lg focus:outline-none focus:border-[#168C85]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
