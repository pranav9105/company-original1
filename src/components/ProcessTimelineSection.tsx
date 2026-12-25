import { useState, useEffect, useRef } from 'react';
import { 
  GitCommit, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowDown, 
  ChevronRight, 
  Layers, 
  Cpu, 
  Ruler, 
  Sparkles,
  Gauge,
  Factory
} from 'lucide-react';
import plantHeroImage from '../assets/images/precision_manufacturing_plant_hero_1789644350602.jpg';
import cncCloseupImage from '../assets/images/cnc_precision_machining_closeup_1789644415878.jpg';
import finishedPartsImage from '../assets/images/automotive_machined_components_1789646125865.jpg';

interface ProductionStage {
  step: string;
  id: string;
  name: string;
  subhead: string;
  station: string;
  tolerance: string;
  description: string;
  parameters: { key: string; val: string }[];
  visualState: string;
  image: string;
}

const PRODUCTION_STAGES: ProductionStage[] = [
  {
    step: '01',
    id: 'raw-material',
    name: 'RAW MATERIAL',
    subhead: 'Certified 20MnCr5 & EN353 Alloy Steel Billets',
    station: 'Station 1: Metallurgical Receiving & High-Speed Sawing',
    tolerance: 'MTC Chemistry & ±0.20 mm Cut Length',
    description: 'Incoming prime alloy bar stocks (20MnCr5, EN353, EN19, EN24) are received with certified Mill Test Certificates (MTC). Bars undergo optical emission spectrometry chemistry validation, ultrasonic non-destructive testing for internal voids, and automated high-speed band sawing into precision blanks.',
    parameters: [
      { key: 'Material Grade', val: '20MnCr5 / EN353 Alloy' },
      { key: 'Tensile Strength', val: '1000 – 1200 MPa' },
      { key: 'Chemistry Test', val: '100% Spectro PMI' },
      { key: 'Traceability', val: 'Heat Code Barcoded' }
    ],
    visualState: 'Raw solid cylindrical alloy billet with ground mill ends and stamped batch number.',
    image: plantHeroImage
  },
  {
    step: '02',
    id: 'cnc-machining',
    name: 'CNC MACHINING',
    subhead: 'Twin-Spindle Slant-Bed Lathe Serial Turning',
    station: 'Station 2: Ace Micromatic Jobber XL & Doosan Turning Cells',
    tolerance: '± 0.005 mm Concentricity & Runout',
    description: 'Blanks are loaded into slant-bed CNC turning centers. High-pressure through-spindle coolant flushes swarf during aggressive rough turning, precision step turning, internal bore boring, and critical datum face generation at up to 4,500 RPM.',
    parameters: [
      { key: 'Spindle Speed', val: '4,500 RPM Max' },
      { key: 'Surface Roughness', val: 'Ra 0.4 µm' },
      { key: 'Tooling', val: 'Sandvik Coromant Carbide' },
      { key: 'Cycle Repeatability', val: 'Cpk > 1.67' }
    ],
    visualState: 'Stepped turned blank with chamfered lead-in journals and precision bored central axis.',
    image: cncCloseupImage
  },
  {
    step: '03',
    id: 'precision-processing',
    name: 'PRECISION PROCESSING',
    subhead: '4-Axis VMC Milling, Splines & Induction Hardening',
    station: 'Station 3: AMS 4-Axis VMC, Gear Hobbing & Heat Treatment',
    tolerance: 'GD&T True Position 0.008 mm & 58–62 HRC',
    description: 'Turned blanks advance to 4-axis vertical machining centers for helical milling, drive spline generation, weight-reduction pockets, and precision keyways. Workpieces then undergo controlled case carburizing and quenching to 58–62 HRC followed by CNC cylindrical grinding.',
    parameters: [
      { key: 'Case Depth', val: '0.8 – 1.2 mm' },
      { key: 'Core Hardness', val: '32 – 40 HRC' },
      { key: 'Surface Hardness', val: '58 – 62 HRC' },
      { key: 'Journal Grinding', val: '± 0.003 mm' }
    ],
    visualState: 'Heat-treated component with induction-hardened involute splines and ground bearing journals.',
    image: cncCloseupImage
  },
  {
    step: '04',
    id: 'inspection',
    name: 'INSPECTION',
    subhead: 'In-Process Multi-Station Dimensional Profiling',
    station: 'Station 4: Shop-Floor Air Gauging & Mitutoyo SJ-410 Profiling',
    tolerance: 'Ra 0.08 µm & Sub-Micron Diameters',
    description: 'Continuous shop-floor quality inspection. Critical bearing seat diameters are verified with calibrated multi-channel electronic air gauges. Surface roughness profile is evaluated using the Mitutoyo Surftest SJ-410 stylus to guarantee oil-seal integrity.',
    parameters: [
      { key: 'Bore Gauging', val: 'Electronic Air Plug' },
      { key: 'Roughness Tester', val: 'Mitutoyo SJ-410' },
      { key: 'Gauge Repeatability', val: 'GR&R < 10%' },
      { key: 'Audit Frequency', val: '100% Critical Diameters' }
    ],
    visualState: 'Component clamped in air-gauge fixture verifying bore roundness and micro-surface profile.',
    image: plantHeroImage
  },
  {
    step: '05',
    id: 'quality-control',
    name: 'QUALITY CONTROL',
    subhead: 'Climate-Controlled Mitutoyo 3D CNC CMM Audit',
    station: 'Station 5: Metrology Cleanroom (20°C ± 1°C)',
    tolerance: 'Volumetric Accuracy 1.7 + 3L/1000 µm',
    description: 'Final dimensional audit in a dedicated metrology cleanroom. The Mitutoyo 3D CNC Coordinate Measuring Machine (CMM) performs automated CAD-to-part point cloud verification across all GD&T parameters: runout, perpendicularity, parallelism, and true position.',
    parameters: [
      { key: 'Metrology Lab Temp', val: '20°C ± 1°C Controlled' },
      { key: 'CAD Comparison', val: 'Step-to-Point Deviation' },
      { key: 'GD&T Compliance', val: '100% Dimensional Pass' },
      { key: 'Quality Document', val: 'PPAP Level 3 & PSW' }
    ],
    visualState: 'CMM ruby probe scanning pitch circle runout and bevel face orientation.',
    image: plantHeroImage
  },
  {
    step: '06',
    id: 'finished-component',
    name: 'FINISHED COMPONENT',
    subhead: 'Ultrasonic Degreasing, VCI Dipping & OEM Dispatch',
    station: 'Station 6: Packaging, Laser Marking & Tier-1 Dispatch',
    tolerance: 'ISO 16232 Cleanliness & 12-Month VCI Anti-Corrosion',
    description: 'Machined parts undergo multi-stage heated ultrasonic degreasing wash and de-watering rust preventive VCI dip. Each part is serialized with high-speed 2D DataMatrix laser marking and packed in custom protective trays for just-in-time delivery to automotive Tier-1 plants.',
    parameters: [
      { key: 'Wash Cleanliness', val: 'ISO 16232 / VDA 19' },
      { key: 'Corrosion Shield', val: 'VCI Film 12-Month' },
      { key: 'Part Serialization', val: '2D DataMatrix Laser' },
      { key: 'Assembly Destination', val: 'Automotive Powertrain' }
    ],
    visualState: 'Gleaming machined automotive drive gear packed in serialized protective packaging.',
    image: finishedPartsImage
  }
];

