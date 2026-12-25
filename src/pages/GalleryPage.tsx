import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ZoomIn, ArrowUpRight } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import ImageLightbox from '../components/ui/ImageLightbox';
import {
  INDIAMART_PHOTOS,
  IM_BY_ID,
  IM_GALLERY_CATEGORIES,
  type ImGalleryCategory,
} from '../data/indiamartPhotos';
import { COMPANY_FACTS } from '../data/verifiedCompanyData';
import type { PageId } from '../lib/types';

const PAGE_SIZE = 9;

export default function GalleryPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [filter, setFilter] = useState<ImGalleryCategory>('All');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(
    () =>
      filter === 'All'
        ? INDIAMART_PHOTOS
        : INDIAMART_PHOTOS.filter((g) => g.category === filter),
    [filter]
  );

  const displayedItems = useMemo(() => items.slice(0, visibleCount), [items, visibleCount]);
  const hasMore = visibleCount < items.length;

  const countFor = (cat: ImGalleryCategory) =>
    cat === 'All'
      ? INDIAMART_PHOTOS.length
      : INDIAMART_PHOTOS.filter((p) => p.category === cat).length;

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Authentic Manufacturing Gallery"
        title="Machining & Product Photographs"
        subtitle="Original shop-floor, CNC/VMC machining, and automotive component photographs imported directly from Desai Engineering Works’ IndiaMART profile."
        image={IM_BY_ID['im-26'].src}
        currentLabel="Manufacturing Gallery"
        onNavigate={onNavigate}
        actions={
          <a
            href={COMPANY_FACTS.indiamartUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-slate-500 hover:border-blue-400 text-slate-100 text-xs sm:text-sm font-medium px-4 py-2.5 transition-colors"
          >
            Source: IndiaMART Profile <ArrowUpRight className="w-4 h-4" />
          </a>
        }
      />

      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Category Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div className="flex flex-wrap gap-2">
            {IM_GALLERY_CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setFilter(cat);
                    setVisibleCount(PAGE_SIZE);
                    setActiveIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#0b1221] border border-slate-800 text-slate-300 hover:border-blue-500/60 hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-tech text-[10px] ${
                      active ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {countFor(cat)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 shrink-0">
            Click any photograph for fullscreen view &amp; zoom
          </p>
        </div>

        {/* Aspect-Ratio Preserving Gallery Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedItems.map((item, idx) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.025, 0.25) }}
              onClick={() => setActiveIndex(idx)}
              className="group text-left overflow-hidden border border-slate-800/90 bg-[#0b1221] hover:border-blue-500/60 transition-colors cursor-pointer flex flex-col"
            >
              <div
                className={`relative overflow-hidden aspect-[4/3] w-full flex items-center justify-center ${
                  item.surface === 'light' ? 'bg-slate-100 p-3' : 'bg-[#070d19]'
                }`}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${
                    item.surface === 'light'
                      ? 'object-contain'
                      : 'object-contain'
                  }`}
                />
                <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/35 transition-colors flex items-center justify-center pointer-events-none">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 bg-[#060b16]/90 border border-blue-400/60 text-white text-[11px] font-medium px-3 py-1.5">
                    <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                    Preview &amp; Zoom
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between border-t border-slate-800/80">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                    {item.category}
                  </p>
                  <p className="font-display text-sm font-bold text-white mt-1 group-hover:text-blue-200 transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
                <p className="mt-3 text-[10px] font-tech text-slate-500">
                  {item.width}×{item.height}px
                </p>
              </div>
            </motion.button>
          ))}
        </div>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="border border-blue-500/70 bg-blue-600/15 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold px-7 py-3 transition-colors cursor-pointer"
            >
              Load More Photographs ({items.length - displayedItems.length} remaining)
            </button>
          </div>
        )}

        {/* Archive Note */}
        <div className="mt-12 border-t border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            Showing {displayedItems.length} of {items.length} curated authentic photographs. All 48 downloaded original machining and product IndiaMART files are stored locally in the project’s public assets folder.
          </p>
          <span className="font-tech text-slate-500 shrink-0">
            Zero AI replacement imagery
          </span>
        </div>
      </section>

      {activeIndex !== null && (
        <ImageLightbox
          photos={items}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChangeIndex={(next) => setActiveIndex(next)}
        />
      )}
    </div>
  );
}
