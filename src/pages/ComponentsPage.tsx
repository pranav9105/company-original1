import React, { useMemo, useState, useRef } from 'react';
import { Search, Box, ArrowRight, X, ZoomIn } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import ComponentViewer3D from '../components/viewer3d/ComponentViewer3D';
import ImageLightbox from '../components/ui/ImageLightbox';
import { useCatalog } from '../contexts/DataContext';
import { getPhotoForProduct, IM_BY_ID, type ImPhoto } from '../data/indiamartPhotos';
import type { ComponentModelKey, PageId, ProductItem } from '../lib/types';

const CATEGORIES = [
  'All',
  'Powertrain & Gears',
  'Suspension & Damper',
  'Bushes & Flanges',
  'Turned Assemblies',
  'Job Work Services',
] as const;

export default function ComponentsPage({
  onNavigate,
  onRequestQuoteFor,
}: {
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor: (name: string) => void;
}) {
  const { products, loading } = useCatalog();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [selectedModel, setSelectedModel] = useState<ComponentModelKey>('gear_blank');
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<ImPhoto | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === 'All' || p.category === category;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.materialSummary.toLowerCase().includes(q) ||
        p.process.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, query, category]);

  const inspectIn3D = (key: ComponentModelKey) => {
    setDetailProduct(null);
    setSelectedModel(key);
    viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const detailPhoto = detailProduct
    ? getPhotoForProduct(detailProduct.id, detailProduct.name)
    : undefined;

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Automotive Components"
        title="Precision Turned Components & Interactive 3D Catalogue"
        subtitle="Explore our verified product portfolio from MIDC Bhosari, Pune featuring authentic IndiaMART product photographs. Click any component for its detailed view and fullscreen zoom."
        image={IM_BY_ID['im-26'].src}
        currentLabel="Automotive Components"
        onNavigate={onNavigate}
      />

      {/* Interactive 3D Viewer Band */}
      <section ref={viewerRef} className="py-12 bg-[#080e1b] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
                360° Interactive Studio
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                Component Geometry Viewer
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Drag to rotate · Scroll to zoom · Switch material finish below
            </p>
          </div>
          <ComponentViewer3D
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            compact
          />
        </div>
      </section>

      {/* Searchable Catalogue */}
      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search component, material, process..."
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
          <div className="py-20 text-center text-slate-400 text-sm">Loading product catalogue...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            No components match your search criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filtered.map((item) => {
              const photo = getPhotoForProduct(item.id, item.name);
              return (
                <article
                  key={item.id}
                  className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                >
                  <div className="md:col-span-3">
                    <button
                      onClick={() => setDetailProduct(item)}
                      className={`group relative w-full h-44 overflow-hidden border border-slate-800 hover:border-blue-500/60 transition-colors flex items-center justify-center cursor-pointer ${
                        photo?.surface === 'light' ? 'bg-slate-100 p-2' : 'bg-[#070d19]'
                      }`}
                    >
                      <img
                        src={photo?.src || IM_BY_ID['im-24'].src}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/30 transition-colors flex items-center justify-center">
                        <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                      {item.category}
                    </p>
                    <button
                      onClick={() => setDetailProduct(item)}
                      className="text-left font-display text-xl font-bold text-white hover:text-blue-300 transition-colors mt-1 cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.description}</p>
                    <p className="text-xs text-slate-400 mt-3">
                      <span className="text-slate-200 font-medium">Process:</span> {item.process} ·{' '}
                      <span className="text-slate-200 font-medium">Material:</span>{' '}
                      {item.materialSummary}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1.5">{item.technicalNote}</p>
                  </div>
                  <div className="md:col-span-3 flex flex-row flex-wrap md:flex-col md:items-end gap-2.5">
                    <button
                      onClick={() => onRequestQuoteFor(item.name)}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
                    >
                      Request Quote <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDetailProduct(item)}
                      className="inline-flex items-center gap-1.5 border border-slate-700 hover:border-blue-400 text-slate-200 text-xs font-medium px-4 py-2 transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                      Product Details
                    </button>
                    <button
                      onClick={() => inspectIn3D(item.modelKey)}
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-medium px-2 py-1 transition-colors cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5 text-blue-400" />
                      Inspect 3D
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Individual Product Detail Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-[105] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={detailProduct.name}
          onClick={() => setDetailProduct(null)}
        >
          <div
            className="w-full max-w-4xl bg-[#0b1221] border border-slate-700 overflow-hidden max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-800">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-400">
                  {detailProduct.category}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setDetailProduct(null)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close product detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-6 border-b md:border-b-0 md:border-r border-slate-800">
                <button
                  onClick={() => detailPhoto && setZoomPhoto(detailPhoto)}
                  className={`group relative w-full h-72 sm:h-96 flex items-center justify-center overflow-hidden cursor-pointer ${
                    detailPhoto?.surface === 'light' ? 'bg-slate-100 p-4' : 'bg-[#060b16]'
                  }`}
                >
                  <img
                    src={detailPhoto?.src || IM_BY_ID['im-24'].src}
                    alt={detailProduct.name}
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#060b16]/90 border border-blue-400/60 text-white text-[11px] font-medium px-2.5 py-1">
                    <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                    Zoom Fullscreen
                  </span>
                </button>
                {detailPhoto && (
                  <p className="px-4 py-2.5 text-[11px] text-slate-400 border-t border-slate-800 bg-[#080f1d]">
                    Photograph from Desai Engineering Works IndiaMART listing ({detailPhoto.width}×{detailPhoto.height}px)
                  </p>
                )}
              </div>

              <div className="md:col-span-6 p-6 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {detailProduct.description}
                  </p>
                  <dl className="mt-6 divide-y divide-slate-800 border-y border-slate-800 text-sm">
                    <div className="py-3">
                      <dt className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Machining Process
                      </dt>
                      <dd className="text-white font-medium mt-1">{detailProduct.process}</dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Material Coverage
                      </dt>
                      <dd className="text-white font-medium mt-1">
                        {detailProduct.materialSummary}
                      </dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Drawing Verification Note
                      </dt>
                      <dd className="text-slate-300 text-xs mt-1 leading-relaxed">
                        {detailProduct.technicalNote}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      const name = detailProduct.name;
                      setDetailProduct(null);
                      onRequestQuoteFor(name);
                    }}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold px-5 py-3 transition-colors cursor-pointer"
                  >
                    Request Quote <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => inspectIn3D(detailProduct.modelKey)}
                    className="inline-flex items-center gap-2 border border-slate-700 hover:border-blue-400 text-slate-200 text-xs sm:text-sm font-medium px-4 py-3 transition-colors cursor-pointer"
                  >
                    <Box className="w-4 h-4 text-blue-400" />
                    Inspect 3D Model
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
