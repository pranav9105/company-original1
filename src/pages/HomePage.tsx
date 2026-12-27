import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, ZoomIn, LogOut, User } from 'lucide-react';
import type { ComponentModelKey, PageId } from '../lib/types';
import { VERIFIED_SERVICES } from '../data/verifiedCompanyData';
import { IM_BY_ID } from '../data/indiamartPhotos';
import { useCatalog } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import SiteHeader from '../components/layout/SiteHeader';
import CinematicAuthView from '../components/auth/CinematicAuthView';
import CinematicScrollStage from '../components/cinematic/CinematicScrollStage';
import DewLogoHeroSection from '../components/DewLogoHeroSection';
import ComponentViewer3D from '../components/viewer3d/ComponentViewer3D';
import ImageLightbox from '../components/ui/ImageLightbox';
import CustomerReviewsSection from '../components/reviews/CustomerReviewsSection';

const HOME_GALLERY_IDS = ['im-47', 'im-52', 'im-26', 'im-60', 'im-23', 'im-17'] as const;

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor: (componentName: string) => void;
  onCustomerLogin?: () => void;
}

export default function HomePage({ onNavigate, onRequestQuoteFor, onCustomerLogin }: HomePageProps) {
  const { user, loading: authLoading, logout } = useAuth();
  const { siteContent, products } = useCatalog();
  const [selectedModel, setSelectedModel] = useState<ComponentModelKey>('gear_blank');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const homeGallery = HOME_GALLERY_IDS.map((id) => IM_BY_ID[id]).filter(Boolean);

  const headline =
    siteContent?.heroHeadline || 'Precision Automotive Components & CNC / VMC Machining';
  const subheadline =
    siteContent?.heroSubheadline ||
    'ISO 9001:2015 certified manufacturing unit in MIDC Bhosari, Pune. Established in 1997, supplying precision turned parts, automotive components, and VMC job work to engineering drawings.';

  const scrollToWebsite = () => {
    const el = document.getElementById('dew-site-start');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#060b16] text-slate-100">
      {/* CUSTOMER PORTAL AT THE VERY START OF THE HOME PAGE */}
      {!authLoading && !user && (
        <CinematicAuthView
          variant="customer"
          onNavigate={onNavigate}
          onSuccess={() => {
            onCustomerLogin?.();
            onNavigate('portal');
          }}
          embeddedOnHome
          onExploreWebsite={scrollToWebsite}
        />
      )}

      {/* Compact portal quick-access strip when already signed in */}
      {!authLoading && user && (
        <div className="bg-[#0d1526] border-b border-amber-500/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-200 min-w-0">
              <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                Signed in as <strong className="text-white">{user.name}</strong>
                {user.company ? <span className="text-slate-400"> · {user.company}</span> : null}
              </span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
              >
                Open Customer Portal
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => onNavigate('rfq')}
                className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
              >
                Submit RFQ
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Site Header sits directly below the Customer Portal hero when logged out */}
      <div id="dew-site-start" className="scroll-mt-0">
        {!authLoading && !user && <SiteHeader currentPage="home" onNavigate={onNavigate} />}

        {/* ANIMATED DEW LOGO & PRECISION GEARS AT THE START OF THE WEBSITE */}
        <DewLogoHeroSection />
      </div>

      {/* CINEMATIC SCROLL-DRIVEN HERO & 5-SCENE CAPABILITY SHOWCASE */}
      <CinematicScrollStage
        headline={headline}
        subheadline={subheadline}
        onNavigate={onNavigate}
        onRequestQuoteFor={onRequestQuoteFor}
      />

      {/* CORE CAPABILITIES: Editorial alternating image / narrative rows */}
      <section className="py-20 sm:py-24 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
                Machining Disciplines
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                CNC Turning, VMC Job Work &amp; Bar-Fed Production
              </h2>
            </div>
            <button
              onClick={() => onNavigate('machining')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer shrink-0"
            >
              View full machining scope <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-16">
            {VERIFIED_SERVICES.map((srv, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <motion.div
                  key={srv.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                    <div
                      className={`relative overflow-hidden rounded-xl border border-slate-300/15 shadow-xl shadow-black/40 flex items-center justify-center ${
                        srv.surface === 'light' ? 'bg-slate-100 p-4' : 'glass-card'
                      }`}
                    >
                      <img
                        src={srv.image}
                        alt={srv.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-[290px] sm:h-[360px] object-contain transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-400 mb-2">
                      {srv.subtitle}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {srv.title}
                    </h3>
                    <p className="mt-4 text-slate-300 leading-relaxed">{srv.description}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-slate-800/80 pt-5">
                      {srv.capabilities.map((cap) => (
                        <li key={cap} className="text-sm text-slate-300 flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 bg-blue-500 mt-2 shrink-0" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE 360° COMPONENT VIEWER */}
      <section className="py-20 sm:py-24 bg-[#080e1b] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
                Interactive 3D Inspection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Examine Component Geometries in 360°
              </h2>
              <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
                Drag to orbit, zoom, switch alloy finishes, or separate assembly layers. Models are illustrative visual references for our verified product categories—exact production geometry follows your submitted drawing.
              </p>
            </div>
            <button
              onClick={() => onNavigate('components')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer shrink-0"
            >
              Browse full catalogue <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <ComponentViewer3D
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
          />
        </div>
      </section>

      {/* SELECTED COMPONENT PORTFOLIO (Open hairline list, not repetitive boxy cards) */}
      <section className="py-20 sm:py-24 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
              Verified Product Range
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Precision Components Built to Drawing
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              From drive gear blanks and damper pistons to stainless steel bushes and VMC-machined flanges, every order is reviewed against your approved drawings and quality requirements.
            </p>
            <div className="mt-7 overflow-hidden border border-slate-800 bg-[#0b1221]">
              <img
                src={IM_BY_ID['im-15'].src}
                alt={IM_BY_ID['im-15'].title}
                loading="lazy"
                decoding="async"
                className="w-full h-64 object-cover"
              />
              <p className="px-3.5 py-2 text-[11px] text-slate-400 border-t border-slate-800/80">
                Shop-floor batch: Guide Roller Assemblies (IndiaMART archive)
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-800/90 border-y border-slate-800/90">
            {products.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-white group-hover:text-blue-300 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {item.category} · {item.process}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <button
                    onClick={() => setSelectedModel(item.modelKey)}
                    className="text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    View 3D
                  </button>
                  <button
                    onClick={() => onRequestQuoteFor(item.name)}
                    className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Request Quote →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AUTHENTIC COMPANY & PRODUCT GALLERY STRIP */}
      <section className="py-20 sm:py-24 bg-[#080e1b] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
                From Our IndiaMART Archive
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Authentic Machining &amp; Component Photographs
              </h2>
              <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
                Real shop-floor machining and product photographs from our catalogue. Click any photograph for fullscreen preview and zoom.
              </p>
            </div>
            <button
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 cursor-pointer shrink-0"
            >
              View full gallery <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {homeGallery.map((photo, idx) => (
              <button
                key={photo.id}
                onClick={() => setLightboxIdx(idx)}
                className="group glass-card rounded-xl text-left overflow-hidden hover:border-blue-400/60 transition-colors cursor-pointer"
              >
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center ${
                    photo.surface === 'light' ? 'bg-slate-100 p-2' : 'bg-[#070d19]'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#060b16]/0 group-hover:bg-[#060b16]/30 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-slate-800/80">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                    {photo.category}
                  </p>
                  <p className="font-display text-sm font-bold text-white mt-0.5 truncate">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFIED CUSTOMER REVIEWS & RATINGS */}
      <CustomerReviewsSection onNavigate={onNavigate} />

      {/* BOTTOM EDITORIAL CTA BAND */}
      <section className="py-20 bg-gradient-to-b from-[#081022] to-[#060b16] bg-blueprint-fine">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
            Start a Drawing Review
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Ready to Discuss Your Machined Component Requirement?
          </h2>
          <p className="mt-4 text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Upload your CAD drawing (STEP, IGES, DXF, DWG, or PDF) securely with your RFQ. Our team in MIDC Bhosari, Pune reviews material, operations, and batch feasibility directly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('rfq')}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-7 py-3.5 transition-colors cursor-pointer"
            >
              Submit RFQ with CAD Upload
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('portal')}
              className="inline-flex items-center gap-2 border border-slate-600 hover:border-blue-400 text-slate-100 text-sm font-semibold px-7 py-3.5 transition-colors cursor-pointer"
            >
              Customer Portal Login
            </button>
          </div>
        </div>
      </section>

      {lightboxIdx !== null && (
        <ImageLightbox
          photos={homeGallery}
          activeIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onChangeIndex={(next) => setLightboxIdx(next)}
        />
      )}
    </div>
  );
}
