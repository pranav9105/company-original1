import { QUALITY_STANDARDS } from '../data/manufacturingData';
import { 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  FileCheck, 
  Microscope, 
  Binary, 
  Workflow,
  Sparkles
} from 'lucide-react';

export default function QualityCertifications() {
  const inspectionSteps = [
    {
      step: '01',
      title: 'Incoming Raw Material MTC 3.1 Verification',
      desc: '100% Optical Emission Spectrometer chemical composition check & ultrasonic internal flaw screening before bar-feeder loading.'
    },
    {
      step: '02',
      title: 'First-Piece Approval & Tool Wear Compensation',
      desc: 'Full dimensional sign-off on Mitutoyo CMM against 3D CAD models. Automatic tool offset compensation updates in Fanuc controller.'
    },
    {
      step: '03',
      title: 'Statistical In-Process SPC Monitoring',
      desc: 'Control charts (X-bar & R) sampled every 15 minutes by CNC operators. Cpk indices tracked continuously with target Cpk > 1.67.'
    },
    {
      step: '04',
      title: 'Pre-Dispatch Metrology & PPAP Level 3 Sign-Off',
      desc: 'Final surface roughness (Ra 0.08–0.4 µm) profilometer testing, magnetic crack inspection, and dimensional certificate issuance.'
    }
  ];

  return (
    <section id="quality-standards" className="py-16 px-4 bg-neutral-900/40 border-t border-neutral-800/80">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono-tech font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>IATF 16949 Compliant Quality System</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading">
            Zero-Defect Automotive Quality Assurance
          </h2>
          <p className="text-sm text-neutral-400 mt-2">
            Desai Engineering has sustained an ISO 9001:2015 certified quality management system since inception, delivering critical tolerances to international Tier-1 automotive assemblies.
          </p>
        </div>

        {/* Quality Standard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {QUALITY_STANDARDS.map((std, i) => (
            <div 
              key={i}
              className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-mono-tech px-2 py-0.5 rounded bg-neutral-900 text-amber-400 border border-neutral-800">
                    {std.code}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white font-heading mb-2">
                  {std.title}
                </h3>

                <p className="text-xs text-neutral-400 leading-relaxed">
                  {std.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-900 text-[11px] font-mono-tech text-neutral-500 flex items-center justify-between">
                <span>Verified Audit</span>
                <span className="text-emerald-400">PASSED 100%</span>
              </div>
            </div>
          ))}
        </div>

        {/* 4-Step Automotive Quality Protocol */}
        <div className="rounded-2xl bg-neutral-950 border border-neutral-800 p-6 lg:p-8">
          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
            <div>
              <h3 className="text-xl font-bold text-white font-heading">
                PPAP &amp; In-Line Quality Inspection Pipeline
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Rigorous automotive gateway verification from incoming forged billet to finished rust-preventive packaging.
              </p>
            </div>
            <span className="text-xs font-mono-tech text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
              Cpk &gt; 1.67 Guarantee
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {inspectionSteps.map((step) => (
              <div 
                key={step.step}
                className="relative pl-6 border-l-2 border-amber-500/40 hover:border-amber-500 transition-colors"
              >
                <div className="text-xs font-mono-tech text-amber-400 font-bold mb-1">
                  STAGE {step.step}
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5 font-heading">
                  {step.title}
                </h4>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
