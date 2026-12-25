import { useState } from 'react';
import { MACHINE_FLEET } from '../data/manufacturingData';
import cncMachiningImage from '../assets/images/cnc_precision_machining_closeup_1789644415878.jpg';
import { 
  Factory, 
  Cpu, 
  Ruler, 
  CheckCircle, 
  ArrowRight, 
  Gauge, 
  Zap, 
  Compass, 
  ShieldCheck,
  MapPin,
  Flame
} from 'lucide-react';

export default function PlantInfrastructure() {
  const [activeTab, setActiveTab] = useState<'all' | 'cnc' | 'vmc' | 'qa'>('all');

  const filteredFleet = MACHINE_FLEET.filter(m => {
    if (activeTab === 'cnc') return m.type === 'CNC Lathe';
    if (activeTab === 'vmc') return m.type === 'Vertical Machining Center (VMC)';
    if (activeTab === 'qa') return m.type === 'Inspection & Metrology';
    return true;
  });

  return (
    <section id="machinery-plant" className="py-16 px-4 bg-neutral-950 border-t border-neutral-800/80">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-amber-400 font-semibold uppercase tracking-wider mb-2">
              <Factory className="w-4 h-4" />
              <span>Plant &amp; Machinery Infrastructure</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading">
              Precision CNC &amp; Metrology Fleet
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
              Equipped with high-rigidity CNC turning centers, 4-axis VMCs, and temperature-stabilized metrology inspection stations at our Bhosari MIDC plant in Pune.
            </p>
          </div>

          {/* Machine Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-900 rounded-xl border border-neutral-800 text-xs">
            <button
              id="filter-mach-all"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                activeTab === 'all' ? 'bg-amber-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              All Machinery
            </button>
            <button
              id="filter-mach-cnc"
              onClick={() => setActiveTab('cnc')}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                activeTab === 'cnc' ? 'bg-amber-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              CNC Lathes
            </button>
            <button
              id="filter-mach-vmc"
              onClick={() => setActiveTab('vmc')}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                activeTab === 'vmc' ? 'bg-amber-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              4-Axis VMC
            </button>
            <button
              id="filter-mach-qa"
              onClick={() => setActiveTab('qa')}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                activeTab === 'qa' ? 'bg-amber-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Metrology &amp; CMM
            </button>
          </div>
        </div>

        {/* Machinery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFleet.map((machine) => (
            <div
              key={machine.id}
              className="rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all p-5 flex flex-col justify-between group"
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono-tech px-2.5 py-0.5 rounded-full bg-neutral-800 text-amber-400 border border-neutral-700 font-semibold">
                    {machine.type}
                  </span>
                  <span className="text-xs font-mono-tech text-neutral-400">
                    Active Units: <strong className="text-white">{machine.count}</strong>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white font-heading group-hover:text-amber-400 transition-colors">
                  {machine.name}
                </h3>
                <div className="text-xs text-neutral-400 font-mono-tech mt-1">
                  Model: {machine.model}
                </div>

                {/* Specs Box */}
                <div className="my-4 p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-2 font-mono-tech text-xs">
                  <div className="flex justify-between items-center text-neutral-400">
                    <span>Control System:</span>
                    <span className="text-neutral-200">{machine.controlSystem}</span>
                  </div>
                  <div className="flex justify-between items-center text-neutral-400">
                    <span>Working Envelope:</span>
                    <span className="text-neutral-200">{machine.capacity}</span>
                  </div>
                  <div className="flex justify-between items-center text-neutral-400">
                    <span>Spindle Spec:</span>
                    <span className="text-amber-400">{machine.spindleRpm}</span>
                  </div>
                  <div className="flex justify-between items-center text-neutral-400">
                    <span>Repeatability:</span>
                    <span className="text-sky-300 font-bold">{machine.accuracy}</span>
                  </div>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  {machine.keyCapability}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center justify-between text-xs font-mono-tech text-neutral-400">
                <span>Location: Bhosari Plant 1</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  OPERATIONAL
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Shop Floor Production Showcase Banner */}
        <div className="mt-12 rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 h-64 sm:h-80 relative overflow-hidden">
              <img
                src={cncMachiningImage}
                alt="Precision CNC Machining with Coolant Jet Cutting"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700 filter brightness-90 contrast-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-neutral-900" />
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-md bg-neutral-950/80 backdrop-blur-md border border-neutral-700/80 text-[11px] font-mono-tech text-amber-400">
                LIVE PRODUCTION • ACE MICROMATIC SUPER JOBBER CNC
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono-tech font-semibold">
                <Flame className="w-3.5 h-3.5" />
                <span>Heavy-Duty High-Speed Turning</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white font-heading">
                Sub-Micron Surface Finish &amp; Consistent Cycle Times
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Utilizing high-pressure through-spindle synthetic coolant, carbide insert geometry optimization, and in-process touch probe tool setting to maintain Ra 0.4 µm surface textures without secondary grinding.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 font-mono-tech text-xs">
                <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                  <div className="text-amber-400 font-bold">Ra &lt; 0.4 µm</div>
                  <div className="text-neutral-400 text-[10px]">Surface Finish</div>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                  <div className="text-sky-400 font-bold">100% In-Line</div>
                  <div className="text-neutral-400 text-[10px]">Probe Validation</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Manufacturing Highlights & Bhosari Hub Advantages */}
        <div className="mt-12 rounded-2xl bg-neutral-900/40 border border-neutral-800 p-6 lg:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                <Gauge className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white font-heading">High-Volume Serial Production</h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Continuous multi-shift machining capacity delivering 350,000+ precision turned components per month with zero disruption to OEM assembly schedules.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 shrink-0">
                <Ruler className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white font-heading">Controlled Temperature Inspection</h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  20°C ± 1°C metrology laboratory featuring CNC CMM, digital profile projectors, and electronic air-plug gauges with automated SPC Cp/Cpk reporting.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white font-heading">Bhosari-Chakan Auto Cluster</h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Located in Bhosari MIDC, Pune — positioned in Maharashtra's premier automotive manufacturing corridor with seamless freight access to JNPT port.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
