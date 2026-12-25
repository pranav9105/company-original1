import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { MaterialId, RfqFormData, AutomotivePart } from '../types';
import { MATERIALS, AUTOMOTIVE_PARTS } from '../data/manufacturingData';
import { 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  Clock, 
  Calculator, 
  Sparkles, 
  AlertCircle,
  FileCheck,
  Send,
  Building,
  Mail,
  Phone,
  User
} from 'lucide-react';

interface InstantRfqSectionProps {
  initialPart?: AutomotivePart | null;
  initialMaterialId?: MaterialId;
}

export default function InstantRfqSection({
  initialPart,
  initialMaterialId = 'steel-20mncr5'
}: InstantRfqSectionProps) {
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

  const selectedMaterial = MATERIALS.find(m => m.id === formData.material) || MATERIALS[0];

  // Dynamic estimate calculations based on selections
  const qtyNum = parseInt(formData.quantity) || 1000;
  const estimatedDays = qtyNum <= 500 ? '5 - 7 Days' : qtyNum <= 5000 ? '12 - 15 Days' : '20 - 25 Days';
  const recommendedMachine = formData.componentType.toLowerCase().includes('rail') || formData.componentType.toLowerCase().includes('flange')
    ? '4-Axis VMC + CNC Lathe Hybrid'
    : 'Multi-Axis CNC Turning Center (Fanuc 0i-TF)';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const refId = `DE-RFQ-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedRef(refId);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // graceful fallback
      }
    }, 900);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFormData(prev => ({ ...prev, fileName: e.dataTransfer.files[0].name }));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, fileName: e.target.files[0].name }));
    }
  };

  return (
    <section id="rfq-calculator" className="py-16 px-4 bg-neutral-950 border-t border-neutral-800/80 relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono-tech font-semibold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            <span>Instant Engineering Feasibility &amp; Quote Request</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading">
            Request Automotive Manufacturing RFQ
          </h2>
          <p className="text-sm text-neutral-400 mt-2">
            Upload CAD drawings (.STEP, .IGES, .PDF) or configure specifications. Our technical engineering team in Bhosari, Pune delivers comprehensive commercial proposals within 24 hours.
          </p>
        </div>

        {submittedRef ? (
          /* Submission Success State */
          <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-neutral-900/90 border border-emerald-500/40 text-center shadow-2xl backdrop-blur-xl animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-4 border border-emerald-500/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-xs font-mono-tech text-emerald-400 uppercase tracking-widest font-semibold">
              RFQ Dispatched to Engineering Desk
            </span>

            <h3 className="text-2xl font-bold text-white font-heading mt-2">
              Quotation Request Confirmed
            </h3>

            <div className="my-6 p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 text-left space-y-2 font-mono-tech text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Reference ID:</span>
                <strong className="text-amber-400">{submittedRef}</strong>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Component:</span>
                <strong className="text-white">{formData.componentType}</strong>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Material:</span>
                <span className="text-white">{selectedMaterial.grade}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Quantity:</span>
                <span className="text-white">{formData.quantity} Units</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Direct Dispatch:</span>
                <span className="text-sky-400">desaiengg1@gmail.com</span>
              </div>
            </div>

            <p className="text-sm text-neutral-300 leading-relaxed mb-6">
              Thank you, <strong className="text-white">{formData.customerName || 'Engineering Partner'}</strong>. 
              Our automotive application specialists will review your GD&amp;T tolerances and return a detailed machining cost breakdown, tooling plan, and PPAP schedule within 24 business hours.
            </p>

            <button
              onClick={() => setSubmittedRef(null)}
              className="px-6 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-all"
            >
              Configure Another Component
            </button>
          </div>
        ) : (
          /* Main RFQ Form & Live Estimator */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Input Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-neutral-900/70 border border-neutral-800 shadow-xl space-y-6">
              
              {/* Contact Information */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono-tech mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  <span>1. Contact &amp; Company Details</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Your Name / Title *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Rajesh Kumar (Procurement Manager)"
                      value={formData.customerName}
                      onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Company / Organization *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Precision Auto Systems / Tier-1 OEM"
                      value={formData.companyName}
                      onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Corporate Email *
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="name@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 98220 XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="pt-4 border-t border-neutral-800">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono-tech mb-4 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-amber-400" />
                  <span>2. Component &amp; Machining Specifications</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Component Geometry / Job Name
                    </label>
                    <select
                      value={formData.componentType}
                      onChange={(e) => setFormData(prev => ({ ...prev, componentType: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      {AUTOMOTIVE_PARTS.map(p => (
                        <option key={p.id} value={p.title}>{p.title}</option>
                      ))}
                      <option value="Custom Turned Shaft (Drawings Attached)">Custom Turned Shaft (Drawings Attached)</option>
                      <option value="VMC Milled Automotive Housing">VMC Milled Automotive Housing</option>
                      <option value="Transmission Spline Collar">Transmission Spline Collar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Raw Material Grade
                    </label>
                    <select
                      value={formData.material}
                      onChange={(e) => setFormData(prev => ({ ...prev, material: e.target.value as MaterialId }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      {MATERIALS.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.grade})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Production Quantity (Units / Month)
                    </label>
                    <select
                      value={formData.quantity}
                      onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="250">Pilot Batch / Proto (250 units)</option>
                      <option value="1000">Small Production (1,000 units)</option>
                      <option value="5000">Serial Volume (5,000 units/mo)</option>
                      <option value="25000">Mass Automotive OEM (25,000+ units/mo)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Precision Tolerance Class
                    </label>
                    <select
                      value={formData.toleranceRequirement}
                      onChange={(e) => setFormData(prev => ({ ...prev, toleranceRequirement: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="±0.005 mm (5 Microns - High Precision)">±0.005 mm (5 Microns - High Precision CMM)</option>
                      <option value="±0.010 mm (Standard Automotive Turned)">±0.010 mm (Standard Automotive Turned)</option>
                      <option value="±0.025 mm (Commercial Machining)">±0.025 mm (Commercial Machining)</option>
                      <option value="Sub-3-Micron Cylindrical Ground">Sub-3-Micron Cylindrical Ground (Ra 0.08)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Heat Treatment &amp; Surface Coating
                    </label>
                    <select
                      value={formData.surfaceTreatment}
                      onChange={(e) => setFormData(prev => ({ ...prev, surfaceTreatment: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Case Carburizing & Quenching (58-62 HRC)">Case Carburizing & Quenching (58-62 HRC)</option>
                      <option value="Gas Nitriding / Black QPQ (650+ HV)">Gas Nitriding / Black QPQ (650+ HV)</option>
                      <option value="Hard Chrome Plating (20-25 µm)">Hard Chrome Plating (20-25 µm)</option>
                      <option value="Electroless Nickel / Geomet Zinc Flake">Electroless Nickel / Geomet Zinc Flake</option>
                      <option value="As Machined / Bare Metal Wash">As Machined / Bare Metal Wash</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                      Target Schedule / PPAP Level
                    </label>
                    <select
                      value={formData.targetTimeline}
                      onChange={(e) => setFormData(prev => ({ ...prev, targetTimeline: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="PPAP Level 3 with Full Sample Dimensional Report">PPAP Level 3 with Full Sample Report</option>
                      <option value="Urgent Pre-Series Samples (1-2 Weeks)">Urgent Pre-Series Samples (1-2 Weeks)</option>
                      <option value="Standard Scheduled SOP Rollout">Standard Scheduled SOP Rollout</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Drawing Upload Dropzone */}
              <div className="pt-4 border-t border-neutral-800">
                <label className="block text-xs text-neutral-400 font-mono-tech mb-2">
                  Attach CAD 2D/3D Drawings (.STEP, .IGES, .DWG, .PDF)
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleFileDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                    dragActive ? 'border-amber-500 bg-amber-500/10' : 'border-neutral-800 hover:border-neutral-700 bg-neutral-950/60'
                  }`}
                >
                  <UploadCloud className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
                  {formData.fileName ? (
                    <div className="flex items-center justify-center gap-2 text-xs font-mono-tech text-emerald-400">
                      <FileCheck className="w-4 h-4" />
                      <span>Attached: <strong>{formData.fileName}</strong></span>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-neutral-300 font-medium">
                        Drag &amp; drop engineering CAD files or click to browse
                      </p>
                      <p className="text-[11px] text-neutral-500 font-mono-tech mt-1">
                        Supported: .STEP, .STP, .IGS, .SLDPRT, .DWG, .PDF (Up to 50MB)
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    id="cad-file-input"
                    className="hidden"
                    onChange={handleFileInput}
                    accept=".step,.stp,.iges,.igs,.sldprt,.dwg,.dxf,.pdf"
                  />
                  <label
                    htmlFor="cad-file-input"
                    className="mt-3 inline-block px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono-tech cursor-pointer transition-colors"
                  >
                    Select CAD File
                  </label>
                </div>
              </div>

              {/* Engineering Notes */}
              <div>
                <label className="block text-xs text-neutral-400 font-mono-tech mb-1.5">
                  Critical Features or GD&amp;T Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Critical runout requirement under 0.003 mm between journals, 100% CMM inspection report requested with each shipment."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Submit Button */}
              <button
                id="submit-rfq-form-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm tracking-wide transition-all shadow-lg shadow-amber-500/20 active:scale-98 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin"></span>
                    <span>Analyzing GD&amp;T &amp; Generating Proposal...</span>
                  </div>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>SUBMIT AUTOMOTIVE RFQ FOR ENGINEERING REVIEW</span>
                  </>
                )}
              </button>

            </form>

            {/* Right: Live Technical Feasibility & Plant Allocation Card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                  <span className="text-xs font-mono-tech uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Feasibility Estimate
                  </span>
                  <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    APPROVED
                  </span>
                </div>

                <div className="space-y-3 font-mono-tech text-xs">
                  <div>
                    <div className="text-neutral-400 text-[11px]">Selected Metallurgy:</div>
                    <div className="font-bold text-white mt-0.5">{selectedMaterial.name} ({selectedMaterial.grade})</div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">Tensile: {selectedMaterial.tensileStrength}</div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800/80">
                    <div className="text-neutral-400 text-[11px]">Machine Allocation:</div>
                    <div className="font-bold text-sky-400 mt-0.5">{recommendedMachine}</div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">Control: Fanuc 0i-TF / Siemens 828D</div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800/80">
                    <div className="text-neutral-400 text-[11px]">Estimated Lead Time:</div>
                    <div className="font-bold text-amber-400 text-sm mt-0.5">{estimatedDays}</div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">Includes first-piece CMM validation</div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800/80">
                    <div className="text-neutral-400 text-[11px]">Quality Guarantee:</div>
                    <div className="font-bold text-emerald-400 mt-0.5">PPM &lt; 25 Target • Cpk &gt; 1.67</div>
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 text-[11px] text-neutral-400 space-y-1">
                  <div className="font-semibold text-neutral-300">Desai Engineering Commitment:</div>
                  <p>• Zero hidden tooling maintenance charges on volume contracts</p>
                  <p>• Mill Test Certificates (MTC 3.1) with every consignment</p>
                  <p>• Direct line to Pune Bhosari plant engineering team</p>
                </div>
              </div>

              {/* Direct Engineering Contacts Box */}
              <div className="p-5 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-xs font-mono-tech space-y-2 text-neutral-400">
                <div className="text-white font-bold font-heading">Direct RFQ Hotline:</div>
                <div className="flex items-center gap-2 text-neutral-300">
                  <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <a href="mailto:desaiengg1@gmail.com" className="hover:text-amber-400 truncate">
                    desaiengg1@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-2 text-neutral-300">
                  <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <a href="tel:+919422028029" className="hover:text-amber-400">
                    +91 9422028029 (Bhosari Plant)
                  </a>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}
