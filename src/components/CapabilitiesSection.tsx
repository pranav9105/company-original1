import { useState } from 'react';
import { CAPABILITIES } from '../data/manufacturingData';
import { ArrowRight, Wrench, ExternalLink } from 'lucide-react';

interface CapabilitiesSectionProps {
  onSelectCapability?: (id: string) => void;
  onOpenRfq: () => void;
}

export default function CapabilitiesSection({ onSelectCapability, onOpenRfq }: CapabilitiesSectionProps) {
  const [hoveredCap, setHoveredCap] = useState<string | null>(null);

  return (
    <section id="capabilities" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Wrench className="w-3.5 h-3.5" />
              <span>Core Manufacturing Scope</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              Manufacturing Capabilities
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl">
              High-precision subtractive machining infrastructure purpose-engineered for demanding automotive tolerances, rapid cycle times, and zero-defect quality standards.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenRfq}
              className="flex items-center gap-2 px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider transition-all shadow-sm active:scale-95 border border-yellow-400"
            >
              <span>DISCUSS CUSTOM JOB WORK</span>
              <ArrowRight className="w-3.5 h-3.5 text-black" />
            </button>
          </div>
        </div>

        {/* 6 Capabilities Interactive Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map((cap) => {
            const isHovered = hoveredCap === cap.id;

            return (
              <div
                key={cap.id}
                id={`capability-card-${cap.id}`}
                onMouseEnter={() => setHoveredCap(cap.id)}
                onMouseLeave={() => setHoveredCap(null)}
                className={`relative rounded-none p-6 border transition-all duration-200 flex flex-col justify-between overflow-hidden group ${
                  isHovered
                    ? 'bg-[#151a24] border-yellow-500/70 shadow-lg'
                    : 'bg-[#11151e] border-[#1e2533] hover:border-[#2b3548]'
                }`}
              >
                {/* Subtle top yellow hairline accent */}
                <div 
                  className={`absolute top-0 left-0 right-0 h-0.5 transition-all duration-300 ${
                    isHovered 
                      ? 'bg-yellow-500 opacity-100' 
                      : 'bg-transparent opacity-0'
                  }`} 
                />

                <div>
                  {/* Step Number & Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-xl font-bold font-mono-tech text-zinc-600 group-hover:text-yellow-500 transition-colors">
                      {cap.code}
                    </span>
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-none bg-[#181f2b] text-zinc-300 border border-[#263143] uppercase tracking-wider">
                      {cap.badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-white font-heading group-hover:text-yellow-400 transition-colors uppercase tracking-tight">
                    {cap.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-zinc-400 leading-relaxed mt-2 mb-5">
                    {cap.description}
                  </p>

                  {/* Technical Specifications Matrix */}
                  <div className="space-y-1.5 pt-3 border-t border-[#1d2432]">
                    <div className="text-[10px] font-mono-tech text-zinc-500 uppercase tracking-wider">Machining Specs:</div>
                    {cap.specs.map((spec, sIdx) => (
                      <div key={sIdx} className="flex items-center gap-2 text-xs text-zinc-300 font-mono-tech">
                        <span className="w-1 h-1 rounded-none bg-yellow-500" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="mt-6 pt-4 border-t border-[#1c2331] flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-wider text-yellow-400 group-hover:text-yellow-300 flex items-center gap-1">
                    Explore Capability
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>

                  <button
                    onClick={() => {
                      if (onSelectCapability) onSelectCapability(cap.id);
                      onOpenRfq();
                    }}
                    className="p-1.5 rounded-none bg-[#181e28] hover:bg-yellow-500 hover:text-black text-zinc-400 transition-colors text-xs border border-[#263042]"
                    title="Request quote for this capability"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
