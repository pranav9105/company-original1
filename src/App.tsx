import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import SiteHeader from './components/layout/SiteHeader';
import SiteFooter from './components/layout/SiteFooter';
import AiAssistantWidget from './components/assistant/AiAssistantWidget';
import DewLogoHeroSection from './components/DewLogoHeroSection';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import MachiningPage from './pages/MachiningPage';
import InfrastructurePage from './pages/InfrastructurePage';
import ComponentsPage from './pages/ComponentsPage';
import MaterialsPage from './pages/MaterialsPage';
import IndustriesPage from './pages/IndustriesPage';
import QualityPage from './pages/QualityPage';
import GalleryPage from './pages/GalleryPage';
import CareersPage from './pages/CareersPage';
import ContactPage from './pages/ContactPage';
import RfqPage from './pages/RfqPage';
import CustomerPortalPage from './pages/CustomerPortalPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import type { PageId } from './lib/types';

const VALID_PAGES: Set<PageId> = new Set([
  'home',
  'about',
  'machining',
  'infrastructure',
  'components',
  'materials',
  'industries',
  'quality',
  'gallery',
  'careers',
  'contact',
  'rfq',
  'portal',
  'admin',
]);

function parseHashPage(): PageId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase() as PageId;
  return VALID_PAGES.has(raw) ? raw : 'home';
}

function AppShell() {
  const { user, loading: authLoading } = useAuth();
  const [page, setPage] = useState<PageId>(() => parseHashPage());
  const [rfqComponent, setRfqComponent] = useState<string>('');
  const [showLoginLogo, setShowLoginLogo] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());

  const handleCustomerLogin = useCallback(() => {
    setShowLoginLogo(true);
  }, []);

  const navigate = useCallback((target: PageId) => {
    setPage(target);
    window.location.hash = target === 'home' ? '' : `#/${target}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const requestQuoteFor = useCallback(
    (componentName: string) => {
      setRfqComponent(componentName);
      navigate('rfq');
    },
    [navigate]
  );

  useEffect(() => {
    const onHash = () => setPage(parseHashPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isFullscreenAuth =
    !authLoading &&
    ((page === 'portal' && !user) ||
      (page === 'rfq' && !user) ||
      (page === 'admin' && user?.role !== 'admin'));

  const hideTopHeader = isFullscreenAuth || (!authLoading && page === 'home' && !user);

  return (
    <div className="min-h-screen flex flex-col bg-[#060b16] text-slate-100">
      {!hideTopHeader && <SiteHeader currentPage={page} onNavigate={navigate} />}

      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {page === 'home' && (
              <HomePage
                onNavigate={navigate}
                onRequestQuoteFor={requestQuoteFor}
                onCustomerLogin={handleCustomerLogin}
              />
            )}
            {page === 'about' && <AboutPage onNavigate={navigate} />}
            {page === 'machining' && (
              <MachiningPage onNavigate={navigate} onRequestQuoteFor={requestQuoteFor} />
            )}
            {page === 'infrastructure' && (
              <InfrastructurePage onNavigate={navigate} onRequestQuoteFor={requestQuoteFor} />
            )}
            {page === 'components' && (
              <ComponentsPage onNavigate={navigate} onRequestQuoteFor={requestQuoteFor} />
            )}
            {page === 'materials' && (
              <MaterialsPage onNavigate={navigate} onRequestQuoteFor={requestQuoteFor} />
            )}
            {page === 'industries' && <IndustriesPage onNavigate={navigate} />}
            {page === 'quality' && <QualityPage onNavigate={navigate} />}
            {page === 'gallery' && <GalleryPage onNavigate={navigate} />}
            {page === 'careers' && <CareersPage onNavigate={navigate} />}
            {page === 'contact' && <ContactPage onNavigate={navigate} />}
            {page === 'rfq' && (
              <RfqPage
                onNavigate={navigate}
                initialComponent={rfqComponent}
                onCustomerLogin={handleCustomerLogin}
              />
            )}
            {page === 'portal' && (
              <CustomerPortalPage
                onNavigate={navigate}
                onCustomerLogin={handleCustomerLogin}
              />
            )}
            {page === 'admin' && <AdminDashboardPage onNavigate={navigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {!isFullscreenAuth && <SiteFooter onNavigate={navigate} />}
      {!isFullscreenAuth && <AiAssistantWidget onNavigate={navigate} />}

      <AnimatePresence>
        {showLoginLogo && (
          <DewLogoHeroSection
            variant="splash"
            onComplete={() => setShowLoginLogo(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppShell />
      </DataProvider>
    </AuthProvider>
  );
}
