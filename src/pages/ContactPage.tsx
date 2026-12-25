import React, { useState } from 'react';
import { MapPin, Phone, Mail, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import { COMPANY_FACTS } from '../data/verifiedCompanyData';
import { useCatalog } from '../contexts/DataContext';
import { apiRequest } from '../lib/api';
import { MEDIA } from '../lib/media';
import type { PageId } from '../lib/types';

export default function ContactPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { siteContent } = useCatalog();
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await apiRequest<{ emailStatus: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      const emailNote =
        res.emailStatus === 'sent'
          ? 'Email notification sent to our team.'
          : 'Inquiry saved in the admin dashboard (email dispatch queued — SMTP not configured).';
      setResult({ ok: true, text: `Thank you. Your message was received. ${emailNote}` });
      setForm({ name: '', company: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setResult({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to send message.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Contact Us"
        title="MIDC Bhosari Manufacturing Facility, Pune"
        subtitle={
          siteContent?.contactNote ||
          'Reach our Pune unit directly for general enquiries, job work discussions, or vendor registration.'
        }
        image={MEDIA.facility}
        currentLabel="Contact Us"
        onNavigate={onNavigate}
      />

      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-6 border-t border-slate-800 pt-7">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  Plant Address
                </p>
                <p className="text-sm sm:text-base text-white mt-1.5 leading-relaxed">
                  {COMPANY_FACTS.addressLine1}
                  <br />
                  {COMPANY_FACTS.addressLine2}
                </p>
                <a
                  href={COMPANY_FACTS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 mt-2.5"
                >
                  Open in Google Maps <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  Direct Phone
                </p>
                <a
                  href={COMPANY_FACTS.phoneHref}
                  className="font-tech text-base text-white hover:text-blue-300 mt-1 block"
                >
                  {COMPANY_FACTS.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  Email
                </p>
                <a
                  href={COMPANY_FACTS.emailHref}
                  className="text-base text-white hover:text-blue-300 mt-1 block"
                >
                  {COMPANY_FACTS.email}
                </a>
              </div>
            </div>
          </div>

          <div className="surface-navy border border-slate-800 p-6">
            <p className="text-xs uppercase tracking-[0.16em] text-blue-400 font-semibold mb-2">
              Business Registration
            </p>
            <p className="font-tech text-sm text-white">GSTIN: {COMPANY_FACTS.gstNumber}</p>
            <p className="text-xs text-slate-400 mt-1">
              {COMPANY_FACTS.legalStatus} · {COMPANY_FACTS.leader}
            </p>
            <button
              onClick={() => onNavigate('rfq')}
              className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Need to attach a CAD drawing? Go to RFQ →
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="surface-navy border border-slate-800 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">Send an Enquiry</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Your Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Company</label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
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
                  <label className="block text-xs text-slate-300 mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. CNC Turning Job Work / Vendor Registration"
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Message *</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              {result && (
                <div
                  className={`p-3.5 text-xs border flex items-start gap-2 ${
                    result.ok
                      ? 'bg-blue-950/50 border-blue-700 text-blue-200'
                      : 'bg-red-950/50 border-red-800 text-red-200'
                  }`}
                >
                  {result.ok && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{result.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-semibold py-3 transition-colors cursor-pointer"
              >
                {busy ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
