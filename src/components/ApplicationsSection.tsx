import { useState } from 'react';
import { AUTOMOTIVE_APPLICATIONS, AUTOMOTIVE_PARTS } from '../data/manufacturingData';
import { Car, Cog, ChevronRight, CheckCircle2, ArrowRight } from 'lucide-react';
import { ComponentId } from '../types';

interface ApplicationsSectionProps {
  onSelectPartFor3D: (id: ComponentId) => void;
  onOpenRfq: () => void;
}

export default function ApplicationsSection({ onSelectPartFor3D, onOpenRfq }: ApplicationsSectionProps) {
  const [activeAppId, setActiveAppId] = useState<string>(AUTOMOTIVE_APPLICATIONS[0].id);

  const activeApp = AUTOMOTIVE_APPLICATIONS.find(a => a.id === activeAppId) || AUTOMOTIVE_APPLICATIONS[0];

  return (
    <section id="industries" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Car className="w-3.5 h-3.5" />
              <span>OEM &amp; Tier-1 Vehicle Integration</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              Automotive Applications
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl">
              Precision machined critical components operating across passenger vehicles, commercial trucks, tractors, and heavy industrial machinery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenRfq}
              className="flex items-center gap-2 px-5 py-2.5 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider transition-all border border-yellow-400 shadow-sm"
            >
              <span>DISCUSS YOUR APPLICATION</span>
              <ArrowRight className="w-3.5 h-3.5 text-black" />
            </button>
          </div>
        </div>

        {/* 6 Category Pills / Hotspot Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8 font-mono-tech">
          {AUTOMOTIVE_APPLICATIONS.map((app) => {
            const isActive = app.id === activeAppId;
            return (
              <button
                key={app.id}
                onClick={() => setActiveAppId(app.id)}
                className={`p-3 rounded-none border text-center transition-all ${
                  isActive
                    ? 'bg-[#18202c] border-yellow-500 text-white font-bold shadow-md'
                    : 'bg-[#12161f] border-[#1f2633] text-zinc-400 hover:border-[#2d374a] hover:text-white'
                }`}
              >
                <div className="text-xs uppercase truncate tracking-wider">{app.system || app.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Application Showcase */}
        <div className="p-6 sm:p-8 rounded-none bg-[#12161f] border border-[#1f2633] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: System Description & Operational Requirements */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-block px-3 py-1 rounded-none bg-[#171e29] text-xs font-mono-tech text-yellow-500 border border-yellow-500/30 uppercase tracking-wider">
                SYSTEM: {activeApp.system || activeApp.title}
              </div>

              <h3 className="text-2xl font-bold text-white font-heading uppercase tracking-tight">
                {activeApp.system || activeApp.title} Engineering Applications
              </h3>

              <p className="text-sm text-zinc-300 leading-relaxed">
                {activeApp.description}
              </p>

              <div className="pt-2 font-mono-tech">
                <div className="text-xs uppercase tracking-wider text-zinc-400 mb-2">
                  Operating Demands &amp; Material Stress:
                </div>
                <div className="p-3.5 rounded-none bg-[#0c0f15] border border-[#1d2432] text-xs text-zinc-300 leading-relaxed">
                  {activeApp.requirements || 'Precision automotive standards with tight geometric tolerances and high fatigue endurance.'}
                </div>
              </div>
            </div>

            {/* Right: Manufactured Parts Associated with this System */}
            <div className="lg:col-span-6 space-y-3 font-mono-tech">
              <div className="text-xs text-yellow-500 uppercase tracking-wider flex items-center justify-between font-semibold">
                <span>COMPONENTS PRODUCED BY DESAI ENGINEERING:</span>
                <span className="text-zinc-400">{(activeApp.parts || activeApp.components || []).length} Components</span>
              </div>

              <div className="space-y-2">
                {(activeApp.parts || activeApp.components || []).map((partName, pIdx) => {
                  const matchedPart = AUTOMOTIVE_PARTS.find(p => 
                    p.title.toLowerCase().includes(partName.toLowerCase()) || 
                    partName.toLowerCase().includes(p.title.toLowerCase())
                  );

                  return (
                    <div
                      key={pIdx}
                      className="p-3.5 rounded-none bg-[#0c0f15] border border-[#1d2432] hover:border-yellow-500/50 transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-1.5 h-1.5 bg-yellow-500 group-hover:scale-125 transition-transform" />
                        <div>
                          <div className="text-xs font-bold text-white font-heading uppercase tracking-tight group-hover:text-yellow-400 transition-colors">
                            {partName}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            Automotive Grade • Sub-micron CNC Turned
                          </div>
                        </div>
                      </div>

                      {matchedPart ? (
                        <button
                          onClick={() => onSelectPartFor3D(matchedPart.id)}
                          className="px-3 py-1 rounded-none bg-[#141924] border border-[#222c3c] group-hover:bg-yellow-500 group-hover:border-yellow-400 group-hover:text-black text-zinc-300 text-xs uppercase tracking-wider transition-colors flex items-center gap-1 font-semibold"
                        >
                          <span>Inspect 3D</span> &rarr;
                        </button>
                      ) : (
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Custom Tooling</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
