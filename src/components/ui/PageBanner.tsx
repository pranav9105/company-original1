import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { PageId } from '../../lib/types';

interface PageBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image?: string;
  currentLabel: string;
  onNavigate: (page: PageId) => void;
  actions?: React.ReactNode;
}

export default function PageBanner({
  eyebrow,
  title,
  subtitle,
  image,
  currentLabel,
  onNavigate,
  actions,
}: PageBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], reducedMotion ? ['0%', '0%'] : ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], reducedMotion ? [1, 1] : [1.02, 1.1]);
  const copyY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, 22]);

  return (
    <section
      ref={sectionRef}
      className="relative pt-12 pb-16 sm:pt-16 sm:pb-22 overflow-hidden bg-[#060b16] border-b border-slate-300/12"
    >
      {image && (
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={image}
            alt=""
            className="w-full h-full object-cover opacity-32"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060b16] via-[#060b16]/86 to-[#060b16]/58" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060b16] via-transparent to-[#060b16]/72" />
        </motion.div>
      )}

      {/* Animated engineering blueprint grid & rotating schematic ring */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-40 pointer-events-none" />
      <svg
        className="hidden md:block absolute -right-12 -top-10 w-[360px] h-[360px] pointer-events-none opacity-35 blueprint-spin"
        viewBox="0 0 360 360"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="180" cy="180" r="142" stroke="#3b82f6" strokeWidth="1" strokeDasharray="10 8" />
        <circle cx="180" cy="180" r="102" stroke="#cbd5e1" strokeWidth="0.8" opacity="0.55" />
        <circle cx="180" cy="180" r="56" stroke="#60a5fa" strokeWidth="1" strokeDasharray="4 6" />
        <line x1="20" y1="180" x2="340" y2="180" stroke="#3b82f6" strokeWidth="0.6" opacity="0.5" />
        <line x1="180" y1="20" x2="180" y2="340" stroke="#3b82f6" strokeWidth="0.6" opacity="0.5" />
      </svg>

      <motion.div
        style={{ y: copyY }}
        className="relative max-w-7xl mx-auto px-5 sm:px-8 will-change-transform"
      >
        <nav
          aria-label="Breadcrumb"
          className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-slate-300 mb-6"
        >
          <button
            onClick={() => onNavigate('home')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-blue-400 font-medium">{currentLabel}</span>
        </nav>

        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-metallic leading-[1.08] tracking-tight text-balance">
            {title}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
          {actions && <div className="mt-7 flex flex-wrap items-center gap-4">{actions}</div>}
        </motion.div>
      </motion.div>
    </section>
  );
}
