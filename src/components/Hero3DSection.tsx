import { useState } from 'react';
import { ComponentId, MaterialId } from '../types';
import { CLIENT_PARTNERS } from '../data/manufacturingData';
import Hero3DComponent from './Hero3DComponent';
import heroPlantImage from '../assets/images/precision_manufacturing_plant_hero_1789644350602.jpg';
import { 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  ChevronRight,
  Factory,
  Layers,
  Cpu,
  Sparkles,
  Gauge,
  Workflow
} from 'lucide-react';

interface Hero3DSectionProps {
  selectedPartId: ComponentId;
  selectedMaterialId: MaterialId;
  onSelectPart: (id: ComponentId) => void;
  onSelectMaterial: (id: MaterialId) => void;
  onOpenRfq: () => void;
}

export default function Hero3DSection({
  selectedPartId,
  selectedMaterialId,
  onSelectPart,
  onSelectMaterial,
  onOpenRfq
}: Hero3DSectionProps) {
  const [highContrastMode, setHighContrastMode] = useState(false);

  return (
    <section id="hero" className="relative pt-6 pb-12 px-4 overflow-hidden bg-[#0b0e13]">
      {/* Subtle Industrial Environment Background (No neon, no excessive particles) */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
        <img
          src={heroPlantImage}
          alt="Desai Engineering Precision Automotive Component Manufacturing Facility"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center transition-all duration-700 ${
            highContrastMode 
              ? 'opacity-30 filter contrast-125 brightness-85 scale-100' 
              : 'opacity-15 filter contrast-110 brightness-65 scale-105'
          }`}
        />
        {/* Soft graphite gradients & metallic surface depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e13]/95 via-[#0b0e13]/90 to-[#0b0e13]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0e13] via-[#0b0e13]/85 to-[#0b0e13]/60" />
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Facility View Toggle / Micro header */}
        <div className="flex items-center justify-end mb-4">
          <button
            onClick={() => setHighContrastMode(!highContrastMode)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#12161f] hover:bg-[#181d28] border border-[#222938] text-[10px] font-mono-tech text-zinc-400 hover:text-white transition-all uppercase tracking-wider"
            title="Toggle background plant image visibility"
          >
            <Factory className="w-3 h-3 text-yellow-500" />
            <span>Facility Atmosphere: {highContrastMode ? 'High' : 'Restrained'}</span>
          </button>
        </div>

        {/* Hero Grid: Two-Column Composition (Left: Value Prop & Stats, Right: Dominant 3D Component) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* LEFT COLUMN: B2B Automotive Manufacturing & CTAs (approx 52%) */}
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-3.5">
              {/* Category Eyebrow */}
              <div className="inline-flex items-center gap-2 text-xs font-mono-tech font-semibold tracking-wider text-yellow-500 uppercase">
                <span className="w-1.5 h-1.5 bg-yellow-500" />
                <span>B2B AUTOMOTIVE MANUFACTURING</span>
              </div>
              
              {/* Primary Headings requested */}
              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-white font-heading leading-[1.08] uppercase">
                PRECISION ENGINEERED.<br />
                <span className="text-zinc-300">
                  BUILT FOR AUTOMOTIVE PERFORMANCE.
                </span>
              </h1>
            </div>

            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
              High-volume serial production of critical transmission, synchronizer, and CNC-machined turned parts for automotive Tier-1 assemblies. Built in Pune, India with micron-level process repeatability.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono-tech">
              <a
                id="hero-explore-capabilities-btn"
                href="#capabilities"
                className="flex items-center gap-2 px-7 py-3.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-yellow-950/20 active:scale-95 border border-yellow-400/80"
              >
                <span>EXPLORE CAPABILITIES</span>
                <ArrowRight className="w-4 h-4 text-black" />
              </a>

              <button
                id="hero-talk-engineers-btn"
                onClick={onOpenRfq}
                className="flex items-center gap-2 px-7 py-3.5 bg-[#141822] hover:bg-[#1c2230] text-zinc-100 border border-[#2a3446] text-xs uppercase tracking-wider font-semibold transition-all hover:text-white hover:border-yellow-500/50"
              >
                <span>ENQUIRE NOW</span>
                <ChevronRight className="w-3.5 h-3.5 text-yellow-500" />
              </button>
            </div>

            {/* Section 7: Hero Statistics (Large Typography, Less UI-Box Styling) */}
            <div className="grid grid-cols-3 gap-6 pt-5 border-t border-[#1a212d] font-mono-tech">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  ±0.005<span className="text-sm text-yellow-500 font-semibold ml-0.5">mm</span>
                </div>
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider mt-1 font-medium">
                  PRECISION CAPABILITY
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  CNC / VMC
                </div>
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider mt-1 font-medium">
                  MACHINING CELLS
                </div>
              </div>

              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
                  &lt; 25<span className="text-sm text-zinc-400 font-semibold ml-1">PPM</span>
                </div>
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider mt-1 font-medium">
                  QUALITY TARGET
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Large 3D Automotive Component (approx 48%, visually dominates) */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <Hero3DComponent onExploreClick={onOpenRfq} />
          </div>

        </div>

        {/* Section 9: Real Automotive Visual Storytelling Transition */}
        {/* Storyline: RAW MATERIAL → MACHINING → PRECISION → INSPECTION → AUTOMOTIVE COMPONENT */}
        <div className="mt-14 pt-8 border-t border-[#18202b]">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider">
                AUTOMOTIVE MANUFACTURING LIFECYCLE
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white font-heading uppercase tracking-tight mt-0.5">
                PRECISION THAT MOVES INDUSTRY
              </h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono-tech max-w-md">
              From certified steel billets to serialized automotive assemblies with full PPAP &amp; DFM traceability.
            </p>
          </div>

          {/* 5-Step Storytelling Progression Pipeline */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono-tech">
            
            <div className="p-3.5 bg-[#0f131a] border border-[#1d2533] space-y-1.5 group hover:border-yellow-500/50 transition-colors">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase">
                <span>STAGE 01</span>
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wide group-hover:text-yellow-400 transition-colors">
                RAW MATERIAL
              </div>
              <div className="text-[10px] text-zinc-400 leading-normal">
                Spectro-tested 20MnCr5, EN353 &amp; AISI 316L certified billets.
              </div>
            </div>

            <div className="p-3.5 bg-[#0f131a] border border-[#1d2533] space-y-1.5 group hover:border-yellow-500/50 transition-colors">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase">
                <span>STAGE 02</span>
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wide group-hover:text-yellow-400 transition-colors">
                CNC MACHINING
              </div>
              <div className="text-[10px] text-zinc-400 leading-normal">
                4-Axis CNC turning, gear hobbing &amp; spline broaching.
              </div>
            </div>

            <div className="p-3.5 bg-[#0f131a] border border-[#1d2533] space-y-1.5 group hover:border-yellow-500/50 transition-colors">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase">
                <span>STAGE 03</span>
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wide group-hover:text-yellow-400 transition-colors">
                PRECISION FINISH
              </div>
              <div className="text-[10px] text-zinc-400 leading-normal">
                Sub-micron cylindrical grinding, case carburizing (58-62 HRC).
              </div>
            </div>

            <div className="p-3.5 bg-[#0f131a] border border-[#1d2533] space-y-1.5 group hover:border-yellow-500/50 transition-colors">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase">
                <span>STAGE 04</span>
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wide group-hover:text-yellow-400 transition-colors">
                CMM INSPECTION
              </div>
              <div className="text-[10px] text-zinc-400 leading-normal">
                Carl Zeiss CMM verification, optical profiling &amp; surface Ra analysis.
              </div>
            </div>

            <div className="p-3.5 bg-[#121721] border border-yellow-500/40 space-y-1.5 group">
              <div className="flex items-center justify-between text-[10px] text-yellow-500 uppercase">
                <span>STAGE 05</span>
                <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wide text-yellow-400">
                AUTOMOTIVE COMPONENT
              </div>
              <div className="text-[10px] text-zinc-300 leading-normal">
                Serialized dispatch for Tier-1 transmission &amp; chassis lines.
              </div>
            </div>

          </div>

          {/* Tier-1 Automotive Partner Footprint */}
          <div className="mt-8 pt-6 border-t border-[#151c27]">
            <div className="text-center text-[10px] font-mono-tech text-zinc-400 uppercase tracking-widest mb-4">
              TRUSTED PRECISION PARTNER TO AUTOMOTIVE TIER-1 SYSTEMS
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {CLIENT_PARTNERS.map((partner, idx) => (
                <div 
                  key={idx}
                  className="p-3 bg-[#0d1017] border border-[#1a212d] hover:border-yellow-500/50 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white font-heading group-hover:text-yellow-400 transition-colors">
                      {partner.name}
                    </div>
                    <div className="text-[10px] text-yellow-500 font-mono-tech mt-0.5">
                      {partner.tier}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-1">
                      {partner.category}
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#161c27] flex items-center justify-between text-[10px] font-mono-tech text-zinc-400">
                    <span>{partner.badge}</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

