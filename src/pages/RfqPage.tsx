import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle2, FileCode, Lock, X, ArrowRight } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import CinematicAuthView from '../components/auth/CinematicAuthView';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../lib/api';
import { MEDIA } from '../lib/media';
import type { PageId, RfqItem } from '../lib/types';

interface RfqPageProps {
  onNavigate: (page: PageId) => void;
  initialComponent?: string;
  onCustomerLogin?: () => void;
}

export default function RfqPage({ onNavigate, initialComponent = '', onCustomerLogin }: RfqPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    contactName: user?.name || '',
    company: user?.company || '',
    email: user?.email || '',
    phone: user?.phone || '',
    componentName: initialComponent,
    material: 'Mild Steel (MS)',
    processType: 'CNC Turning',
    quantity: '',
    notes: '',
  });
  const [uploadedFile, setUploadedFile] = useState<{
    id: string;
    originalName: string;
    sizeBytes: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [clientRequestId, setClientRequestId] = useState<string>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );
  const [created, setCreated] = useState<{
    rfq: RfqItem;
    customerEmailStatus: string;
    adminEmailStatus: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.name,
        company: prev.company || user.company,
        email: prev.email || user.email,
        phone: prev.phone || user.phone,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (initialComponent) {
      setForm((prev) => ({ ...prev, componentName: initialComponent }));
    }
  }, [initialComponent]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (form.email) fd.append('email', form.email);
      const res = await apiRequest<{
        file: { id: string; originalName: string; sizeBytes: number };
      }>('/api/uploads/cad', { method: 'POST', body: fd });
      setUploadedFile(res.file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Drawing upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await apiRequest<{
        rfq: RfqItem;
        notifications: { customerEmailStatus: string; adminEmailStatus: string };
      }>('/api/rfqs', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          cadFileId: uploadedFile?.id || null,
          clientRequestId,
        }),
      });
      setCreated({
        rfq: res.rfq,
        customerEmailStatus: res.notifications.customerEmailStatus,
        adminEmailStatus: res.notifications.adminEmailStatus,
      });
      setClientRequestId(
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit RFQ.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#000000] flex items-center justify-center text-xs font-mono uppercase tracking-[0.2em] text-slate-400">
        Verifying Session...
      </div>
    );
  }

  if (!user) {
    return (
      <CinematicAuthView
        variant="rfq"
        onNavigate={onNavigate}
        onSuccess={() => onCustomerLogin?.()}
      />
    );
  }

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Request for Quotation"
        title="Submit Component Details & CAD Drawing"
        subtitle="Upload engineering drawings privately in STEP, IGES, DXF, DWG, PDF, or image formats (up to 10 MB). Every enquiry receives a unique reference code for tracking inside the Customer Portal."
        image={MEDIA.parts_studio}
        currentLabel="Request for Quotation"
        onNavigate={onNavigate}
      />

      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-5 sm:px-8">
        {created ? (
          <div className="surface-navy border border-blue-700/60 p-8 sm:p-10 space-y-5">
            <div className="flex items-center gap-3 text-blue-400">
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                RFQ Logged Successfully
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold text-white font-tech">
              {created.rfq.referenceCode}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your request for <strong className="text-white">{created.rfq.componentName}</strong> has been stored securely.
              {created.rfq.cadOriginalName && (
                <> Attached drawing: <span className="font-tech text-blue-300">{created.rfq.cadOriginalName}</span>.</>
              )}
            </p>
            <div className="border-t border-slate-800 pt-4 text-xs text-slate-400 space-y-1.5">
              <p>
                Customer notification status:{' '}
                <span className="text-slate-200 font-tech">{created.customerEmailStatus}</span>
              </p>
              <p>
                Admin notification status:{' '}
                <span className="text-slate-200 font-tech">{created.adminEmailStatus}</span>
              </p>
              {created.customerEmailStatus === 'queued_smtp_unconfigured' && (
                <p className="text-slate-500 pt-1">
                  Note: Outgoing SMTP is not yet configured in server environment variables, so notifications are recorded inside the Admin Dashboard email log.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-4 pt-3">
              <button
                onClick={() => onNavigate('portal')}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-3 cursor-pointer"
              >
                Track in Customer Portal <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setCreated(null);
                  setUploadedFile(null);
                  setForm((prev) => ({ ...prev, componentName: '', quantity: '', notes: '' }));
                }}
                className="border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium px-5 py-3 cursor-pointer"
              >
                Submit Another RFQ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="surface-navy border border-slate-800 p-6 sm:p-10 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Quotation Form</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Fields marked * are required. Client drawings remain strictly private.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                Private storage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Contact Name *</label>
                <input
                  required
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Company Name</label>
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
                <label className="block text-xs text-slate-300 mb-1.5">Work Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Phone Number</label>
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
                <label className="block text-xs text-slate-300 mb-1.5">Component / Part Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Drive Gear Blank / SS Bush"
                  value={form.componentName}
                  onChange={(e) => setForm({ ...form, componentName: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Estimated Quantity / Batch</label>
                <input
                  type="text"
                  placeholder="e.g. Prototype / Monthly batch"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Material</label>
                <select
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                >
                  <option>Mild Steel (MS)</option>
                  <option>Stainless Steel (SS)</option>
                  <option>Cast Iron</option>
                  <option>Copper</option>
                  <option>Galvanized Iron (GI)</option>
                  <option>Custom Grade per Drawing</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Machining Process</label>
                <select
                  value={form.processType}
                  onChange={(e) => setForm({ ...form, processType: e.target.value })}
                  className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                >
                  <option>CNC Turning</option>
                  <option>4-Axis VMC Job Work</option>
                  <option>Standard VMC Job Work</option>
                  <option>CNC Bar Feeder Turning</option>
                  <option>Traub Automatic Turning</option>
                  <option>Combined CNC &amp; VMC Operations</option>
                </select>
              </div>
            </div>

            {/* CAD Drawing Upload */}
            <div>
              <label className="block text-xs text-slate-300 mb-2">
                Attach CAD Drawing / Specification (Optional, max 10 MB)
              </label>
              {uploadedFile ? (
                <div className="flex items-center justify-between bg-blue-950/35 border border-blue-700/70 px-4 py-3 text-sm">
                  <div className="flex items-center gap-2.5 text-blue-200 min-w-0">
                    <FileCode className="w-4 h-4 shrink-0 text-blue-400" />
                    <span className="truncate font-tech text-xs">{uploadedFile.originalName}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      ({(uploadedFile.sizeBytes / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedFile(null)}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Remove uploaded file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border border-dashed border-slate-700 hover:border-blue-500 bg-[#060b16] px-6 py-7 text-center transition-colors cursor-pointer">
                  <Upload className="w-6 h-6 text-blue-400 mb-2" />
                  <span className="text-sm text-slate-200 font-medium">
                    {uploading ? 'Uploading drawing securely...' : 'Click to attach STEP, STP, IGES, DXF, DWG, PDF, or PNG/JPG'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    Stored outside public static folders; accessible only to you and authorized admin
                  </span>
                  <input
                    type="file"
                    accept=".step,.stp,.iges,.igs,.dxf,.dwg,.pdf,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              )}
              {uploadError && <p className="text-xs text-red-400 mt-2">{uploadError}</p>}
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Technical Notes / Requirements</label>
              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Surface finish, coating, delivery timeline, or whether raw material is buyer-supplied."
                className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            {submitError && (
              <div className="p-3.5 text-xs bg-red-950/60 border border-red-800 text-red-200">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white text-sm font-semibold py-3.5 transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting RFQ...' : 'Submit Quotation Request'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
