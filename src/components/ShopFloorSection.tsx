import { useState } from 'react';
import { 
  Factory, 
  Cpu, 
  Ruler, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  Gauge, 
  Activity,
  ArrowRight,
  Maximize2
} from 'lucide-react';
import plantHeroImage from '../assets/images/precision_manufacturing_plant_hero_1789644350602.jpg';
import cncCloseupImage from '../assets/images/cnc_precision_machining_closeup_1789644415878.jpg';
import finishedPartsImage from '../assets/images/automotive_machined_components_1789646125865.jpg';
import { MACHINE_FLEET, CAPABILITIES } from '../data/manufacturingData';

export type FactoryZoneId = 'raw-material' | 'cnc-machining' | 'vmc-machining' | 'inspection' | 'finished-components';

interface FactoryZone {
  id: FactoryZoneId;
  name: string;
  bay: string;
  tagline: string;
  description: string;
  capabilityName: string;
  capabilityDetails: string;
  machines: string[];
  metrics: { label: string; value: string }[];
  image: string;
  floorCoordinates: { x: number; y: number; width: number; height: number };
}

const FACTORY_ZONES: FactoryZone[] = [
  {
    id: 'raw-material',
    name: 'RAW MATERIAL',
    bay: 'BAY R — INBOUND METALLURGY & SAWING',
    tagline: 'Spectrometer-Verified Certified Alloy Billets',
    description: 'Incoming alloy bar stocks (20MnCr5, EN353, EN19, EN24, AISI 316L) are logged with Mill Test Certificates (MTC). Billets undergo optical emission spectrometer chemistry verification, ultrasonic flaw testing, and automated high-speed band sawing to precise cut lengths.',
    capabilityName: 'Raw Material Testing & Inbound Traceability',
    capabilityDetails: 'Positive Material Identification (PMI), heat-number barcode serialization, and continuous metallurgical grain-structure verification.',
    machines: [
      'Automated High-Speed Band Saw Cells (Ø10mm – Ø300mm)',
      'Optical Emission Spectrometer (OES) Chemistry Testing',
      'Ultrasonic Non-Destructive Flaw Detector'
    ],
    metrics: [
      { label: 'Heat Traceability', value: '100% MTC Verified' },
      { label: 'Cutting Tolerance', value: '± 0.20 mm' },
      { label: 'Bar Diameter Range', value: 'Ø 8 – 160 mm' },
      { label: 'Storage Capacity', value: '45+ Metric Tons' }
    ],
    image: plantHeroImage,
    floorCoordinates: { x: 5, y: 15, width: 16, height: 70 }
  },
  {
    id: 'cnc-machining',
    name: 'CNC MACHINING',
    bay: 'BAY A — HIGH-SPEED SLANT-BED TURNING CELLS',
    tagline: 'High-Volume Precision Turning & Boring',
    description: 'Cell of high-speed slant-bed CNC lathes and twin-spindle turning centers with high-pressure through-spindle coolant. Configured for rapid serial machining of automotive transmission gear blanks, pinion shafts, and synchronizer sleeves with sub-micron tool offsets.',
    capabilityName: 'Multi-Axis Slant-Bed CNC Turning',
    capabilityDetails: 'Roughing, semi-finishing, and hard turning up to 58 HRC with rigid 8-station hydraulic indexing turrets and pneumatic part unloaders.',
    machines: [
      'Ace Micromatic Jobber XL (320mm swing, 4000 RPM, 8T Turret)',
      'Ace Micromatic Super Jobber (Heavy Duty Hard Turning)',
      'Doosan Lynx 2100LSY (Sub-spindle, Live Tooling, Y-Axis)'
    ],
    metrics: [
      { label: 'Dimensional Tolerance', value: '± 0.005 mm' },
      { label: 'Max Spindle Speed', value: '4,500 RPM' },
      { label: 'Surface Finish', value: 'Ra 0.4 µm' },
      { label: 'OEE Cell Rating', value: '88.4%' }
    ],
    image: cncCloseupImage,
    floorCoordinates: { x: 23, y: 15, width: 22, height: 70 }
  },
  {
    id: 'vmc-machining',
    name: 'VMC MACHINING',
    bay: 'BAY B — 4-AXIS VERTICAL MACHINING CENTERS',
    tagline: 'Complex Contouring, Splines & Prismatic Features',
    description: 'Vertical machining centers equipped with 4th-axis CNC rotary indexers for multi-surface milling, precision helical pocketing, spline broaching, deep-hole drilling, and tapping in a single clamping setup to maintain true position geometry.',
    capabilityName: '4-Axis Precision Milling & Drilling',
    capabilityDetails: 'Simultaneous 4-axis toolpaths driven by CAD/CAM, rigid high-torque BT40 spindles, and linear roller guideways for vibration dampening.',
    machines: [
      'AMS MCV-450 VMC (800x450x500mm travel, BT40 spindle)',
      'Fanuc 0i-MD CNC Controlled 4th Axis Rotary Table',
      '24-Pocket Automatic Tool Changer (ATC, 1.8s chip-to-chip)'
    ],
    metrics: [
      { label: 'True Position', value: 'GD&T 0.008 mm' },
      { label: 'Spindle Power', value: '11 kW High-Torque' },
      { label: 'Rotary Accuracy', value: '± 5 arc-seconds' },
      { label: 'Tool Change Time', value: '1.8 sec' }
    ],
    image: cncCloseupImage,
    floorCoordinates: { x: 47, y: 15, width: 22, height: 70 }
  },
  {
    id: 'inspection',
    name: 'INSPECTION',
    bay: 'CLEAN ROOM — METROLOGY & QUALITY AUDIT',
    tagline: 'Climate-Controlled 20°C Metrology Laboratory',
    description: 'Isolated quality inspection room maintaining strict 20°C ± 1°C thermal equilibrium. Equipped with Mitutoyo 3D Coordinate Measuring Machine (CMM), surface roughness profilers, optical profile projectors, and electronic air-gauging for 100% GD&T compliance.',
    capabilityName: 'Zero-Defect Metrology & PPAP Level 3 Quality',
    capabilityDetails: 'Computerized CAD-to-part CMM deviation mapping, SPC run charts (Cpk > 1.67), roundness evaluation, and full automotive PPAP Level 3 documentation.',
    machines: [
      'Mitutoyo 3D CNC Coordinate Measuring Machine (CMM)',
      'Mitutoyo Surftest SJ-410 (Sub-micron Ra/Rz Profile Tester)',
      'Mitutoyo PH-A14 Optical Profile Projector (50x Magnification)',
      'Electronic Digital Air Gauges (Bore Concentricity)'
    ],
    metrics: [
      { label: 'Volumetric Accuracy', value: '1.7 + 3L/1000 µm' },
      { label: 'Thermal Stability', value: '20°C ± 1°C Controlled' },
      { label: 'Surface Measurement', value: 'Ra 0.05 µm resolution' },
      { label: 'Process Capability', value: 'Cpk > 1.67' }
    ],
    image: plantHeroImage,
    floorCoordinates: { x: 71, y: 15, width: 14, height: 70 }
  },
  {
    id: 'finished-components',
    name: 'FINISHED COMPONENTS',
    bay: 'BAY F — ULTRASONIC CLEANING & DISPATCH',
    tagline: 'Ultrasonic Degreasing, VCI Dipping & Serial Packaging',
    description: 'Automated 3-stage ultrasonic degreasing to remove all machining swarf and cutting oils. Components are treated with de-watering rust preventive VCI oil, packed into dedicated protective molded trays, barcode-serialized, and dispatched to automotive Tier-1 assembly lines.',
    capabilityName: 'Automotive Surface Preservation & Dispatch',
    capabilityDetails: 'Zero-particle cleanliness standards, anti-corrosion protection up to 12 months in transit, and ERP-integrated FIFO lot tracking.',
    machines: [
      'Multi-Chamber Ultrasonic Degreasing & Heated Drying Line',
      'VCI Protective De-Watering Rust Inhibition Dipping Tanks',
      'High-Speed Fiber Laser Part Marking (2D Data Matrix)',
      'Custom Anti-Scratch Molded Grid Tray Assembly'
    ],
    metrics: [
      { label: 'Cleanliness Rating', value: 'ISO 16232 Compliant' },
      { label: 'Rust Protection', value: '12 Months VCI Barrier' },
      { label: 'Serialization', value: '100% 2D DataMatrix' },
      { label: 'Dispatch Lead-Time', value: 'JIT Tier-1 Delivery' }
    ],
    image: finishedPartsImage,
    floorCoordinates: { x: 87, y: 15, width: 10, height: 70 }
  }
];

