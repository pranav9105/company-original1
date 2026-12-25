import React, { useState } from 'react';
import { ShieldCheck, FileText, ArrowRight, ZoomIn } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import ImageLightbox from '../components/ui/ImageLightbox';
import { COMPANY_FACTS } from '../data/verifiedCompanyData';
import { IM_BY_ID } from '../data/indiamartPhotos';
import { useCatalog } from '../contexts/DataContext';
import type { PageId } from '../lib/types';

export default function QualityPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { siteContent } = useCatalog();
  const [zoomOpen, setZoomOpen] = useState(false);
  const qualityPhoto = IM_BY_ID['im-24'];

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Quality Assurance"
        title="ISO 9001:2015 Certified Quality Management"
        subtitle={
          siteContent?.qualityStatement ||
          'Desai Engineering Works operates under an ISO 9001:2015 certified quality management system. Every component is manufactured and checked against approved customer drawings and order specifications.'
        }
        image={IM_BY_ID['im-47'].src}
        currentLabel="Quality Assurance"
        onNavigate={onNavigate}
        actions={
          <button
            onClick={() => onNavigate('rfq')}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-3 transition-colors cursor-pointer"
          >
            Request Quality Documentation with RFQ <ArrowRight className="w-4 h-4" />
          </button>
        }
      />

      <section className="py-16 sm:py-22 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">
          <div className="border-t border-slate-800 pt-7">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <h2 className="font-display text-2xl font-bold text-white">
                Verified Certification
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-white">{COMPANY_FACTS.certification} Certified</strong> quality management system. No other certifications, unverified award titles, or fabricated PPM/Cpk metrics are published on this site. Copies of active documentation can be requested directly from our Pune office.
            </p>
          </div>

          <div className="border-t border-slate-800 pt-7">
            <h2 className="font-display text-2xl font-bold text-white mb-5">
              Inspection Discipline
            </h2>
            <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
              {[
                ['Drawing Verification', 'Incoming engineering drawings and revisions are reviewed prior to setup and quotation.'],
                ['In-Process Checks', 'Routine dimensional verification during CNC turning, bar feeding, and VMC operations.'],
                ['Final Inspection', 'Finished parts verified against order drawings and customer-agreed inspection criteria before dispatch.'],
                ['Confidential Handling', 'Submitted CAD drawings and buyer requirements remain private and restricted to authorized review.'],
              ].map(([title, desc]) => (
                <div key={title} className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                  <p className="sm:col-span-4 text-sm font-semibold text-white">{title}</p>
                  <p className="sm:col-span-8 text-sm text-slate-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <button
            onClick={() => setZoomOpen(true)}
            className="group relative w-full overflow-hidden border border-slate-800 bg-[#070d19] cursor-pointer text-left"
          >
            <img
              src={qualityPhoto.src}
              alt={qualityPhoto.title}
              loading="lazy"
              decoding="async"
              className="w-full h-80 object-contain transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/30 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 bg-[#060b16]/90 border border-blue-400/60 text-white text-[11px] font-medium px-3 py-1.5">
                <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
                Enlarge Photo
              </span>
            </div>
            <p className="px-4 py-2.5 text-[11px] text-slate-400 border-t border-slate-800">
              {qualityPhoto.title} (IndiaMART catalogue photo)
            </p>
          </button>
          <div className="surface-navy border border-slate-800 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400 mb-2">
              Documentation Availability
            </p>
            <p className="text-sm text-slate-300 leading-relaxed mb-5">
              For vendor onboarding, active certificate copies, or batch inspection format discussions, contact our office or attach your supplier quality checklist with an RFQ.
            </p>
            <a
              href="/api/brochure"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-blue-400 hover:text-blue-300"
            >
              <FileText className="w-4 h-4" />
              Download Company Brochure (PDF)
            </a>
          </div>
        </div>
      </section>

      {zoomOpen && (
        <ImageLightbox
          photos={[qualityPhoto]}
          activeIndex={0}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </div>
  );
}
