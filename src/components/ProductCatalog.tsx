import { useState } from 'react';
import { ComponentId, MaterialId, AutomotivePart } from '../types';
import { AUTOMOTIVE_PARTS, MATERIALS } from '../data/manufacturingData';
import { 
  Box, 
  RotateCw, 
  ArrowUpRight, 
  Search
} from 'lucide-react';

interface ProductCatalogProps {
  onSelectPartFor3D: (id: ComponentId) => void;
  onOpenRfqWithPart: (part: AutomotivePart) => void;
}

export default function ProductCatalog({
  onSelectPartFor3D,
  onOpenRfqWithPart
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Transmission', 'Drivetrain', 'Steering & Suspension', 'Sensors & Hydraulics'];

  const filteredParts = AUTOMOTIVE_PARTS.filter(part => {
    const matchesCategory = selectedCategory === 'All' || part.category === selectedCategory;
    const matchesQuery = part.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         part.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         part.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         part.clientSector.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <section id="products" className="py-20 px-4 bg-[#0b0e13] border-t border-[#1c222c]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Box className="w-3.5 h-3.5" />
              <span>Automotive Component Portfolio</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              Engineered Turned &amp; Milled Components
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
              High-volume serial production and custom automotive job work fabricated under strict ISO 9001:2015 standards with full PPAP Level 3 documentation.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                id="catalog-search-input"
                type="text"
                placeholder="Search part, number, vehicle system..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-9 pr-3 py-2 bg-[#12161f] border border-[#202735] rounded-none text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-yellow-500 font-mono-tech"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto p-1 bg-[#12161f] rounded-none border border-[#202735] text-xs font-mono-tech">
              {categories.map((cat) => (
                <button
                  key={cat}
                  id={`cat-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-none whitespace-nowrap transition-all uppercase tracking-wider text-[11px] font-medium ${
                    selectedCategory === cat
                      ? 'bg-yellow-500 text-black font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Parts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredParts.map((part) => {
            return (
              <div
                key={part.id}
                id={`part-card-${part.id}`}
                className="rounded-none bg-[#12161f] border border-[#1f2633] hover:border-[#2d374a] transition-all p-5 flex flex-col justify-between group hover:shadow-xl"
              >
                <div>
                  {/* Top Bar: Part ID & Category */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-none bg-[#181f2b] text-zinc-300 border border-[#263143] uppercase tracking-wider">
                      {part.partNumber}
                    </span>
                    <span className="text-[10px] font-mono-tech text-yellow-500 font-medium uppercase tracking-wider">
                      {part.category}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-bold text-white font-heading group-hover:text-yellow-400 transition-colors uppercase tracking-tight">
                    {part.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                    {part.description}
                  </p>

                  {/* Dimensions & Tolerance Card */}
                  <div className="my-4 p-3 rounded-none bg-[#0c0f15] border border-[#1d2432] space-y-1.5 font-mono-tech text-xs">
                    <div className="flex justify-between items-center text-zinc-400">
                      <span>Tolerance:</span>
                      <strong className="text-yellow-400">{part.tolerances}</strong>
                    </div>
                    <div className="flex justify-between items-center text-zinc-400">
                      <span>Surface Finish:</span>
                      <strong className="text-zinc-200">{part.surfaceFinish}</strong>
                    </div>
                    <div className="flex justify-between items-center text-zinc-400">
                      <span>Cycle Time:</span>
                      <span className="text-zinc-300">{part.cycleTimeAvg}</span>
                    </div>
                    <div className="flex justify-between items-center text-zinc-400">
                      <span>Outer Ø / Length:</span>
                      <span className="text-zinc-300">{part.dimensions.outerDiameter} × {part.dimensions.length}</span>
                    </div>
                  </div>

                  {/* Machining Capabilities List */}
                  <div className="space-y-1.5 mb-4">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono-tech">
                      Manufacturing Operations:
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {part.primaryMachining.map((proc, idx) => (
                        <span 
                          key={idx}
                          className="text-[10px] font-mono-tech px-2 py-0.5 rounded-none bg-[#181f2b] text-zinc-300 border border-[#263143]"
                        >
                          {proc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Client Sector */}
                  <div className="text-[10px] font-mono-tech text-zinc-400 mb-4 bg-[#0d1016] p-2 rounded-none border border-[#1c2331]">
                    <strong className="text-zinc-300 uppercase tracking-wider">Application: </strong>
                    {part.clientSector}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#1d2432] flex items-center gap-2">
                  <button
                    id={`inspect-3d-${part.id}`}
                    onClick={() => {
                      onSelectPartFor3D(part.id);
                      const el = document.getElementById('3d-inspection');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-none bg-[#181e28] hover:bg-[#202735] text-zinc-200 text-xs font-mono-tech uppercase tracking-wider font-semibold transition-all border border-[#263042]"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-yellow-500" />
                    <span>Inspect in 3D</span>
                  </button>

                  <button
                    id={`rfq-part-${part.id}`}
                    onClick={() => onOpenRfqWithPart(part)}
                    className="flex items-center justify-center gap-1 py-2 px-3.5 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-mono-tech uppercase tracking-wider font-bold transition-all shadow-sm border border-yellow-400"
                    title="Request Quote for this Component"
                  >
                    <span>RFQ</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredParts.length === 0 && (
          <div className="text-center py-12 text-zinc-500 font-mono-tech text-sm">
            No components match your search filter. Contact engineering for bespoke automotive job work.
          </div>
        )}

      </div>
    </section>
  );
}
