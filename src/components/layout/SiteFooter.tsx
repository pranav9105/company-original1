import React from 'react';
import { ArrowUpRight, FileText, Mail, MapPin, Phone } from 'lucide-react';
import DewLogo from '../DewLogo';
import { COMPANY_FACTS } from '../../data/verifiedCompanyData';
import type { PageId } from '../../lib/types';

interface SiteFooterProps {
  onNavigate: (page: PageId) => void;
}

export default function SiteFooter({ onNavigate }: SiteFooterProps) {
  return (
    <footer className="bg-[#050912] border-t border-slate-800/80 text-slate-300">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div>
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 mb-5 cursor-pointer text-left"
          >
            <DewLogo size="sm" />
            <div>
              <span className="block font-display text-base font-bold text-white tracking-tight">
                {COMPANY_FACTS.name}
              </span>
              <span className="block text-[11px] text-slate-400 uppercase tracking-[0.16em] mt-0.5">
                Est. {COMPANY_FACTS.established} · {COMPANY_FACTS.certification}
              </span>
            </div>
          </button>
          <p className="text-sm text-slate-400 leading-relaxed mb-5">
            Manufacturer, supplier, and exporter of CNC precision turned components, automotive assemblies, and VMC machine job works from MIDC Bhosari, Pune.
          </p>
          <a
            href="/api/brochure"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-blue-400 hover:text-blue-300 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Download PDF Brochure
          </a>
        </div>

        {/* Capabilities column */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
            Capabilities
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { id: 'machining' as PageId, label: 'CNC & VMC Machining' },
              { id: 'infrastructure' as PageId, label: 'Machine Infrastructure' },
              { id: 'components' as PageId, label: 'Automotive Components' },
              { id: 'materials' as PageId, label: 'Material Library' },
              { id: 'industries' as PageId, label: 'Industries Served' },
            ].map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Company & Portals */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
            Company &amp; Portals
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { id: 'about' as PageId, label: 'About Us' },
              { id: 'quality' as PageId, label: 'Quality Assurance' },
              { id: 'gallery' as PageId, label: 'Manufacturing Gallery' },
              { id: 'careers' as PageId, label: 'Careers' },
              { id: 'rfq' as PageId, label: 'Request for Quotation' },
              { id: 'portal' as PageId, label: 'Customer Portal' },
              { id: 'admin' as PageId, label: 'Admin Dashboard' },
            ].map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Verified Plant Address */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">
            Plant &amp; Contact
          </h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                {COMPANY_FACTS.addressLine1}, {COMPANY_FACTS.addressLine2}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <a href={COMPANY_FACTS.phoneHref} className="hover:text-white font-tech transition-colors">
                {COMPANY_FACTS.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <a href={COMPANY_FACTS.emailHref} className="hover:text-white transition-colors">
                {COMPANY_FACTS.email}
              </a>
            </li>
          </ul>
          <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
            <p className="font-tech">GSTIN: {COMPANY_FACTS.gstNumber}</p>
            <div className="flex items-center gap-4 pt-1">
              <a
                href={COMPANY_FACTS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-blue-400 transition-colors"
              >
                Maps <ArrowUpRight className="w-3 h-3" />
              </a>
              <a
                href={COMPANY_FACTS.indiamartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-blue-400 transition-colors"
              >
                IndiaMART Profile <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_FACTS.name}, Pune. All rights reserved.
          </p>
          <p>
            Sole Proprietorship · {COMPANY_FACTS.leader} · Client identities remain confidential.
          </p>
        </div>
      </div>
    </footer>
  );
}
