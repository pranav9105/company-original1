import React from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import PageBanner from '../components/ui/PageBanner';
import { COMPANY_FACTS } from '../data/verifiedCompanyData';
import { IM_BY_ID } from '../data/indiamartPhotos';
import { useCatalog } from '../contexts/DataContext';
import type { PageId } from '../lib/types';

export default function AboutPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { siteContent } = useCatalog();

  const profileRows: Array<[string, string]> = [
    ['Company Name', COMPANY_FACTS.name],
    ['Year of Establishment', COMPANY_FACTS.established],
    ['Legal Status', COMPANY_FACTS.legalStatus],
    ['Nature of Business', COMPANY_FACTS.businessNature],
    ['Proprietor / CEO', COMPANY_FACTS.leader],
    ['Quality Certification', `${COMPANY_FACTS.certification} Certified`],
    ['GST Registration Number', COMPANY_FACTS.gstNumber],
    ['Directory Team Size', COMPANY_FACTS.employeeRange],
    ['Annual Turnover', COMPANY_FACTS.annualTurnover],
    ['Plant Location', COMPANY_FACTS.fullAddress],
  ];

  return (
    <div className="bg-[#060b16] min-h-screen">
      <PageBanner
        eyebrow="Company Profile"
        title="Established in 1997 in Pune’s Automotive Manufacturing Hub"
        subtitle={
          siteContent?.aboutSummary ||
          'Desai Engineering Works is a sole proprietorship led by Mr. Rajesh Desai in MIDC Bhosari, Pune, serving as a manufacturer, supplier, and exporter of CNC precision turned components and VMC job works.'
        }
        image={IM_BY_ID['im-26'].src}
        currentLabel="About Us"
        onNavigate={onNavigate}
        actions={
          <a
            href="/api/brochure"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-3 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Download Company Brochure (PDF)
          </a>
        }
      />

      <section className="py-18 sm:py-22 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">
            Verified Company Particulars
          </h2>
          <div className="divide-y divide-slate-800 border-y border-slate-800">
            {profileRows.map(([label, value]) => (
              <div
                key={label}
                className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-8"
              >
                <span className="text-xs uppercase tracking-[0.14em] text-slate-400 shrink-0">
                  {label}
                </span>
                <span className="text-sm sm:text-[15px] text-white font-medium sm:text-right font-tech">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-400 leading-relaxed">
            In keeping with our accuracy and confidentiality standards, unverified machine counts, annual turnover figures, and confidential customer names are intentionally omitted from publication.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm">
            <a
              href={COMPANY_FACTS.indiamartUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-medium"
            >
              Reference IndiaMART Profile <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={COMPANY_FACTS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-medium"
            >
              Open Plant Location on Maps <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden border border-slate-800 bg-[#0b1221]">
            <img
              src={IM_BY_ID['im-60'].src}
              alt={IM_BY_ID['im-60'].title}
              loading="lazy"
              decoding="async"
              className="w-full h-64 object-cover"
            />
            <p className="px-4 py-2.5 text-[11px] text-slate-400 border-t border-slate-800">
              {IM_BY_ID['im-60'].title} (IndiaMART catalogue photo)
            </p>
          </div>
          <div className="surface-navy border border-slate-800 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400 mb-2">
              Leadership &amp; Commitment
            </p>
            <h3 className="font-display text-xl font-bold text-white">
              {COMPANY_FACTS.leader}
            </h3>
            <p className="text-xs text-slate-400 mt-1">{COMPANY_FACTS.leaderRole}</p>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Operating continuously from MIDC Bhosari since 1997, our focus remains disciplined machining execution, drawing adherence, ISO 9001:2015 quality management practices, and long-term buyer confidentiality.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