export default function ProcessTimelineSection() {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Allow clicking on any step or scrubbing
  const handleSelectStep = (index: number) => {
    setActiveStepIndex(index);
  };

  const currentStage = PRODUCTION_STAGES[activeStepIndex];

  return (
    <section 
      ref={sectionRef}
      id="process" 
      className="py-20 px-4 bg-[#080a0e] border-t border-[#181f2b] relative select-none"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <GitCommit className="w-3.5 h-3.5" />
              <span>Manufacturing Production Line Flow</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              FROM RAW MATERIAL TO COMPONENT.
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl font-normal leading-relaxed">
              Step through our synchronized manufacturing progression. As the workpiece advances down the line, raw alloy billets undergo slant-bed turning, 4-axis milling, in-process gauging, and 3D CMM validation before final Tier-1 dispatch.
            </p>
          </div>

          {/* Overall Progress Indicator */}
          <div className="flex items-center gap-3 font-mono-tech text-xs bg-[#0f131a] px-4 py-2 border border-[#1f2735]">
            <span className="text-zinc-500 uppercase tracking-wider">PRODUCTION PROGRESS:</span>
            <span className="text-yellow-400 font-bold">{activeStepIndex + 1} / {PRODUCTION_STAGES.length}</span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-300 font-semibold uppercase">{currentStage.name}</span>
          </div>
        </div>

        {/* 1. Production Line Rail & Stations (Scroll/Step Visualizer) */}
        <div className="mb-8 bg-[#0d1017] border border-[#1c2330] p-4 lg:p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#18202c] text-xs font-mono-tech text-zinc-400">
            <span className="text-white font-semibold uppercase tracking-wider flex items-center gap-2">
              <Factory className="w-3.5 h-3.5 text-yellow-500" />
              <span>Automotive Manufacturing Line Workstations</span>
            </span>
            <span className="hidden sm:inline text-zinc-500 text-[11px]">CLICK WORKSTATION TO ADVANCE THE LINE</span>
          </div>

          {/* Continuous Conveyor Transfer Rail */}
          <div className="relative">
            {/* Background Rail Line */}
            <div className="absolute top-1/2 left-0 right-0 h-[3px] -translate-y-1/2 bg-[#1b2331] z-0 hidden lg:block" />
            
            {/* Active Progress Beam */}
            <div 
              className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 bg-yellow-500 transition-all duration-500 z-0 hidden lg:block"
              style={{ width: `${(activeStepIndex / (PRODUCTION_STAGES.length - 1)) * 100}%` }}
            />

            {/* Stage Station Nodes Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative z-10 font-mono-tech">
              {PRODUCTION_STAGES.map((stage, idx) => {
                const isActive = idx === activeStepIndex;
                const isPassed = idx < activeStepIndex;

                return (
                  <button
                    key={stage.id}
                    id={`production-station-${stage.id}`}
                    onClick={() => handleSelectStep(idx)}
                    className={`p-3 text-left transition-all border relative flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#18202d] border-yellow-500 shadow-lg shadow-yellow-950/20'
                        : isPassed
                          ? 'bg-[#10141d] border-[#293547] text-zinc-300 hover:border-zinc-500'
                          : 'bg-[#0b0e14] border-[#1a202c] text-zinc-500 hover:border-[#222a38]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] uppercase font-bold tracking-widest ${
                        isActive ? 'text-yellow-400' : isPassed ? 'text-zinc-300' : 'text-zinc-600'
                      }`}>
                        STEP {stage.step}
                      </span>
                      <div className={`w-2.5 h-2.5 rounded-none border ${
                        isActive
                          ? 'bg-yellow-400 border-yellow-300 animate-pulse'
                          : isPassed
                            ? 'bg-emerald-500 border-emerald-400'
                            : 'bg-transparent border-zinc-700'
                      }`} />
                    </div>

                    <div>
                      <div className={`text-xs font-heading font-bold uppercase tracking-tight ${
                        isActive ? 'text-white' : isPassed ? 'text-zinc-200' : 'text-zinc-400'
                      }`}>
                        {stage.name}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate mt-1">
                        {stage.station.split(':')[0]}
                      </div>
                    </div>

                    {/* Active Underline Accent */}
                    {isActive && (
                      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-yellow-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Focused Production Stage Inspection Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#0d1017] border border-[#1c2330] p-6 lg:p-8">
          
          {/* Left Column: Visual Production Imagery & Physical State (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#07090d] border border-[#1a212e]">
              <img
                src={currentStage.image}
                alt={currentStage.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center filter brightness-90 contrast-110 transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-transparent to-transparent opacity-80" />
              
              {/* Step Badge */}
              <div className="absolute top-3 left-3 bg-[#07090d]/90 px-3 py-1.5 border border-[#232c3d] backdrop-blur-sm">
                <span className="text-[11px] font-mono-tech font-bold uppercase tracking-wider text-yellow-400">
                  STAGE {currentStage.step} • {currentStage.name}
                </span>
              </div>

              {/* Station Label */}
              <div className="absolute bottom-3 left-3 right-3 text-[11px] font-mono-tech text-zinc-300 bg-[#07090d]/85 px-3 py-2 border border-[#1d2533] backdrop-blur-sm truncate">
                {currentStage.station}
              </div>
            </div>

            {/* Physical Workpiece Visual State */}
            <div className="bg-[#121621] border border-[#1e2736] p-3 font-mono-tech">
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-yellow-500" />
                <span>Workpiece State at this Station:</span>
              </div>
              <p className="text-xs text-zinc-300 mt-1 font-normal leading-relaxed">
                {currentStage.visualState}
              </p>
            </div>
          </div>

          {/* Right Column: Stage Description, Key Parameters & Quality Gate (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono-tech text-yellow-500">
                  {currentStage.step}
                </span>
                <span className="h-5 w-px bg-[#263143]" />
                <span className="text-xs font-mono-tech text-zinc-400 uppercase tracking-wider">
                  {currentStage.station}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading uppercase tracking-tight">
                {currentStage.name}
              </h3>

              <p className="text-sm font-mono-tech text-yellow-400 font-semibold">
                {currentStage.subhead}
              </p>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-normal pt-1">
                {currentStage.description}
              </p>
            </div>

            {/* Technical Parameters Matrix */}
            <div className="bg-[#121621] border border-[#1e2736] p-4 space-y-3 font-mono-tech">
              <div className="flex items-center justify-between text-xs text-zinc-400 uppercase tracking-wider pb-2 border-b border-[#1c2432]">
                <span className="flex items-center gap-2">
                  <Ruler className="w-3.5 h-3.5 text-yellow-500" />
                  <span className="text-zinc-200 font-semibold">Station Engineering Specifications</span>
                </span>
                <span className="text-yellow-400 font-semibold">{currentStage.tolerance}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {currentStage.parameters.map((param, pIdx) => (
                  <div key={pIdx} className="bg-[#0a0d13] p-2.5 border border-[#19212c]">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">
                      {param.key}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5 truncate">
                      {param.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="pt-2 flex items-center justify-between border-t border-[#1a212d] font-mono-tech text-xs">
              <button
                onClick={() => setActiveStepIndex((prev) => (prev > 0 ? prev - 1 : PRODUCTION_STAGES.length - 1))}
                className="px-4 py-2 bg-[#121620] hover:bg-[#18202c] text-zinc-300 border border-[#222a38] uppercase tracking-wider transition-colors"
              >
                &larr; Previous Station
              </button>

              <div className="hidden sm:flex items-center gap-1 text-zinc-500">
                {PRODUCTION_STAGES.map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`w-2 h-2 ${dotIdx === activeStepIndex ? 'bg-yellow-500' : 'bg-zinc-700'}`}
                  />
                ))}
              </div>

              <button
                onClick={() => setActiveStepIndex((prev) => (prev < PRODUCTION_STAGES.length - 1 ? prev + 1 : 0))}
                className="px-5 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold uppercase tracking-wider transition-colors border border-yellow-400 flex items-center gap-1.5"
              >
                <span>Next Station</span>
                <ChevronRight className="w-4 h-4 text-black" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
