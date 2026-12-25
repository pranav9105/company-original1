import React from 'react';
import PageBanner from '../components/ui/PageBanner';
import { VERIFIED_INDUSTRIES } from '../data/verifiedCompanyData';
import { MEDIA } from '../lib/media';
import type { PageId } from '../lib/types';

export default function IndustriesPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Industries Served"
        title="Precision Machining for Automotive & Industrial Engineering"
        subtitle="Supporting manufacturers and buyers who require dependable CNC turning and VMC job work executed strictly to drawing. Customer names and OEM affiliations are kept strictly confidential."
        image={MEDIA.facility}
        currentLabel="Industries Served"
        onNavigate={onNavigate}
      />

      <section className="py-16 sm:py-22 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {VERIFIED_INDUSTRIES.map((ind, idx) => (
            <div
              key={ind.id}
              className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-4">
                <p className="font-tech text-xs text-blue-400 mb-2">0{idx + 1}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {ind.title}
                </h2>
              </div>
              <div className="lg:col-span-8">
                <p className="text-slate-300 text-base leading-relaxed">{ind.description}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.14em] text-blue-300">
                  {ind.examples}
                </p>
                <p className="mt-2 text-xs text-slate-500">{ind.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