export default function ShopFloorSection() {
  const [activeZoneId, setActiveZoneId] = useState<FactoryZoneId>('cnc-machining');

  const currentZone = FACTORY_ZONES.find(z => z.id === activeZoneId) || FACTORY_ZONES[1];

  return (
    <section id="infrastructure" className="py-20 px-4 bg-[#0a0d13] border-t border-[#1a212c] relative select-none">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Factory className="w-3.5 h-3.5" />
              <span>Plant &amp; Infrastructure • Bhosari MIDC, Pune</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              STEP INSIDE DESAI ENGINEERING.
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl font-normal leading-relaxed">
              Explore our synchronized manufacturing bays. From certified raw alloy bar stocks to slant-bed CNC turning, 4-axis VMC machining, climate-controlled CMM metrology, and finished component dispatch.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono-tech text-xs">
            <span className="text-zinc-400 bg-[#121620] px-3.5 py-2 border border-[#1f2735] flex items-center gap-2">
              <span className="w-2 h-2 rounded-none bg-emerald-400 animate-pulse" />
              <span>FACILITY STATUS: <strong className="text-emerald-400">ACTIVE PRODUCTION</strong></span>
            </span>
          </div>
        </div>

        {/* 1. Interactive Factory Visual Floor Plan */}
        <div className="mb-6 bg-[#0f131a] border border-[#202735] p-4 lg:p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1b222e] text-xs font-mono-tech text-zinc-400">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-yellow-500" />
              <span className="text-white font-semibold uppercase tracking-wider">Interactive Plant Floorplan</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-400">Click any zone to inspect operations</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-[11px] text-zinc-500">
              <span>FLOW: RAW INBOUND &rarr; FINISHED DISPATCH</span>
            </div>
          </div>

          {/* Graphical Floor Plan Map */}
          <div className="relative w-full h-32 sm:h-36 bg-[#090b10] border border-[#181e28] overflow-hidden">
            {/* Grid background lines */}
            <svg className="absolute inset-0 w-full h-full opacity-15 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="factory-floor-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#64748b" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#factory-floor-grid)" />
            </svg>

            {/* Central Logistic Transport Lane */}
            <div className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 border-t border-dashed border-zinc-700/60 pointer-events-none" />

            {/* Render Factory Zones on Floorplan */}
            <div className="absolute inset-2 grid grid-cols-5 gap-2">
              {FACTORY_ZONES.map((zone) => {
                const isSelected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    id={`floor-zone-btn-${zone.id}`}
                    onClick={() => setActiveZoneId(zone.id)}
                    className={`group relative flex flex-col justify-between p-2.5 sm:p-3 text-left transition-all duration-300 ease-out transform cursor-pointer border ${
                      isSelected
                        ? 'bg-[#18202c] border-yellow-500 shadow-md shadow-yellow-950/30 z-10 scale-[1.02]'
                        : 'bg-[#10141d]/90 border-[#1f2737] hover:border-yellow-500/60 hover:bg-[#131823] hover:scale-[1.025] hover:z-20 hover:shadow-lg hover:shadow-black/40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className={`text-[10px] font-mono-tech tracking-wider uppercase font-semibold transition-colors duration-300 ${
                        isSelected ? 'text-yellow-400' : 'text-zinc-400 group-hover:text-yellow-400/90'
                      }`}>
                        {zone.bay.split('—')[0].trim()}
                      </span>
                      {isSelected ? (
                        <span className="w-2 h-2 bg-yellow-400" />
                      ) : (
                        <span className="w-1.5 h-1.5 bg-zinc-600 group-hover:bg-yellow-500/60 group-hover:scale-125 transition-all duration-300" />
                      )}
                    </div>

                    <div>
                      <div className={`text-xs sm:text-sm font-heading font-bold uppercase tracking-tight transition-colors duration-300 ${
                        isSelected ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                      }`}>
                        {zone.name}
                      </div>
                      <div className="text-[10px] font-mono-tech text-zinc-500 truncate hidden sm:block">
                        {zone.machines[0]?.split('(')[0] || 'Active Cells'}
                      </div>
                    </div>

                    {/* Active Zone Underline Highlight */}
                    {isSelected && (
                      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-yellow-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick zone tabs for mobile convenience */}
          <div className="flex items-center gap-1 overflow-x-auto pt-3 sm:hidden no-scrollbar font-mono-tech text-[11px]">
            {FACTORY_ZONES.map((zone) => (
              <button
                key={zone.id}
                onClick={() => setActiveZoneId(zone.id)}
                className={`px-3 py-1.5 whitespace-nowrap uppercase tracking-wider border transition-all duration-300 ease-out transform ${
                  zone.id === activeZoneId
                    ? 'bg-yellow-500 text-black font-bold border-yellow-400 scale-[1.02]'
                    : 'bg-[#12161f] text-zinc-400 border-[#222a38] hover:border-yellow-500/50 hover:text-white hover:scale-[1.03]'
                }`}
              >
                {zone.name}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Detailed Interactive Inspection Console for Selected Zone */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#0f131a] border border-[#202735] p-5 sm:p-7">
          
          {/* Left Column: Visual Factory Imagery & Real Equipment Snapshot (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#07090d] border border-[#1b222f]">
              <img
                src={currentZone.image}
                alt={currentZone.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center filter brightness-95 contrast-105 transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-80" />
              
              {/* Overlay Badge */}
              <div className="absolute top-3 left-3 bg-[#07090d]/90 px-3 py-1.5 border border-[#232c3d] backdrop-blur-sm">
                <span className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-yellow-400">
                  {currentZone.bay}
                </span>
              </div>

              {/* Status Indicator */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono-tech text-zinc-300 bg-[#07090d]/85 px-3 py-1.5 border border-[#1d2533] backdrop-blur-sm">
                <span className="text-zinc-400">STATUS:</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400" />
                  VERIFIED ISO 9001
                </span>
              </div>
            </div>

            {/* Performance Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tech">
              {currentZone.metrics.map((metric, mIdx) => (
                <div 
                  key={mIdx} 
                  className="bg-[#121620] border border-[#1b2330] hover:border-yellow-500/40 hover:bg-[#151a26] hover:scale-[1.02] transition-all duration-300 ease-out p-2.5"
                >
                  <div className="text-[10px] text-zinc-500 uppercase tracking-wider">
                    {metric.label}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white mt-0.5 tracking-tight">
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Name, Description, Related Capability & Machinery (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            
            {/* Zone Identity & Description */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500" />
                <span className="text-xs font-mono-tech uppercase tracking-wider text-yellow-500 font-bold">
                  {currentZone.bay}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading uppercase tracking-tight">
                {currentZone.name}
              </h3>

              <p className="text-sm font-mono-tech text-zinc-300 font-medium">
                {currentZone.tagline}
              </p>

              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-normal pt-1">
                {currentZone.description}
              </p>
            </div>

            {/* Related Capability Box */}
            <div className="bg-[#131722] border border-[#242c3d] hover:border-yellow-500/40 hover:scale-[1.005] transition-all duration-300 ease-out p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-zinc-400 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-yellow-500" />
                <span className="text-zinc-200 font-semibold">Related Core Capability:</span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading uppercase">
                {currentZone.capabilityName}
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                {currentZone.capabilityDetails}
              </p>
            </div>

            {/* Machinery Fleet in this Zone */}
            <div className="space-y-2">
              <div className="text-xs font-mono-tech text-zinc-400 uppercase tracking-wider">
                Dedicated Machinery &amp; Instrumentation:
              </div>
              <div className="space-y-1.5 font-mono-tech text-xs">
                {currentZone.machines.map((machine, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center gap-2.5 p-2 bg-[#121620] border border-[#1b2330] hover:border-yellow-500/40 hover:bg-[#151a26] hover:scale-[1.01] transition-all duration-300 ease-out text-zinc-200"
                  >
                    <span className="w-1.5 h-1.5 bg-yellow-500 flex-shrink-0" />
                    <span className="font-mono-tech text-xs">{machine}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Action */}
            <div className="pt-2 flex items-center justify-between border-t border-[#1d2534] text-xs font-mono-tech">
              <span className="text-zinc-500">Facility Location: Bhosari MIDC, Pune, India</span>
              <a 
                href="#contact" 
                className="text-yellow-500 hover:text-yellow-400 font-semibold flex items-center gap-1 uppercase tracking-wider transition-colors"
              >
                <span>Schedule Plant Audit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
