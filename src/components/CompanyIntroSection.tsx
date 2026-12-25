import { Compass, CheckCircle2, Award, ChevronRight } from 'lucide-react';
import { QUALITATIVE_STATS } from '../data/manufacturingData';
import automotiveComponentsImg from '../assets/images/automotive_machined_components_1789646125865.jpg';
import DewLogo from './DewLogo';

export default function CompanyIntroSection() {
  const highlights = [
    { title: 'Precision Components', desc: 'Critical tolerances down to ±0.005 mm across high-volume automotive runs.' },
    { title: 'CNC Machining', desc: 'High-rigidity CNC turning centers with continuous cycle repeatability.' },
    { title: 'Automobile Components', desc: 'Transmission, driveline, damper rods, gear blanks, and steering hubs.' },
    { title: 'Custom Manufacturing', desc: 'Tailored tooling setups and rapid PPAP prototypes from engineering CAD drawings.' },
    { title: 'Engineering Solutions', desc: 'Collaborative DFM engineering to optimize cycle times, raw material yield, and longevity.' },
  ];

  return (
    <section id="about" className="py-16 px-4 bg-[#0b0e13] border-t border-[#1c222c] relative overflow-hidden">
      {/* Subtle technical grid lines background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Large Automotive Component Visual Banner (Storytelling: Hero -> Transition -> Large Visual) */}
        <div className="relative mb-14 overflow-hidden border border-[#1e2534] bg-[#0c0f16]">
          <div className="relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden">
            <img 
              src={automotiveComponentsImg}
              alt="High-Precision CNC Machined Automotive Steel Gears & Transmission Components"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center filter contrast-110 brightness-90"
            />
            {/* Subtle graphite vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e13] via-transparent to-[#0b0e13]/50" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0e13]/80 via-transparent to-[#0b0e13]/80" />

            {/* Inset Technical Callouts over Real Metal Component */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-md bg-[#090c12]/90 backdrop-blur-md p-4 border border-[#1f2838]">
                <div className="text-[10px] font-mono-tech text-yellow-500 uppercase tracking-widest font-semibold">
                  SURFACE INTEGRITY &amp; TOLERANCES
                </div>
                <div className="text-base sm:text-lg font-bold text-white font-heading uppercase mt-0.5">
                  Automotive Powertrain &amp; Driveline Assemblies
                </div>
                <p className="text-xs text-zinc-400 font-mono-tech mt-1">
                  100% inspected on Zeiss Coordinate Measuring Machines prior to batch dispatch.
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-3 font-mono-tech text-xs text-zinc-300 bg-[#090c12]/90 px-4 py-3 border border-[#1f2838]">
                <div>
                  <span className="text-yellow-500 font-bold">CASE DEPTH:</span> 0.8 - 1.2 mm
                </div>
                <span className="text-zinc-700">|</span>
                <div>
                  <span className="text-emerald-400 font-bold">HARDNESS:</span> 58 - 62 HRC
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section Tag */}
        <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-3">
          <Compass className="w-3.5 h-3.5" />
          <span>About Desai Engineering • Bhosari MIDC, Pune</span>
        </div>

        {/* Section Headline */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading tracking-tight mb-10 uppercase">
          ENGINEERING PRECISION INTO EVERY COMPONENT.
        </h2>

        {/* Asymmetric Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Bold Asymmetric Display Typography */}
          <div className="lg:col-span-5 p-7 rounded-none bg-[#12161f] border border-[#202735] relative overflow-hidden">
            {/* Blueprint corner crosshairs */}
            <div className="absolute top-2.5 left-2.5 text-zinc-600 font-mono-tech text-[10px]">+ 0.000</div>
            <div className="absolute top-2.5 right-2.5 text-zinc-600 font-mono-tech text-[10px]">+ X/Y</div>
            <div className="absolute bottom-2.5 left-2.5 text-zinc-600 font-mono-tech text-[10px]">ISO 9001:2015</div>
            <div className="absolute bottom-2.5 right-2.5 text-yellow-500 font-mono-tech text-[10px] font-bold">DESAI_ENG</div>

            <div className="my-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-heading tracking-tight leading-none uppercase">
                PRECISION<br />
                <span className="text-zinc-400">
                  MEETS
                </span><br />
                PERFORMANCE.
              </div>

              {/* Official DEW 3D Coin Badge (from company insignia) */}
              <div className="flex flex-col items-center justify-center p-3 bg-[#0a0d13] border border-[#232b3b] shadow-inner shrink-0">
                <DewLogo size="lg" variant="badge3d" className="w-24 h-16" />
                <span className="text-[9px] font-mono-tech text-zinc-400 uppercase tracking-widest mt-1">
                  OFFICIAL EMBLEM
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-400 font-mono-tech leading-relaxed pt-4 border-t border-[#1d232f] uppercase tracking-wide">
              MANUFACTURING EXCELLENCE GROUNDED IN METALLURGICAL RIGOR, RIGID TOOLING, AND AUTOMOTIVE OEM SPECIFICATIONS.
            </p>

            {/* Industrial Stats Preview */}
            <div className="grid grid-cols-2 gap-2.5 mt-5 pt-5 border-t border-[#1d232f]">
              {QUALITATIVE_STATS.slice(0, 2).map((stat, i) => (
                <div key={i} className="p-3 rounded-none bg-[#0c0f15] border border-[#1b212c]">
                  <div className="text-lg sm:text-xl font-bold text-white font-mono-tech">{stat.metric}</div>
                  <div className="text-[11px] text-zinc-300 font-medium mt-0.5">{stat.title}</div>
                  <div className="text-[10px] text-zinc-500 mt-1">{stat.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Company Description & Manufacturing Capabilities */}
          <div className="lg:col-span-7 space-y-6">
            <div className="prose prose-invert max-w-none text-zinc-300 text-sm sm:text-base leading-relaxed space-y-4">
              <p>
                Based in the premier industrial manufacturing corridor of <strong className="text-white">Bhosari MIDC, Pune</strong>, Desai Engineering is a dedicated manufacturer of high-precision turned and machined automotive components. Over more than two decades, we have evolved into a trusted engineering partner for India’s top tier-1 automotive suppliers and heavy engineering manufacturers.
              </p>
              <p>
                Our facility integrates modern CNC turning centers, vertical machining centers (VMC), and high-resolution metrology instruments to deliver components with sub-micron consistency. We manufacture mission-critical parts for automotive transmission systems, powertrain dampening assemblies, drivelines, and chassis mechanisms.
              </p>
            </div>

            {/* Core Capability Pillars */}
            <div className="pt-2">
              <div className="text-xs font-mono-tech text-zinc-400 uppercase tracking-wider mb-3">
                Core Engineering Capabilities:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {highlights.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 rounded-none bg-[#12161f] border border-[#1f2634] hover:border-yellow-500/50 transition-all flex items-start gap-3"
                  >
                    <div className="p-1 rounded-none bg-[#181e28] text-yellow-500 shrink-0 mt-0.5 border border-[#252f40]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white font-heading uppercase tracking-wide">{item.title}</div>
                      <div className="text-[11px] text-zinc-400 leading-snug mt-0.5">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Industrial Trust Footnote */}
            <div className="p-4 rounded-none bg-[#12161f] border border-[#202735] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-none bg-[#181e29] border border-[#252f40] text-yellow-500">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white uppercase font-mono-tech tracking-wider">ISO 9001:2015 Quality Management System</div>
                  <div className="text-[11px] text-zinc-400">Audited manufacturing processes &amp; batch traceability</div>
                </div>
              </div>
              <a 
                href="#quality" 
                className="text-xs text-yellow-400 hover:text-yellow-300 font-mono-tech uppercase tracking-wider whitespace-nowrap flex items-center gap-1"
              >
                <span>View Metrology</span> &rarr;
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
