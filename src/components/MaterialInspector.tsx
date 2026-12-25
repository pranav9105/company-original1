import { useState } from 'react';
import { MaterialId } from '../types';
import { MATERIALS } from '../data/manufacturingData';
import { 
  Sparkles, 
  Layers, 
  ShieldAlert, 
  Flame, 
  Compass, 
  Activity, 
  Check, 
  ChevronRight,
  RotateCw
} from 'lucide-react';

interface MaterialInspectorProps {
  selectedMaterialId: MaterialId;
  onSelectMaterial: (id: MaterialId) => void;
  onViewIn3D: () => void;
}

export default function MaterialInspector({
  selectedMaterialId,
  onSelectMaterial,
  onViewIn3D
}: MaterialInspectorProps) {
  const [activeTab, setActiveTab] = useState<MaterialId>(selectedMaterialId);

  const activeMaterial = MATERIALS.find(m => m.id === activeTab) || MATERIALS[0];

  const handleApplyMaterial = (id: MaterialId) => {
    setActiveTab(id);
    onSelectMaterial(id);
  };

  return (
    <section id="materials-metallurgy" className="py-16 px-4 bg-[#0b0e13] border-t border-[#1c222c]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-[#171e29] border border-yellow-500/30 text-yellow-500 text-xs font-mono-tech font-semibold mb-3 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Automotive Metallurgy &amp; Material Science</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
            Certified Engineering Alloys &amp; Coatings
          </h2>
          <p className="text-sm text-zinc-400 mt-2">
            Every batch is procured exclusively with Mill Test Certificates (MTC 3.1) and subject to spectrometer chemical validation, ultrasonic flaw testing, and micro-hardness profiling.
          </p>
        </div>

        {/* Material Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8 font-mono-tech">
          {MATERIALS.map((mat) => {
            const isCurrent = mat.id === activeTab;
            return (
              <button
                key={mat.id}
                id={`mat-card-btn-${mat.id}`}
                onClick={() => handleApplyMaterial(mat.id)}
                className={`p-4 rounded-none border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-[#18202c] border-yellow-500 shadow-md'
                    : 'bg-[#12161f] border-[#1f2633] hover:border-[#2d374a]'
                }`}
              >
                {/* Visual Swatch Pill */}
                <div className="flex items-center justify-between mb-3">
                  <span 
                    className="w-4 h-4 rounded-none border border-[#37445a] shadow-inner"
                    style={{ backgroundColor: mat.colorHex }}
                  />
                  <span className="text-[10px] uppercase font-mono-tech text-zinc-400">
                    {mat.category}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-white text-xs font-heading uppercase tracking-tight">{mat.grade.split('/')[0]}</div>
                  <div className="text-[11px] text-zinc-400 font-mono-tech mt-0.5 truncate">{mat.name}</div>
                </div>

                {isCurrent && (
                  <div className="mt-3 flex items-center gap-1 text-[10px] font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider">
                    <Check className="w-3 h-3" />
                    <span>ACTIVE IN 3D</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Detailed Material Deep-Dive Card */}
        <div className="rounded-none bg-[#10141d] border border-[#1f2633] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
            
            {/* Left Info: Metallurgy & Description */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-none bg-[#171e29] border border-yellow-500/40 text-yellow-400 font-mono-tech text-xs font-semibold uppercase tracking-wider">
                  {activeMaterial.grade}
                </span>
                <span className="text-xs text-zinc-400 font-mono-tech uppercase tracking-wider">
                  Category: {activeMaterial.category}
                </span>
              </div>

              <h3 className="text-2xl font-bold text-white font-heading uppercase tracking-tight">
                {activeMaterial.name}
              </h3>

              <p className="text-zinc-300 text-sm leading-relaxed">
                {activeMaterial.description}
              </p>

              {/* Automotive Target Applications */}
              <div className="space-y-2">
                <div className="text-xs uppercase font-mono-tech text-zinc-400 tracking-wider">
                  Typical Automotive Target Applications:
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeMaterial.applications.map((app, i) => (
                    <span 
                      key={i}
                      className="px-3 py-1 rounded-none bg-[#0a0d13] border border-[#1f2633] text-xs font-mono-tech text-zinc-300"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button: Apply to 3D Inspection */}
              <div className="pt-3">
                <button
                  id="inspect-material-in-3d-btn"
                  onClick={() => {
                    onSelectMaterial(activeMaterial.id);
                    onViewIn3D();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xs font-mono-tech uppercase tracking-wider transition-all border border-yellow-400 shadow-sm"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>VIEW SHADER IN 3D VIEWER</span>
                </button>
              </div>
            </div>

            {/* Right Info: Metallurgy Spec Matrix */}
            <div className="lg:col-span-5 bg-[#0a0d13] border border-[#1f2633] rounded-none p-5 space-y-4">
              <div className="text-xs font-mono-tech uppercase tracking-wider text-yellow-500 font-semibold border-b border-[#1f2633] pb-2 flex items-center justify-between">
                <span>Mechanical &amp; Physical Properties</span>
                <Activity className="w-3.5 h-3.5 text-yellow-500" />
              </div>

              <div className="space-y-3 font-mono-tech text-xs">
                <div className="flex justify-between items-center py-1 border-b border-[#1f2633]">
                  <span className="text-zinc-400 uppercase tracking-wider text-[11px]">Hardness / Heat Treat:</span>
                  <span className="text-white font-bold text-right">{activeMaterial.hardness}</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-[#1f2633]">
                  <span className="text-zinc-400 uppercase tracking-wider text-[11px]">Ultimate Tensile:</span>
                  <span className="text-white font-bold">{activeMaterial.tensileStrength}</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-[#1f2633]">
                  <span className="text-zinc-400 uppercase tracking-wider text-[11px]">Density:</span>
                  <span className="text-white font-bold">{activeMaterial.density} g/cm³</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-[#1f2633]">
                  <span className="text-zinc-400 uppercase tracking-wider text-[11px]">PBR Roughness Factor:</span>
                  <span className="text-zinc-200 font-bold">{activeMaterial.roughness}</span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-zinc-400 uppercase tracking-wider text-[11px]">PBR Metalness Factor:</span>
                  <span className="text-yellow-400 font-bold">{activeMaterial.metalness}</span>
                </div>
              </div>

              <div className="p-3 rounded-none bg-[#10141d] border border-[#1f2633] text-[11px] text-zinc-400 leading-normal font-mono-tech">
                <strong className="text-zinc-200">Quality Guarantee:</strong> 100% material traceability with heat number embossing and spectrographic chemical composition test reports.
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
