import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronRight, Layers, ShieldCheck, SlidersHorizontal, Wrench, ZoomIn } from 'lucide-react';
import { COMPANY_FACTS, VERIFIED_SERVICES } from '../data/verifiedCompanyData';
import { IM_BY_ID } from '../data/indiamartPhotos';
import { MEDIA } from '../lib/media';
import type { ComponentModelKey, PageId } from '../lib/types';
import ComponentViewer3D from '../components/viewer3d/ComponentViewer3D';
import ProcessBlueprintGraphic, { type ProcessKey } from '../components/machining/ProcessBlueprintGraphic';
import ImageLightbox from '../components/ui/ImageLightbox';

const MACHINING_STRIP_PHOTOS = [
  IM_BY_ID['im-26'],
  IM_BY_ID['im-60'],
  IM_BY_ID['im-47'],
];

const PROCESS_TABS: Array<{
  key: ProcessKey;
  label: string;
  shortDesc: string;
  modelKey: ComponentModelKey;
  serviceId: string;
  materials: string;
  typicalComponents: string;
  image: string;
}> = [
  {
    key: 'turning',
    label: 'CNC Turning',
    shortDesc: 'Axisymmetric precision shafts, gear blanks, sleeves, and pistons.',
    modelKey: 'crank_shaft',
    serviceId: 'srv-cnc-turning',
    materials: 'Mild Steel · Stainless Steel · Cast Iron · Copper',
    typicalComponents: 'Drive Gear Blanks, Gear Crank Shafts, Hub Sleeves, Damper Pistons',
    image: MEDIA.turning,
  },
  {
    key: 'vmc',
    label: '4-Axis & Standard VMC',
    shortDesc: 'Multi-face milling, bolt circles, drilling, slotting, and flange work.',
    modelKey: 'flange',
    serviceId: 'srv-vmc',
    materials: 'Cast Iron · Copper · Mild Steel · Galvanized Iron (GI)',
    typicalComponents: 'Precision Machined Flanges, Shift Rails, Brackets & Cast Job Work',
    image: MEDIA.vmc,
  },
  {
    key: 'bar_feeder',
    label: 'Bar Feeder & Traub',
    shortDesc: 'Continuous bar-fed and automatic turning for repeatable compact parts.',
    modelKey: 'ss_bush',
    serviceId: 'srv-bar-traub',
    materials: 'Mild Steel · Stainless Steel · Copper',
    typicalComponents: 'Stainless Steel Bushes, Speedo Body Adapters, Spacers & Sleeves',
    image: MEDIA.bar_feeder,
  },
];

