import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import ImageLightbox from '../components/ui/ImageLightbox';
import { VERIFIED_MATERIALS } from '../data/verifiedCompanyData';
import { MATERIAL_PHOTO_MAP, IM_BY_ID, type ImPhoto } from '../data/indiamartPhotos';
import type { PageId } from '../lib/types';

export default function MaterialsPage({
  onNavigate,
  onRequestQuoteFor,
}: {
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor: (name: string) => void;
}) {
  const [zoomPhoto, setZoomPhoto] = useState<ImPhoto | null>(null);

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Material Library"
        title="Materials Processed Across CNC & VMC Operations"
        subtitle="Listed materials reflect verified offerings from our IndiaMART company profile, paired with authentic component photographs. Exact alloy grades and test certificates are confirmed against your engineering drawing."
        image={IM_BY_ID['im-44'].src}
        currentLabel="Material Library"
        onNavigate={onNavigate}
      />

      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="overflow-x-auto border-y border-slate-800">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-[0.16em] text-slate-400">
                <th className="py-4 pr-5 font-semibold">Sample</th>
                <th className="py-4 pr-6 font-semibold">Material</th>
                <th className="py-4 pr-6 font-semibold">Typical Components</th>
                <th className="py-4 pr-6 font-semibold">Machining Processes</th>
                <th className="py-4 pr-6 font-semibold">Specification Note</th>
                <th className="py-4 text-right font-semibold">Enquiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {VERIFIED_MATERIALS.map((mat) => {
                const photo = MATERIAL_PHOTO_MAP[mat.id] || IM_BY_ID['im-44'];
                return (
                  <tr key={mat.id} className="hover:bg-[#0b1221]/80 transition-colors">
                    <td className="py-5 pr-5 align-top w-28">
                      <button
                        onClick={() => setZoomPhoto(photo)}
                        className={`group relative w-24 h-20 overflow-hidden border border-slate-800 hover:border-blue-500/60 transition-colors flex items-center justify-center cursor-pointer ${
                          photo.surface === 'light' ? 'bg-slate-100 p-1' : 'bg-[#070d19]'
                        }`}
                        aria-label={`View ${mat.name} photo`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/35 transition-colors flex items-center justify-center">
                          <ZoomIn className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    </td>
                    <td className="py-6 pr-6 align-top">
                      <span className="font-tech text-[11px] text-blue-400 block mb-1">
                        {mat.code}
                      </span>
                      <span className="font-display text-base font-bold text-white">{mat.name}</span>
                      <span className="block text-[11px] text-slate-500 mt-1">
                        {mat.verifiedStatus}
                      </span>
                    </td>
                    <td className="py-6 pr-6 align-top text-slate-300 leading-relaxed max-w-[240px]">
                      {mat.typicalParts}
                    </td>
                    <td className="py-6 pr-6 align-top text-slate-300 leading-relaxed max-w-[220px]">
                      {mat.processes}
                    </td>
                    <td className="py-6 pr-6 align-top text-slate-400 text-xs leading-relaxed max-w-[220px]">
                      {mat.note}
                    </td>
                    <td className="py-6 align-top text-right whitespace-nowrap">
                      <button
                        onClick={() => onRequestQuoteFor(`${mat.name} Component`)}
                        className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                      >
                        Request Quote →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-xs text-slate-400 leading-relaxed max-w-3xl">
          Have a specific grade callout or customer-supplied casting/bar stock? Attach your drawing or specification sheet in the RFQ portal and our engineering team will confirm machinability and sourcing availability.
        </p>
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
