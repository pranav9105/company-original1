import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import { useCatalog } from '../contexts/DataContext';
import { apiRequest } from '../lib/api';
import { MEDIA } from '../lib/media';
import type { PageId } from '../lib/types';

export default function CareersPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { careers, siteContent } = useCatalog();
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    experience: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await apiRequest('/api/careers/apply', {
        method: 'POST',
        body: JSON.stringify({
          roleTitle: selectedRole || 'General Machining / Engineering Application',
          ...form,
        }),
      });
      setFeedback({
        ok: true,
        text: 'Your application has been recorded for review by our MIDC Bhosari team.',
      });
      setForm({ applicantName: '', email: '', phone: '', experience: '', message: '' });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to submit application.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Careers"
        title="Build Precision With Our Pune Team"
        subtitle={
          siteContent?.careersNote ||
          'We welcome experienced CNC/VMC operators, setters, and quality inspectors in Pune who take pride in accurate workmanship and disciplined shop-floor practice.'
        }
        image={MEDIA.turning}
        currentLabel="Careers"
        onNavigate={onNavigate}
      />

      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6">
          <h2 className="font-display text-2xl font-bold text-white mb-6">
            Open Interest Areas
          </h2>
          <div className="divide-y divide-slate-800 border-y border-slate-800">
            {careers.map((role) => (
              <div key={role.id} className="py-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                  {role.department} · {role.employmentType} · {role.location}
                </p>
                <h3 className="font-display text-xl font-bold text-white mt-1.5">{role.title}</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{role.summary}</p>
                <button
                  onClick={() => setSelectedRole(role.title)}
                  className="mt-4 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  Apply for this role →
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="surface-navy border border-slate-800 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">Submit Application</h2>
            <p className="text-xs text-slate-400 mt-1.5">
              Share your experience and contact information. No fabricated promises—our team responds to relevant profiles directly.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Target Role</label>
                <input
                  type="text"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  placeholder="e.g. CNC Turning Operator / Quality Inspector"
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.applicantName}
                    onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Experience</label>
                  <input
                    type="text"
                    placeholder="e.g. 3 years CNC Turning"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Brief Summary</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share machines handled, inspection tools used, or availability."
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              {feedback && (
                <div
                  className={`p-3 text-xs border flex items-start gap-2 ${
                    feedback.ok
                      ? 'bg-blue-950/50 border-blue-700 text-blue-200'
                      : 'bg-red-950/50 border-red-800 text-red-200'
                  }`}
                >
                  {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-semibold py-3 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