const VERIFIED_SPEC_PANELS = [
  {
    title: 'Verified Machining Scope',
    subtitle: 'Published from Desai Engineering Works company records',
    rows: [
      ['Turning Capability', 'CNC Turning Centers · CNC Bar Feeder · Traub Automats'],
      ['Milling Capability', '4-Axis Vertical Machining Centers · Standard VMC Job Work'],
      ['Verified Materials', 'Mild Steel (MS), Stainless Steel (SS), Cast Iron, Copper, GI'],
      ['Quality System', `${COMPANY_FACTS.certification} Certified`],
      ['Manufacturing Base', 'MIDC Bhosari, Pune, Maharashtra, India (Est. 1997)'],
    ],
  },
  {
    title: 'Drawing-Confirmed Parameters',
    subtitle: 'Kept unpublished until confirmed against your specific RFQ',
    rows: [
      ['Machine Models & Fleet Count', 'Confirmed directly during capacity discussion'],
      ['Dimensional Tolerances & Finish', 'Matched strictly to submitted CAD drawing'],
      ['Chuck / Bar Stock Diameter', 'Validated per component geometry & material grade'],
      ['Heat Treatment / Coating', 'Coordinated as specified on approved order sheet'],
      ['Batch Size & Lead Time', 'Quoted after engineering drawing feasibility review'],
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Drawing & CAD Review',
    detail: 'Inspect submitted STEP, IGES, DXF, DWG, or PDF drawings for material grade, datums, and critical operations.',
  },
  {
    num: '02',
    title: 'Process & Fixture Planning',
    detail: 'Assign CNC turning, bar feeder, Traub automatic turning, or 4-axis/standard VMC operations with suitable workholding.',
  },
  {
    num: '03',
    title: 'Machining & In-Process Checks',
    detail: 'Execute batch production with routine dimensional checks aligned to ISO 9001:2015 shop-floor procedures.',
  },
  {
    num: '04',
    title: 'Final Inspection & Dispatch',
    detail: 'Verify finished machined components against approved drawing requirements before secure packing and dispatch.',
  },
];

export default function MachiningPage({
  onNavigate,
  onRequestQuoteFor,
}: {
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor: (name: string) => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const [selectedModel, setSelectedModel] = useState<ComponentModelKey>('gear_blank');
  const [activeProcess, setActiveProcess] = useState<ProcessKey>('turning');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const parallaxRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%']);

  const currentTab = PROCESS_TABS.find((t) => t.key === activeProcess) || PROCESS_TABS[0];
  const currentService =
    VERIFIED_SERVICES.find((s) => s.id === currentTab.serviceId) || VERIFIED_SERVICES[0];

  const handleSelectProcess = (key: ProcessKey) => {
    setActiveProcess(key);
    const match = PROCESS_TABS.find((t) => t.key === key);
    if (match) setSelectedModel(match.modelKey);
  };

  return (
    <div className="bg-[#060b16] min-h-screen text-slate-100">
      {/* 1. CINEMATIC SPLIT-SCREEN HERO with Interactive 3D Component */}
      <section className="relative pt-12 pb-16 sm:pt-14 sm:pb-20 overflow-hidden border-b border-slate-800/90">
        {/* Layered industrial photograph with improved lighting visibility */}
        <div className="absolute inset-0">
          <img
            src={MEDIA.vmc}
            alt=""
            className="w-full h-full object-cover opacity-38"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060b16] via-[#060b16]/86 to-[#070e1c]/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060b16] via-transparent to-[#060b16]/75" />
        </div>
        <div className="absolute inset-0 bg-blueprint-grid opacity-45 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400 mb-7">
            <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors cursor-pointer">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-blue-400 font-medium">CNC &amp; VMC Machining</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left narrative column */}
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400 mb-4">
                Precision Job Work · MIDC Bhosari, Pune
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.05] tracking-tight">
                CNC Turning &amp; VMC Machining
              </h1>
              <p className="mt-5 text-base text-slate-200/90 leading-relaxed">
                Dedicated component machining across CNC turning centers, 4-axis and standard VMC setups, CNC bar feeders, and Traub automatic turning machines—built strictly to your approved engineering drawings.
              </p>

              {/* Quick discipline jump buttons */}
              <div className="mt-6 flex flex-wrap gap-2">
                {PROCESS_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => handleSelectProcess(tab.key)}
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                      activeProcess === tab.key
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-[#0b1221]/80 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onNavigate('rfq')}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-6 py-3.5 transition-colors cursor-pointer"
                >
                  Submit Drawing &amp; RFQ
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('infrastructure')}
                  className="inline-flex items-center gap-2 border border-slate-600 hover:border-blue-400 text-slate-100 text-sm font-semibold px-5 py-3.5 transition-colors cursor-pointer"
                >
                  Machine Catalogue
                </button>
              </div>

              {/* Clean verified hairline metadata */}
              <div className="mt-9 pt-6 border-t border-slate-700/70 grid grid-cols-3 gap-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Quality</p>
                  <p className="font-tech text-sm font-semibold text-white mt-1">ISO 9001:2015</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Established</p>
                  <p className="font-tech text-sm font-semibold text-white mt-1">1997</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Materials</p>
                  <p className="font-tech text-sm font-semibold text-white mt-1">5+ Verified</p>
                </div>
              </div>
            </motion.div>

            {/* Right interactive 3D machined component showcase */}
            <motion.div
              initial={reduced ? undefined : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <ComponentViewer3D
                selectedModel={selectedModel}
                onSelectModel={setSelectedModel}
                compact
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE ANIMATED CNC & VMC PROCESS BLUEPRINTS */}
      <section className="py-18 sm:py-22 bg-[#080f1d] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
                Animated Process Schematics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                How Each Machining Process Operates
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Select a machining discipline to inspect its animated schematic and engineering datum layout. Dimensions and tolerances are illustrative only and always follow customer drawings.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROCESS_TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => handleSelectProcess(t.key)}
                  className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    activeProcess === t.key
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#0b1221] border border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 bg-[#060b16] border border-slate-800 p-4 sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProcess}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <ProcessBlueprintGraphic process={activeProcess} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="border-t border-blue-500 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400">
                  Active Discipline
                </p>
                <h3 className="font-display text-2xl font-bold text-white mt-1.5">
                  {currentTab.label}
                </h3>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  {currentTab.shortDesc}
                </p>
              </div>
              <div className="divide-y divide-slate-800 border-y border-slate-800 text-sm">
                <div className="py-3.5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400">Materials Processed</p>
                  <p className="text-slate-100 mt-1">{currentTab.materials}</p>
                </div>
                <div className="py-3.5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400">Typical Components</p>
                  <p className="text-slate-100 mt-1">{currentTab.typicalComponents}</p>
                </div>
              </div>
              <button
                onClick={() => onRequestQuoteFor(currentService.title)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Request quote for {currentTab.label} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE MANUFACTURING CAPABILITY DETAIL (with real industrial photography) */}
      <section className="py-18 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentService.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={`overflow-hidden border border-slate-700/80 flex items-center justify-center ${
                  currentService.surface === 'light' ? 'bg-slate-100 p-4' : 'bg-[#0b1221]'
                }`}
              >
                <img
                  src={currentService.image}
                  alt={currentService.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-[320px] sm:h-[400px] object-contain"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-[0.18em] mb-3">
              <Wrench className="w-4 h-4" />
              <span>Manufacturing Capability</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-white tracking-tight">
              {currentService.title}
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">{currentService.description}</p>

            <ul className="mt-7 space-y-3 border-t border-slate-800 pt-6">
              {currentService.capabilities.map((cap) => (
                <li key={cap} className="text-sm text-slate-200 flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-blue-500 mt-2 shrink-0" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              {PROCESS_TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => handleSelectProcess(t.key)}
                  className={`text-xs font-medium pb-1.5 border-b-2 transition-colors cursor-pointer ${
                    activeProcess === t.key
                      ? 'border-blue-500 text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Authentic IndiaMART shop-floor photography strip */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {MACHINING_STRIP_PHOTOS.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={() => setLightboxIdx(idx)}
              className="group text-left overflow-hidden border border-slate-800 bg-[#0b1221] hover:border-blue-500/60 transition-colors cursor-pointer"
            >
              <div className="relative overflow-hidden h-52 bg-[#070d19] flex items-center justify-center">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/30 transition-colors flex items-center justify-center">
                  <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <div className="p-4 border-t border-slate-800/80">
                <h3 className="font-display text-sm font-bold text-white">{photo.title}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{photo.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. PARALLAX INDUSTRIAL BAND + HONEST TECHNICAL SPECIFICATION PANELS */}
      <section ref={parallaxRef} className="relative py-20 sm:py-24 overflow-hidden border-y border-slate-800">
        <motion.div style={{ y: bgY }} className="absolute -inset-y-12 inset-x-0 pointer-events-none">
          <img
            src={MEDIA.facility}
            alt=""
            className="w-full h-full object-cover opacity-26"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060b16] via-[#060b16]/82 to-[#060b16]" />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
              Technical Specification Panels
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Verified Scope vs. Drawing-Confirmed Details
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {VERIFIED_SPEC_PANELS.map((panel, idx) => (
              <div
                key={panel.title}
                className="bg-[#081020]/92 border border-slate-700/80 p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  {idx === 0 ? (
                    <ShieldCheck className="w-5 h-5 text-blue-400" />
                  ) : (
                    <SlidersHorizontal className="w-5 h-5 text-slate-300" />
                  )}
                  <h3 className="font-display text-xl font-bold text-white">{panel.title}</h3>
                </div>
                <p className="text-xs text-slate-400 mb-6">{panel.subtitle}</p>
                <dl className="divide-y divide-slate-800 border-t border-slate-800">
                  {panel.rows.map(([label, val]) => (
                    <div
                      key={label}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                    >
                      <dt className="sm:col-span-5 text-xs uppercase tracking-[0.12em] text-slate-400">
                        {label}
                      </dt>
                      <dd className="sm:col-span-7 text-sm text-slate-100 font-medium sm:text-right">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SCROLL-REVEALED MANUFACTURING WORKFLOW */}
      <section className="py-18 sm:py-22 bg-[#060b16]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
                <Layers className="w-4 h-4" />
                <span>Execution Workflow</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-white tracking-tight">
                From Approved Drawing to Dispatched Component
              </h2>
            </div>
            <button
              onClick={() => onNavigate('rfq')}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-6 py-3 transition-colors cursor-pointer shrink-0"
            >
              Start an RFQ Review <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {WORKFLOW_STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="border-t border-slate-700 pt-5"
              >
                <p className="font-tech text-xs text-blue-400 font-semibold">{step.num}</p>
                <h3 className="font-display text-lg font-bold text-white mt-2">{step.title}</h3>
                <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">{step.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {lightboxIdx !== null && (
        <ImageLightbox
          photos={MACHINING_STRIP_PHOTOS}
          activeIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={(next) => setLightboxIdx(next)}
        />
      )}
    </div>
  );
}
