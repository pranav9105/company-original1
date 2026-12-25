import { useState, ChangeEvent, FormEvent } from 'react';
import { MATERIALS, AUTOMOTIVE_PARTS } from '../data/manufacturingData';
import DewLogo from './DewLogo';
import { 
  UploadCloud, 
  Send, 
  CheckCircle2, 
  FileText, 
  ShieldCheck, 
  Mail, 
  Phone, 
  MapPin, 
  Clock,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Navigation
} from 'lucide-react';

export default function ContactRfqSection() {
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    partDescription: '',
    targetMaterial: 'steel-20mncr5',
    batchSize: 'medium',
    tolerances: '±0.010mm',
    notes: '',
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rfqSuccessRef, setRfqSuccessRef] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const generatedId = `DE-RFQ-${Math.floor(100000 + Math.random() * 900000)}`;
      setRfqSuccessRef(generatedId);
    }, 900);
  };

  return (
    <section id="contact" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2 bg-[#171e29] px-3 py-1 rounded-none border border-yellow-500/30">
            <FileText className="w-3.5 h-3.5" />
            <span>Direct Engineering Consultation &amp; Quotation</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading uppercase tracking-tight">
            LET'S BUILD THE NEXT COMPONENT.
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 mt-3 font-medium">
            Have a drawing, component or manufacturing requirement? Talk to our engineering team.
          </p>
        </div>

        {/* Form and Contact Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Direct Plant Contact & Credentials */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-none bg-[#10141d] border border-[#1f2633] space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-1 bg-[#0b0e14] border border-[#222a38]">
                  <DewLogo size="md" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white font-heading uppercase tracking-tight">
                    Desai Engineering Works
                  </h3>
                  <div className="text-[10px] text-yellow-500 font-mono-tech tracking-wider font-semibold">
                    देसाई इंजिनिअरिंग वर्क्स
                  </div>
                </div>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed font-mono-tech">
                Manufacturing &amp; supply of CNC machined components. Precision turned parts, synchronizer components, and transmission gear assemblies in Pune, Maharashtra.
              </p>

              <div className="space-y-4 pt-2 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white uppercase tracking-wider text-[11px] font-mono-tech">Manufacturing Plant &amp; Works:</strong>
                    <p className="text-zinc-300 mt-0.5 font-mono-tech text-[11px]">
                      S-Block, Plot No. 218, MIDC Bhosari, Pune - 411026, Maharashtra, India
                    </p>
                    <div className="mt-2">
                      <a
                        href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-tech uppercase tracking-wider bg-yellow-950/40 text-yellow-400 border border-yellow-800/60 hover:bg-yellow-900/50 hover:text-white transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-yellow-500" />
                        <span>Open in Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white uppercase tracking-wider text-[11px] font-mono-tech">Works &amp; Sales Hotline:</strong>
                    <div className="text-zinc-300 mt-0.5 font-mono-tech text-[11px] space-y-0.5">
                      <div>
                        Mob: <a href="tel:+919422028029" className="hover:text-yellow-400 text-white font-semibold transition-colors">+91 9422028029</a>
                      </div>
                      <div>
                        Alt: <a href="tel:+917798139582" className="hover:text-yellow-400 text-zinc-300 transition-colors">+91 7798139582</a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white uppercase tracking-wider text-[11px] font-mono-tech">Direct RFQ Email:</strong>
                    <p className="text-yellow-500 mt-0.5 font-mono-tech text-[11px]">
                      <a href="mailto:desaiengg1@gmail.com" className="hover:underline">
                        desaiengg1@gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white uppercase tracking-wider text-[11px] font-mono-tech">Working Shifts:</strong>
                    <p className="text-zinc-400 mt-0.5 font-mono-tech text-[11px]">
                      Monday – Saturday: 08:00 to 20:00 IST
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps & Factory Location Card */}
            <div className="p-5 rounded-none bg-[#10141d] border border-[#1f2633] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Factory Location • Google Maps</span>
                </div>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 bg-yellow-950/60 text-yellow-400 border border-yellow-800/40 uppercase">
                  Pune Hub
                </span>
              </div>

              <div className="p-3 bg-[#0a0d13] border border-[#1b222f] space-y-2 font-mono-tech text-[11px]">
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500 uppercase">Sector:</span>
                  <span className="text-white font-semibold">S-Block, Bhosari MIDC</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500 uppercase">Plot Number:</span>
                  <span className="text-white font-semibold">Plot No. 218</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500 uppercase">PIN Code:</span>
                  <span className="text-zinc-200">411026 (Pune)</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300 border-t border-[#181f2b] pt-1.5">
                  <span className="text-zinc-500 uppercase">Corridor:</span>
                  <span className="text-emerald-400">NH-48 Pune-Nashik Auto Belt</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-black text-[11px] font-mono-tech uppercase tracking-wider font-semibold transition-colors text-center"
                >
                  <MapPin className="w-3.5 h-3.5 text-black" />
                  <span>View on Map</span>
                </a>
                <a
                  href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#141924] hover:bg-[#1a2130] text-zinc-200 border border-[#242f40] text-[11px] font-mono-tech uppercase tracking-wider font-semibold transition-colors text-center"
                >
                  <Navigation className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            {/* DFM & NDA Assurance Card */}
            <div className="p-5 rounded-none bg-[#10141d] border border-[#1f2633] space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Strict Non-Disclosure Guarantee</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono-tech">
                All customer CAD blueprints, 2D drawings, tolerances, and proprietary part geometries remain strictly protected under standard bilateral NDA protocols.
              </p>
            </div>
          </div>

          {/* Right Column: Professional B2B RFQ Form */}
          <div className="lg:col-span-8 p-6 sm:p-8 rounded-none bg-[#10141d] border border-[#1f2633]">
            {rfqSuccessRef ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 rounded-none bg-emerald-950/50 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-700/50">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-white font-heading uppercase tracking-tight">
                  RFQ Transmitted to Engineering Desk
                </h3>
                <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
                  Thank you. Your RFQ dossier has been assigned to our senior tool engineer. We will review your drawing and reply with feasibility &amp; quotation within 24 hours.
                </p>
                <div className="p-3 bg-[#090c12] rounded-none border border-[#1f2633] font-mono-tech text-sm text-yellow-400 inline-block uppercase tracking-wider">
                  Reference Dossier: <strong>{rfqSuccessRef}</strong>
                </div>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setRfqSuccessRef(null);
                      setUploadedFile(null);
                    }}
                    className="px-6 py-2.5 rounded-none bg-[#141924] hover:bg-[#1c2331] text-white text-xs font-mono-tech uppercase tracking-wider border border-[#222c3c]"
                  >
                    Submit Another Component Requirement
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#1f2633]">
                  <h3 className="text-lg font-bold text-white font-heading uppercase tracking-tight">
                    Request a Quote / Drawing Upload
                  </h3>
                  <span className="text-[11px] font-mono-tech text-yellow-500 uppercase tracking-wider">
                    * 24h Engineering Response
                  </span>
                </div>

                {/* Company & Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono-tech">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      COMPANY NAME *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Automotive Tier-1 Systems Ltd."
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      CONTACT PERSON *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. S. K. Sharma (Purchase / Tooling)"
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono-tech">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      CORPORATE EMAIL *
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="procurement@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      PHONE / WHATSAPP *
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 98220 00000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                </div>

                {/* Part & Material Specification */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono-tech">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      COMPONENT / PART NAME
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Speedo Sleeve / Gear Blank"
                      value={formData.partDescription}
                      onChange={(e) => setFormData({ ...formData, partDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      TARGET METALLURGY
                    </label>
                    <select
                      value={formData.targetMaterial}
                      onChange={(e) => setFormData({ ...formData, targetMaterial: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white focus:outline-none focus:border-yellow-500"
                    >
                      {MATERIALS.map((m) => (
                        <option key={m.id} value={m.id} className="bg-[#090c12] text-white">
                          {m.name} ({m.grade})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                      BATCH VOLUME (MONTHLY)
                    </label>
                    <select
                      value={formData.batchSize}
                      onChange={(e) => setFormData({ ...formData, batchSize: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white focus:outline-none focus:border-yellow-500"
                    >
                      <option value="pilot" className="bg-[#090c12] text-white">Pilot Batch (100 - 500 pcs)</option>
                      <option value="medium" className="bg-[#090c12] text-white">Medium Production (1,000 - 5,000 pcs)</option>
                      <option value="high" className="bg-[#090c12] text-white">High Volume Serial (5,000 - 25,000+ pcs)</option>
                    </select>
                  </div>
                </div>

                {/* CAD File Upload Dropzone */}
                <div className="font-mono-tech">
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                    ATTACH ENGINEERING DRAWING OR 3D CAD FILE (.PDF, .DWG, .DXF, .STEP, .STP)
                  </label>
                  <div className="relative border-2 border-dashed border-[#232c3d] hover:border-yellow-500/60 rounded-none p-5 text-center transition-colors bg-[#090c12]">
                    <input
                      type="file"
                      id="rfq-file-upload-input"
                      onChange={handleFileChange}
                      accept=".pdf,.dwg,.dxf,.step,.stp,.iges,.png,.jpg,.jpeg"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <UploadCloud className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    {uploadedFile ? (
                      <div className="text-xs text-emerald-400 font-mono-tech font-bold uppercase tracking-wider">
                        Attached: {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
                      </div>
                    ) : (
                      <>
                        <div className="text-xs text-zinc-300 font-medium uppercase tracking-wider">
                          Drag &amp; Drop or click to attach drawing / blueprint
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">
                          Supported formats: PDF, STEP, STP, DWG, DXF, IGES (Up to 25MB)
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Additional Notes */}
                <div className="font-mono-tech">
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                    SPECIAL TOLERANCE, HEAT TREATMENT OR PPAP REQUIREMENTS
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide GD&T callouts, surface roughness requirements (Ra), case hardening depth, or dispatch schedules..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#090c12] border border-[#1f2633] rounded-none text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
                  />
                </div>

                {/* Form Action Buttons matching Prompt (Request a Quote, Contact Engineering) */}
                <div className="pt-2 flex flex-wrap items-center gap-3 font-mono-tech">
                  <button
                    id="rfq-submit-button"
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs uppercase tracking-wider transition-all border border-yellow-400 shadow-sm disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>TRANSMITTING DOSSIER...</span>
                    ) : (
                      <>
                        <span>Request a Quote</span>
                        <Send className="w-3.5 h-3.5 text-black" />
                      </>
                    )}
                  </button>

                  <a
                    href="mailto:desaiengg1@gmail.com"
                    className="px-5 py-3 rounded-none bg-[#141924] hover:bg-[#1a2130] text-zinc-300 text-xs font-mono-tech uppercase tracking-wider font-semibold border border-[#222c3c] transition-all"
                  >
                    Contact Engineering
                  </a>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
