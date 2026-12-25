import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  Menu,
  X,
  FileText,
  User,
  ShieldCheck,
  MapPin,
  BadgeCheck,
  Calendar,
  Phone,
  Search,
  Send,
  Star,
} from 'lucide-react';
import DewLogo from '../DewLogo';
import CertificationBanner from './CertificationBanner';
import type { PageId } from '../../lib/types';
import { COMPANY_FACTS } from '../../data/verifiedCompanyData';
import { useAuth } from '../../contexts/AuthContext';
import { useCatalog } from '../../contexts/DataContext';

interface SiteHeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const EXPLORE_GROUPS: Array<{
  heading: string;
  items: Array<{ id: PageId; label: string; desc: string }>;
}> = [
  {
    heading: 'Company',
    items: [
      { id: 'about', label: 'About Us', desc: 'Est. 1997 · MIDC Bhosari, Pune' },
      { id: 'quality', label: 'Quality Assurance', desc: 'ISO 9001:2015 practices' },
      { id: 'industries', label: 'Industries Served', desc: 'Automotive & precision engineering' },
      { id: 'careers', label: 'Careers', desc: 'Shop-floor & quality roles' },
    ],
  },
  {
    heading: 'Capabilities',
    items: [
      { id: 'machining', label: 'CNC & VMC Machining', desc: 'Turning, 4-axis & standard VMC' },
      { id: 'infrastructure', label: 'Machine Infrastructure', desc: 'Searchable machine categories' },
      { id: 'components', label: 'Automotive Components', desc: 'Catalogue & 3D viewer' },
      { id: 'materials', label: 'Material Library', desc: 'MS, SS, Cast Iron, Copper, GI' },
    ],
  },
  {
    heading: 'Resources & Portals',
    items: [
      { id: 'gallery', label: 'Manufacturing Gallery', desc: 'Machining & product photos' },
      { id: 'contact', label: 'Contact Us', desc: 'Address, phone & enquiry form' },
      { id: 'portal', label: 'Customer Portal', desc: 'RFQ, quote & order tracking' },
      { id: 'admin', label: 'Admin Dashboard', desc: 'Manage catalogue & enquiries' },
    ],
  },
];

const QUICK_PAGES: Array<{ id: PageId; label: string; keywords: string }> = [
  { id: 'machining', label: 'CNC & VMC Machining', keywords: 'cnc vmc turning 4-axis job work machining' },
  { id: 'infrastructure', label: 'Machine Infrastructure', keywords: 'machine traub bar feeder infrastructure' },
  { id: 'components', label: 'Automotive Components', keywords: 'components parts products catalogue' },
  { id: 'materials', label: 'Material Library', keywords: 'material steel ss ms cast iron copper gi' },
  { id: 'quality', label: 'Quality Assurance', keywords: 'quality iso 9001 inspection' },
  { id: 'gallery', label: 'Photos & Gallery', keywords: 'photos gallery images' },
  { id: 'about', label: 'About Us', keywords: 'about company profile pashan bhosari pune' },
  { id: 'contact', label: 'Contact Us', keywords: 'contact phone address email map' },
];

