import { WHY_DESAI_PILLARS, CLIENT_PARTNERS } from '../data/manufacturingData';
import { ShieldCheck, CheckCircle2, Award, ArrowRight, Building, Sparkles } from 'lucide-react';

interface WhyDesaiSectionProps {
  onOpenRfq: () => void;
}

export default function WhyDesaiSection({ onOpenRfq }: WhyDesaiSectionProps) {
  return (
    <section id="why-desai" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2 bg-[#171e29] px-3 py-1 rounded-none border border-yellow-500/30">
            <Award className="w-3.5 h-3.5" />
            <span>Industrial Trust &amp; Partnerships</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
            WHY DESAI ENGINEERING
          </h2>
          <p className="text-sm text-zinc-400 mt-2">
            Engineering solutions for demanding industrial applications. Built on 4 uncompromised pillars.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {WHY_DESAI_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.id || idx}
              className="p-6 rounded-none bg-[#12161f] border border-[#1f2633] hover:border-yellow-500/50 transition-all duration-300 flex flex-col justify-between group relative"
            >
              {/* Corner accent marker */}
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#2f3a4e] group-hover:border-yellow-500 transition-colors" />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xl font-bold font-mono-tech text-zinc-400 group-hover:text-yellow-500 transition-colors">
                    0{idx + 1}
                  </span>
                  <div className="w-1.5 h-1.5 bg-[#2f3a4e] group-hover:bg-yellow-500 transition-colors" />
                </div>

                <h3 className="text-lg font-bold text-white font-heading uppercase tracking-wide group-hover:text-zinc-100 transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mt-2 font-mono-tech">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-[#1f2633] flex items-center justify-between text-[11px] font-mono-tech text-yellow-500">
                <span className="uppercase tracking-wider">{pillar.metric}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-yellow-500" />
              </div>
            </div>
          ))}
        </div>

        {/* Section 16: B2B Client & Industry Trust */}
        <div className="p-8 rounded-none bg-[#10141d] border border-[#1f2633] relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#1f2633]">
            <div>
              <span className="text-xs font-mono-tech text-yellow-500 uppercase tracking-wider font-semibold">
                TIER-1 AUTOMOTIVE &amp; INDUSTRIAL CLIENT FOOTPRINT
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1 uppercase tracking-tight">
                Engineering Solutions for Demanding Industrial Applications
              </h3>
            </div>

            <button
              onClick={onOpenRfq}
              className="flex items-center gap-2 px-5 py-2.5 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider whitespace-nowrap shadow-sm border border-yellow-400 transition-all"
            >
              <span>BECOME A SUPPLY CHAIN PARTNER</span>
              <ArrowRight className="w-3.5 h-3.5 text-black" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
            {CLIENT_PARTNERS.map((partner, pIdx) => (
              <div 
                key={pIdx}
                className="p-4 rounded-none bg-[#0a0d13] border border-[#1f2633] flex flex-col justify-between"
              >
                <div>
                  <div className="text-sm font-bold text-white font-heading uppercase tracking-tight">{partner.name}</div>
                  <div className="text-xs font-mono-tech text-yellow-500 mt-0.5 uppercase tracking-wider">{partner.tier}</div>
                  <div className="text-xs text-zinc-400 mt-2 font-mono-tech">{partner.category}</div>
                </div>

                <div className="mt-4 pt-2 border-t border-[#1f2633] flex items-center justify-between text-[11px] font-mono-tech text-zinc-400">
                  <span className="uppercase tracking-wider">{partner.badge}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-yellow-500" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[#1f2633] flex flex-wrap items-center justify-between gap-4 text-xs font-mono-tech text-zinc-400 uppercase tracking-wider">
            <div>LOCATION: Bhosari MIDC, Industrial Corridor, Pune 411026</div>
            <div>AUDITED COMPLIANCE: 100% PPAP Level 3 Documentation &amp; SPC Records</div>
          </div>
        </div>

      </div>
    </section>
  );
}
