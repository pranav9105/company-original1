import React, { useMemo, useState } from 'react';
import { Search, ZoomIn } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import ImageLightbox from '../components/ui/ImageLightbox';
import { useCatalog } from '../contexts/DataContext';
import { MACHINE_PHOTO_MAP, IM_BY_ID, type ImPhoto } from '../data/indiamartPhotos';
import type { PageId } from '../lib/types';

const CATEGORIES = ['All', 'CNC Turning', 'VMC Machining', 'Bar & Automats', 'Inspection'] as const;

export default function InfrastructurePage({
  onNavigate,
  onRequestQuoteFor,
}: {
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor: (name: string) => void;
}) {
  const { machines, loading } = useCatalog();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [zoomPhoto, setZoomPhoto] = useState<ImPhoto | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return machines.filter((m) => {
      const catOk = category === 'All' || m.category === category;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.axisType.toLowerCase().includes(q) ||
        m.materialsSupported.toLowerCase().includes(q) ||
        m.capabilitySummary.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [machines, query, category]);

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Machine Infrastructure"
        title="Production & Inspection Setup"
        subtitle="Browse our verified machine categories supporting CNC turning, 4-axis and standard VMC job work, bar-fed turning, and dimensional inspection. Specific fleet counts and machine model sheets are intentionally kept unpublished until verified internally."
        image={IM_BY_ID['im-35'].src}
        currentLabel="Machine Infrastructure"
        onNavigate={onNavigate}
      />

      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Search & Filter bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search machine type, material, process..."
              className="w-full bg-[#0b1221] border border-slate-700 focus:border-blue-500 outline-none pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0b1221] border border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">Loading machine categories...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            No machine categories match your search.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/90">
            {filtered.map((machine) => {
              const photo = MACHINE_PHOTO_MAP[machine.id] || IM_BY_ID['im-35'];
              return (
              <article
                key={machine.id}
                className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-4">
                  <button
                    onClick={() => setZoomPhoto(photo)}
                    className={`group relative w-full h-56 overflow-hidden border border-slate-800 hover:border-blue-500/60 transition-colors flex items-center justify-center cursor-pointer ${
                      photo.surface === 'light' ? 'bg-slate-100 p-3' : 'bg-[#070d19]'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={machine.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/30 transition-colors flex items-center justify-center">
                      <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                </div>
                <div className="lg:col-span-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">
                    {machine.category} · {machine.axisType}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-white mt-1.5">
                    {machine.name}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                    {machine.capabilitySummary}
                  </p>
                  <p className="text-xs text-slate-400 mt-4">
                    <span className="text-slate-200 font-semibold">Materials:</span>{' '}
                    {machine.materialsSupported}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 italic">
                    {machine.specificationNote}
                  </p>
                  <button
                    onClick={() => onRequestQuoteFor(machine.name)}
                    className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Enquire About Capacity →
                  </button>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </section>

      {zoomPhoto && (
        <ImageLightbox
          photos={[zoomPhoto]}
          activeIndex={0}
          onClose={() => setZoomPhoto(null)}
        />
      )}
    </div>
  );
}