export default function SiteHeader({ currentPage, onNavigate }: SiteHeaderProps) {
  const { user } = useAuth();
  const { siteContent, products, machines, reviewAnalytics } = useCatalog();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; label: string; meta: string; page: PageId }> = [];

    for (const p of products) {
      if (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.process.toLowerCase().includes(q)
      ) {
        results.push({ id: p.id, label: p.name, meta: `Component · ${p.category}`, page: 'components' });
      }
      if (results.length >= 4) break;
    }

    for (const m of machines) {
      if (m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) {
        results.push({ id: m.id, label: m.name, meta: `Machine · ${m.category}`, page: 'infrastructure' });
      }
      if (results.length >= 6) break;
    }

    for (const pg of QUICK_PAGES) {
      if (pg.label.toLowerCase().includes(q) || pg.keywords.includes(q)) {
        results.push({ id: `page-${pg.id}`, label: pg.label, meta: 'Page', page: pg.id });
      }
      if (results.length >= 8) break;
    }

    return results.slice(0, 8);
  }, [searchQuery, products, machines]);

  const go = (page: PageId) => {
    onNavigate(page);
    setMenuOpen(false);
    setMobileOpen(false);
    setSearchFocused(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      go(searchResults[0].page);
      setSearchQuery('');
    } else if (searchQuery.trim()) {
      go('components');
    }
  };

  const primaryTabs: Array<{ id: PageId; label: string; activeFor: PageId[] }> = [
    { id: 'home', label: 'Home', activeFor: ['home'] },
    {
      id: 'components',
      label: 'Products & Services',
      activeFor: ['components', 'machining', 'infrastructure', 'materials', 'industries'],
    },
    { id: 'about', label: 'About Us', activeFor: ['about', 'quality', 'careers'] },
    { id: 'gallery', label: 'Photos', activeFor: ['gallery'] },
    { id: 'contact', label: 'Contact Us', activeFor: ['contact'] },
  ];

  const telHref = `tel:${COMPANY_FACTS.phone.replace(/\s+/g, '')}`;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 glass-nav ${
        scrolled ? 'shadow-xl shadow-black/55' : ''
      }`}
    >
      {/* Draft-gated top certification strip (stays hidden until verified & published in Admin) */}
      <CertificationBanner config={siteContent?.certificationBanner} />

      {/* TIER 1: Compact Brand Identity + Verified Particulars + Rating + Call Now */}
      <div className="border-b border-slate-300/12 bg-gradient-to-r from-[#060b16]/60 via-[#0a1326]/55 to-[#060b16]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3">
          {/* Left: Actual DEW Logo + Name + Compact Verified Metadata */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={() => go('home')}
              className="shrink-0 group cursor-pointer inline-flex items-center justify-center bg-white/95 border border-slate-300/60 px-1.5 py-1 shadow-sm shadow-black/40"
              aria-label="Desai Engineering Works Home"
            >
              <DewLogo size="sm" variant="badge3d" className="w-10 h-7" />
            </button>

            <div className="min-w-0">
              <button
                onClick={() => go('home')}
                className="text-left group cursor-pointer block"
              >
                <span className="font-display text-sm sm:text-[17px] font-bold tracking-tight text-white group-hover:text-blue-300 transition-colors truncate block leading-tight">
                  Desai Engineering Works
                </span>
              </button>

              {/* Verified metadata + transparent IndiaMART rating */}
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] sm:text-[11px] text-slate-300 leading-none">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <MapPin className="w-3 h-3 text-blue-400 shrink-0" />
                  <span>Pune</span>
                </span>
                <span
                  className="inline-flex items-center gap-1 whitespace-nowrap"
                  title={`GSTIN: ${COMPANY_FACTS.gstNumber}`}
                >
                  <BadgeCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>GST</span>
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>Est. {COMPANY_FACTS.established}</span>
                </span>
                <span className="hidden md:inline-flex items-center gap-1 whitespace-nowrap text-slate-200 font-medium">
                  <ShieldCheck className="w-3 h-3 text-sky-400 shrink-0" />
                  <span>{COMPANY_FACTS.certification}</span>
                </span>
                {reviewAnalytics.totalApproved > 0 ? (
                  <button
                    onClick={() => {
                      go('home');
                      window.setTimeout(() => {
                        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
                      }, 80);
                    }}
                    title={`Verified customer rating: ${reviewAnalytics.averageRating.toFixed(1)} from ${reviewAnalytics.totalApproved} published review${reviewAnalytics.totalApproved === 1 ? '' : 's'}`}
                    className="inline-flex items-center gap-1 whitespace-nowrap hover:text-white transition-colors cursor-pointer"
                  >
                    <span
                      className="inline-flex items-center gap-0.5"
                      aria-label={`${reviewAnalytics.averageRating.toFixed(1)} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i <= Math.round(reviewAnalytics.averageRating)
                              ? 'fill-sky-400 text-sky-400'
                              : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="font-semibold text-slate-100">
                      {reviewAnalytics.averageRating.toFixed(1)}
                    </span>
                    <span className="text-slate-400">({reviewAnalytics.totalApproved})</span>
                  </button>
                ) : (
                  <a
                    href={COMPANY_FACTS.indiamartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="IndiaMART profile rating: 5.0 from 1 review"
                    className="inline-flex items-center gap-1 whitespace-nowrap hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-0.5" aria-label="5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          className="w-3 h-3 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="font-semibold text-slate-100">5.0</span>
                    <span className="text-slate-400">(1)</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: Compact Call Now + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={telHref}
              title={`Call ${COMPANY_FACTS.phone}`}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 border border-blue-400/70 bg-blue-950/35 hover:bg-blue-600 text-blue-200 hover:text-white text-[11.5px] font-semibold px-3.5 py-1.5 transition-colors whitespace-nowrap min-w-[120px]"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>Call Now</span>
            </a>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-1.5 border border-slate-700 text-slate-200 hover:text-white hover:border-blue-500 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* TIER 2: Desktop Tab Bar + Search Input + Contact / Quote Action */}
      <div className="hidden lg:block border-b border-slate-300/10 bg-[#0b1324]/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-stretch gap-3">
          {/* Left: Structured Corporate Navigation Tabs */}
          <nav
            className="flex items-stretch divide-x divide-slate-800/80 border-x border-slate-800/80 shrink-0"
            aria-label="Primary navigation"
          >
            {primaryTabs.map((tab) => {
              const active = tab.activeFor.includes(currentPage);
              return (
                <button
                  key={tab.id}
                  onClick={() => go(tab.id)}
                  className={`whitespace-nowrap px-3 xl:px-4 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'bg-[#0e172c] hover:bg-slate-800/90 text-slate-200 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {/* All Pages Dropdown inside tab bar */}
            <div className="relative flex" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium bg-[#0e172c] hover:bg-slate-800/90 text-slate-300 hover:text-white transition-colors cursor-pointer"
                aria-expanded={menuOpen}
              >
                <span>All Pages</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    menuOpen ? 'rotate-180 text-blue-400' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div className="absolute left-0 top-full mt-1 w-[680px] glass-panel rounded-xl p-6 grid grid-cols-3 gap-6 z-50">
                  {EXPLORE_GROUPS.map((group) => (
                    <div key={group.heading}>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400 mb-3">
                        {group.heading}
                      </p>
                      <ul className="space-y-1.5">
                        {group.items.map((item) => {
                          const isActive = currentPage === item.id;
                          return (
                            <li key={item.id}>
                              <button
                                onClick={() => go(item.id)}
                                className={`w-full text-left px-2.5 py-2 transition-colors cursor-pointer ${
                                  isActive
                                    ? 'bg-blue-600/20 text-white'
                                    : 'hover:bg-slate-800/70 text-slate-200'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 text-[13px] font-medium">
                                  {item.id === 'portal' && <User className="w-3.5 h-3.5 text-blue-400" />}
                                  {item.id === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />}
                                  {item.label}
                                </span>
                                <span className="block text-[11px] text-slate-400 mt-0.5">
                                  {item.desc}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                  <div className="col-span-3 pt-4 border-t border-slate-800 flex items-center justify-between text-[12px]">
                    <span className="text-slate-400">
                      {user
                        ? `Signed in as ${user.name} (${user.role})`
                        : 'Track submitted RFQs, quotations, and orders securely.'}
                    </span>
                    <a
                      href="/api/brochure"
                      className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-medium whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Download PDF Brochure
                    </a>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Middle: Inline Product / Service Search Bar */}
          <div className="relative flex-1 min-w-[160px] flex items-center" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search Products/Services"
                aria-label="Search Products and Services"
                className="w-full bg-[#070d1b] border border-slate-700/80 focus:border-blue-500 outline-none pl-8 pr-2.5 py-1 text-[12px] text-slate-100 placeholder:text-slate-400 transition-colors"
              />
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 glass-panel rounded-xl overflow-hidden z-50 divide-y divide-slate-800/80">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        go(item.page);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/80 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="text-[13px] font-medium text-white truncate">
                        {item.label}
                      </span>
                      <span className="text-[10px] font-tech uppercase tracking-[0.1em] text-blue-400 shrink-0">
                        {item.meta}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3.5 py-3 text-xs text-slate-400">
                    No matching products or services found. Press Enter to browse the catalogue.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right: Primary Contact / Quote CTA matching reference placement */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => go('rfq')}
              className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[12px] font-semibold px-3.5 py-1.5 transition-colors cursor-pointer min-w-[128px]"
            >
              <Send className="w-3 h-3 shrink-0" />
              <span>Contact / Quote</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#070d19] border-b border-slate-800 max-h-[82vh] overflow-y-auto px-5 py-5 space-y-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Products/Services"
              className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-400"
            />
          </form>

          {/* Mobile Primary CTAs */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-1.5 border border-blue-400/70 bg-blue-950/35 text-blue-200 text-xs font-semibold py-2.5"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Now
            </a>
            <button
              onClick={() => go('rfq')}
              className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2.5"
            >
              <Send className="w-3.5 h-3.5" />
              Contact / Quote
            </button>
          </div>

          <div className="space-y-4 pt-1">
            {EXPLORE_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400 mb-2">
                  {group.heading}
                </p>
                <div className="grid grid-cols-1 gap-0.5">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => go(item.id)}
                      className={`text-left py-2 px-2 text-sm border-b border-slate-800/60 ${
                        currentPage === item.id ? 'text-blue-400 font-semibold' : 'text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <a
              href="/api/brochure"
              className="flex items-center gap-2 text-sm text-blue-400 font-medium pt-2"
            >
              <FileText className="w-4 h-4" />
              Download Company Brochure (PDF)
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
