import { ComponentId, MaterialId } from '../types';
import { AUTOMOTIVE_PARTS, MATERIALS } from '../data/manufacturingData';
import PartViewer3D from './PartViewer3D';
import { 
  FileText,
  Sliders,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Layers
} from 'lucide-react';

interface Showcase3DSectionProps {
  selectedPartId: ComponentId;
  selectedMaterialId: MaterialId;
  onSelectPart: (id: ComponentId) => void;
  onSelectMaterial: (id: MaterialId) => void;
  onOpenRfq: () => void;
}

export default function Showcase3DSection({
  selectedPartId,
  selectedMaterialId,
  onSelectPart,
  onSelectMaterial,
  onOpenRfq
}: Showcase3DSectionProps) {
  const currentPart = AUTOMOTIVE_PARTS.find(p => p.id === selectedPartId) || AUTOMOTIVE_PARTS[0];
  const currentMat = MATERIALS.find(m => m.id === selectedMaterialId) || MATERIALS[0];

  return (
    <section id="showcase-3d" className="py-20 px-4 bg-[#080a0e] border-t border-[#181f2b] relative select-none">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Sliders className="w-3.5 h-3.5" />
              <span>Interactive Metrology &amp; CAD Inspector</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              ENGINEERED TO AUTOMOTIVE TOLERANCE.
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl font-normal leading-relaxed">
              Rotate, zoom, and inspect real 3D automotive CAD geometries. Switch between solid PBR finishes and CAD wireframes, evaluate GD&amp;T coordinate tolerances, and verify OEM material grades.
            </p>
          </div>

          <button
            onClick={onOpenRfq}
            className="flex items-center gap-2 px-5 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider transition-all shadow-md border border-yellow-400"
          >
            <FileText className="w-4 h-4 text-black" />
            <span>REQUEST QUOTE FOR THIS COMPONENT</span>
          </button>
        </div>

        {/* Showcase Grid: Left Controls & Part Details, Right 3D Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Technical Annotation Cards (4 cols) */}
          <div className="lg:col-span-4 space-y-4 font-mono-tech">
            
            {/* COMPONENT Card */}
            <div className="p-5 bg-[#0f131a] border border-[#1f2735]">
              <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-2 uppercase tracking-wider">
                <span className="text-yellow-500 font-bold">COMPONENT</span>
                <span className="text-white font-bold">{currentPart.partNumber}</span>
              </div>
              <h3 className="text-lg font-bold text-white font-heading uppercase tracking-tight">{currentPart.title}</h3>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed font-normal">{currentPart.description}</p>
              
              <div className="mt-3 flex items-center gap-2 p-2 bg-[#141924] border border-[#232c3d] text-[11px] text-zinc-300">
                <span className="text-yellow-400 font-semibold">APPLICATION:</span>
                <span className="text-white truncate">{currentPart.vehicleSystem || currentPart.clientSector}</span>
              </div>
            </div>

            {/* 4 Technical Metadata Fields: PROCESS, MATERIAL, APPLICATION, TOLERANCE */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* PROCESS */}
              <div className="p-3.5 bg-[#0f131a] border border-[#1f2735]">
                <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">PROCESS</div>
                <div className="text-xs font-bold text-zinc-200 mt-1 truncate">
                  {(currentPart.machiningProcess || currentPart.primaryMachining[0] || 'CNC Slant-Bed Turning').split('&')[0]}
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5 truncate">
                  Finish: {currentPart.surfaceFinish}
                </div>
              </div>

              {/* MATERIAL */}
              <div className="p-3.5 bg-[#0f131a] border border-[#1f2735]">
                <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">MATERIAL</div>
                <div className="text-xs font-bold text-white mt-1 truncate">
                  {currentMat.grade}
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5 truncate">
                  {(currentMat.hardness || '58 HRC').split('(')[0]}
                </div>
              </div>

              {/* DIAMETER / OD */}
              <div className="p-3.5 bg-[#0f131a] border border-[#1f2735]">
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">DIAMETER / OD</div>
                <div className="text-xs font-bold text-white mt-1">
                  {currentPart.dimensions.outerDiameter}
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5 truncate">
                  Bore: {currentPart.dimensions.innerDiameter || currentPart.dimensions.boreDiameter || 'Solid'}
                </div>
              </div>

              {/* TOLERANCE */}
              <div className="p-3.5 bg-[#0f131a] border border-[#1f2735]">
                <div className="text-[10px] text-yellow-400 uppercase tracking-wider font-bold">TOLERANCE</div>
                <div className="text-xs font-bold text-white mt-1">
                  {(currentPart.tolerances || '±0.005 mm').split('(')[0]}
                </div>
                <div className="text-[10px] text-emerald-400 mt-0.5">100% CMM Validated</div>
              </div>
            </div>

            {/* Quick Part Switcher */}
            <div className="p-4 bg-[#0f131a] border border-[#1f2735] space-y-2">
              <div className="text-xs text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                <span>Select Component to Load:</span>
                <span className="text-yellow-400 font-bold">{AUTOMOTIVE_PARTS.length} In Catalog</span>
              </div>
              <div className="max-h-52 overflow-y-auto space-y-1 pr-1 font-mono-tech text-xs">
                {AUTOMOTIVE_PARTS.map((part) => (
                  <button
                    key={part.id}
                    id={`part-select-${part.id}`}
                    onClick={() => {
                      onSelectPart(part.id);
                      onSelectMaterial(part.primaryMaterial);
                    }}
                    className={`w-full text-left p-2.5 transition-all flex items-center justify-between border ${
                      part.id === selectedPartId
                        ? 'bg-[#18202d] border-yellow-500 text-white font-bold shadow-sm'
                        : 'bg-[#0a0d13] border-[#1a212d] text-zinc-400 hover:text-white hover:bg-[#121620]'
                    }`}
                  >
                    <span className="truncate">{part.title}</span>
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${part.id === selectedPartId ? 'text-yellow-500' : 'text-zinc-600'}`} />
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: 3D Interactive Model Viewer with Controls (8 cols) */}
          <div className="lg:col-span-8">
            <PartViewer3D
              selectedPartId={selectedPartId}
              selectedMaterialId={selectedMaterialId}
              onSelectPart={onSelectPart}
              onSelectMaterial={onSelectMaterial}
            />
          </div>

        </div>

      </div>
    </section>
  );
}
