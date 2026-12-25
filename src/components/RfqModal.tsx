import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { AutomotivePart, MaterialId, RfqFormData } from '../types';
import { MATERIALS, AUTOMOTIVE_PARTS } from '../data/manufacturingData';
import { 
  X, 
  Send, 
  CheckCircle2, 
  UploadCloud, 
  FileCheck, 
  FileText, 
  Sparkles,
  Calculator
} from 'lucide-react';

interface RfqModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPart?: AutomotivePart | null;
  initialMaterialId?: MaterialId;
}

export default function RfqModal({
  isOpen,
  onClose,
  initialPart,
  initialMaterialId = 'steel-20mncr5'
}: RfqModalProps) {
  const [formData, setFormData] = useState<RfqFormData>({
    customerName: '',
    companyName: '',
    email: '',
    phone: '',
    componentType: initialPart?.title || 'Drive Gear Blank & Helical Pinion',
    material: initialMaterialId,
    quantity: '5000',
    toleranceRequirement: '±0.005 mm (5 Microns - High Precision)',
    targetTimeline: '3-4 Weeks (Serial Production)',
    surfaceTreatment: 'Case Carburizing & Quenching (58-62 HRC)',
    notes: '',
    fileName: undefined
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (initialPart) {
      setFormData(prev => ({
        ...prev,
        componentType: initialPart.title,
        material: initialPart.primaryMaterial
      }));
    }
  }, [initialPart]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const ref = `DE-RFQ-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedRef(ref);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (err) {}
    }, 800);
  };

  const handleClose = () => {
    setSubmittedRef(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div 
        className="relative w-full max-w-2xl bg-[#0e1219] border border-[#222b3a] rounded-none p-6 sm:p-8 shadow-2xl my-8 animate-fadeIn max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          id="close-rfq-modal-btn"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-none bg-[#141924] hover:bg-yellow-500 text-zinc-400 hover:text-black transition-colors border border-[#253043]"
        >
          <X className="w-4 h-4" />
        </button>

        {submittedRef ? (
          <div className="text-center py-6 space-y-4 font-mono-tech">
            <div className="w-14 h-14 rounded-none bg-yellow-500/10 text-yellow-500 mx-auto flex items-center justify-center border border-yellow-500/30">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <span className="text-xs text-yellow-500 uppercase tracking-wider font-semibold">
              RFQ Dispatched to Desai Engineering Works
            </span>
            <h3 className="text-2xl font-bold text-white font-heading uppercase tracking-tight">
              Quotation Request Confirmed
            </h3>
            <div className="p-4 rounded-none bg-[#131822] border border-[#222c3c] text-left text-xs space-y-1.5 text-zinc-300">
              <div>Reference Code: <strong className="text-yellow-400">{submittedRef}</strong></div>
              <div>Component: <span className="text-white">{formData.componentType}</span></div>
              <div>Batch Volume: <span className="text-white">{formData.quantity} Units</span></div>
              <div>Delivery Target: <span className="text-white">{formData.targetTimeline}</span></div>
            </div>
            <p className="text-xs text-zinc-400">
              Our engineering team in Bhosari MIDC, Pune will review the dimensional drawings and respond within 24 hours.
            </p>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs uppercase tracking-wider transition-colors border border-yellow-400"
            >
              Done &amp; Return to Inspection
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 uppercase tracking-wider mb-2 font-semibold">
              <FileText className="w-3.5 h-3.5" />
              <span>Automotive RFQ &amp; Tooling Request</span>
            </div>
            <h3 className="text-2xl font-bold text-white font-heading uppercase tracking-tight">
              Request Precision Machining Quote
            </h3>
            <p className="text-xs text-zinc-400 mt-1 mb-6 font-mono-tech">
              Desai Engineering Works • Bhosari MIDC Pune • ISO 9001:2015 Certified
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Contact Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={formData.customerName}
                    onChange={(e) => setFormData(p => ({ ...p, customerName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Company / Organization *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Tier-1 Automotive System"
                    value={formData.companyName}
                    onChange={(e) => setFormData(p => ({ ...p, companyName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Corporate Email *
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="+91 98220 XXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Part Description / Type
                  </label>
                  <input
                    type="text"
                    value={formData.componentType}
                    onChange={(e) => setFormData(p => ({ ...p, componentType: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Raw Material
                  </label>
                  <select
                    value={formData.material}
                    onChange={(e) => setFormData(p => ({ ...p, material: e.target.value as MaterialId }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  >
                    {MATERIALS.map(m => (
                      <option key={m.id} value={m.id}>{m.grade} ({m.name})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Estimated Batch Volume
                  </label>
                  <select
                    value={formData.quantity}
                    onChange={(e) => setFormData(p => ({ ...p, quantity: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  >
                    <option value="250">250 units (Pilot / Prototyping)</option>
                    <option value="1000">1,000 units</option>
                    <option value="5000">5,000 units (Standard Serial)</option>
                    <option value="25000">25,000+ units (OEM Contract)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                    Tolerance Requirement
                  </label>
                  <select
                    value={formData.toleranceRequirement}
                    onChange={(e) => setFormData(p => ({ ...p, toleranceRequirement: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                  >
                    <option value="±0.005 mm (5 Microns - High Precision)">±0.005 mm (5 Microns - Precision CMM)</option>
                    <option value="±0.010 mm (Standard Automotive Turned)">±0.010 mm (Automotive Standard)</option>
                    <option value="±0.025 mm (Commercial Machining)">±0.025 mm (Commercial)</option>
                  </select>
                </div>
              </div>

              {/* Attach drawing note */}
              <div>
                <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                  Attach CAD Drawing (.STEP, .IGS, .PDF)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="modal-cad-file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFormData(p => ({ ...p, fileName: e.target.files![0].name }));
                      }
                    }}
                  />
                  <label
                    htmlFor="modal-cad-file"
                    className="px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-zinc-300 hover:text-white text-xs font-mono-tech cursor-pointer flex items-center gap-1.5"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-yellow-500" />
                    <span>{formData.fileName ? formData.fileName : 'Browse CAD File...'}</span>
                  </label>
                  {formData.fileName && (
                    <span className="text-xs text-emerald-400 font-mono-tech">Attached</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-1">
                  Additional Notes (Hardness, Finish, Plating)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Case depth 0.8mm required, ground bore Ra 0.4 µm."
                  value={formData.notes}
                  onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-none bg-[#131822] border border-[#222c3c] text-xs text-white focus:outline-none focus:border-yellow-500 font-mono-tech"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 border border-yellow-400"
              >
                {isSubmitting ? (
                  <span>Transmitting Proposal Request...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-black" />
                    <span>SUBMIT AUTOMOTIVE RFQ NOW</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
