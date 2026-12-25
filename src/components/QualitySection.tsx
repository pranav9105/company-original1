import { useState } from 'react';
import { QUALITY_PILLARS, QUALITY_EQUIPMENT } from '../data/manufacturingData';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Ruler, 
  Award, 
  Gauge, 
  Sparkles, 
  Search, 
  FileCheck, 
  Microscope,
  Cpu
} from 'lucide-react';

export default function QualitySection() {
  const [selectedEq, setSelectedEq] = useState<number>(0);

  return (
    <section id="quality" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-3 bg-[#171e29] px-3 py-1 rounded-none border border-yellow-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ISO 9001:2015 Audited Quality Management System</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
            QUALITY IS ENGINEERED INTO THE PROCESS.
          </h2>
          <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
            From raw forging lot inspection to final Coordinate Measuring Machine (CMM) reports, our metrology protocols ensure absolute dimensional consistency across high-volume automotive production.
          </p>
        </div>

        {/* 6 Core Quality Pillars requested by user */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {QUALITY_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="p-6 rounded-none bg-[#12161f] border border-[#1f2633] hover:border-yellow-500/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-none bg-[#18202c] text-yellow-500 group-hover:bg-yellow-500 group-hover:text-black transition-colors border border-[#273244]">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono-tech text-zinc-500 group-hover:text-yellow-400 transition-colors uppercase tracking-wider">
                    QA-0{pillar.id}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white font-heading uppercase tracking-tight group-hover:text-yellow-400 transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mt-2">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#1f2633] flex items-center justify-between text-[11px] font-mono-tech text-zinc-500">
                <span className="uppercase tracking-wider">Standard</span>
                <span className="text-zinc-300">{pillar.standard}</span>
              </div>
            </div>
          ))}
        </div>

        {/* CMM & Metrology Equipment Inspection Station */}
        <div className="p-6 sm:p-8 rounded-none bg-[#12161f] border border-[#1f2633] relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#1f2633]">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider">
                <Microscope className="w-4 h-4" />
                <span>Calibrated Metrology Lab Equipment</span>
              </div>
              <h3 className="text-xl font-bold text-white font-heading uppercase tracking-tight mt-1">
                Sub-Micron Measurement Verification Instruments
              </h3>
            </div>

            <div className="text-xs font-mono-tech text-zinc-400">
              TEMPERATURE CONTROLLED: <span className="text-emerald-400 font-bold">20°C ± 1°C</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
            {QUALITY_EQUIPMENT.map((eq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-none bg-[#0c0f15] border border-[#1d2432] hover:border-[#2b3548] transition-all space-y-2 font-mono-tech"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-heading uppercase tracking-tight">{eq.name}</span>
                  <span className="text-[10px] font-mono-tech text-yellow-400 bg-yellow-950/30 px-2 py-0.5 rounded-none border border-yellow-800/40">
                    {eq.accuracy}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400">
                  Range: <span className="text-zinc-200">{eq.range}</span>
                </div>
                <div className="text-[10px] text-zinc-500">
                  {eq.usage}
                </div>
              </div>
            ))}
          </div>

          {/* Certificate Banner */}
          <div className="mt-6 p-4 rounded-none bg-[#161d28] border border-yellow-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tech">
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-yellow-500 shrink-0" />
              <div>
                <div className="text-xs font-bold text-white uppercase tracking-wider">ISO 9001:2015 Certification</div>
                <div className="text-[11px] text-zinc-300">Certified for Precision Machining of Automotive Components</div>
              </div>
            </div>

            <div className="text-xs text-yellow-400 uppercase tracking-wider">
              TRACEABILITY: 100% LOT INSPECTION &amp; PPAP COMPLIANT
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
