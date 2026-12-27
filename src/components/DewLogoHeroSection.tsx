import React, { useEffect, useId, useMemo, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { COMPANY_FACTS } from '../data/verifiedCompanyData';

interface DewLogoHeroSectionProps {
  variant?: 'hero' | 'splash';
  onComplete?: () => void;
}

function buildGearPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  rootR: number,
  tipRatio = 0.42
): string {
  const step = (Math.PI * 2) / teeth;
  const parts: string[] = [];

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * (0.5 - tipRatio) * 0.5;
    const a2 = a0 + step * (0.5 - tipRatio * 0.55) * 0.5;
    const a3 = a0 + step * (0.5 + tipRatio * 0.55) * 0.5;
    const a4 = a0 + step * (0.5 + tipRatio) * 0.5;

    const pt = (r: number, a: number) =>
      `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;

    parts.push(i === 0 ? `M ${pt(rootR, a0)}` : `L ${pt(rootR, a0)}`);
    parts.push(`L ${pt(rootR, a1)}`);
    parts.push(`L ${pt(outerR, a2)}`);
    parts.push(`L ${pt(outerR, a3)}`);
    parts.push(`L ${pt(rootR, a4)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

interface PrecisionGearProps {
  cx: number;
  cy: number;
  teeth: number;
  outerR: number;
  rootR: number;
  boreR: number;
  direction: 1 | -1;
  duration: number;
  strokeColor: string;
  accentColor: string;
  initialXOffset: number;
  reduced: boolean;
}

function PrecisionGear({
  cx,
  cy,
  teeth,
  outerR,
  rootR,
  boreR,
  direction,
  duration,
  strokeColor,
  accentColor,
  initialXOffset,
  reduced,
}: PrecisionGearProps) {
  const gearPath = useMemo(
    () => buildGearPath(cx, cy, teeth, outerR, rootR),
    [cx, cy, teeth, outerR, rootR]
  );

  const spokes = useMemo(() => {
    const count = 6;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const rIn = boreR + 8;
      const rOut = rootR - 9;
      return {
        x1: cx + Math.cos(angle) * rIn,
        y1: cy + Math.sin(angle) * rIn,
        x2: cx + Math.cos(angle) * rOut,
        y2: cy + Math.sin(angle) * rOut,
      };
    });
  }, [cx, cy, boreR, rootR]);

  return (
    <motion.g
      initial={reduced ? { opacity: 0.55, x: 0 } : { opacity: 0, x: initialXOffset }}
      animate={{ opacity: 0.92, x: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.g
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={reduced ? undefined : { rotate: 360 * direction }}
        transition={
          reduced
            ? undefined
            : {
                duration,
                ease: 'linear',
                repeat: Infinity,
              }
        }
      >
        <path
          d={gearPath}
          fill="#0b1324"
          fillOpacity="0.9"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rootR - 8}
          fill="none"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="6 4"
          opacity="0.7"
        />
        {spokes.map((s, idx) => (
          <line
            key={idx}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={strokeColor}
            strokeWidth="2.2"
            opacity="0.55"
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={boreR + 8}
          fill="#060b16"
          stroke={strokeColor}
          strokeWidth="2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={boreR}
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
        />
      </motion.g>
    </motion.g>
  );
}

export default function DewLogoHeroSection({
  variant = 'hero',
  onComplete,
}: DewLogoHeroSectionProps) {
  const isSplash = variant === 'splash';
  const reduced = Boolean(useReducedMotion());
  const uid = useId().replace(/:/g, '');
  const bgId = `dewWhiteBg-${uid}`;
  const redId = `dewRed-${uid}`;
  const clipId = `dewEmblemClip-${uid}`;
  const beamId = `dewSweepBeam-${uid}`;
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  useEffect(() => {
    if (!isSplash || !onComplete) return;
    const timer = window.setTimeout(onComplete, reduced ? 700 : 2600);
    return () => window.clearTimeout(timer);
  }, [isSplash, onComplete, reduced]);

  // Subtle GPU-composited fade & scale as user scrolls down into the cinematic scroll stage
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], reduced || isSplash ? [1, 1] : [1, 0.15]);
  const contentScale = useTransform(scrollYProgress, [0, 0.85], reduced || isSplash ? [1, 1] : [1, 0.94]);
  const contentY = useTransform(scrollYProgress, [0, 0.85], reduced || isSplash ? [0, 0] : [0, 36]);

  const scrollToCinematicStage = () => {
    const el = document.getElementById('cinematic-stage');
    if (el) {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <motion.section
      ref={sectionRef}
      aria-label="Desai Engineering Works emblem animation"
      initial={isSplash ? { opacity: 1 } : undefined}
      exit={isSplash ? { opacity: 0, scale: reduced ? 1 : 1.03 } : undefined}
      transition={isSplash ? { duration: reduced ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] } : undefined}
      className={
        isSplash
          ? 'fixed inset-0 z-[100] w-full h-full bg-[#050912] flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 py-12 select-none'
          : 'relative w-full min-h-[calc(var(--vh,100vh)-84px)] bg-[#050912] border-b border-slate-300/12 flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 py-12 select-none'
      }
    >
      {/* Subtle architectural blueprint grid & electric-blue vignette */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-35 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.18) 0%, rgba(6, 11, 22, 0.12) 44%, rgba(5, 9, 18, 0.96) 78%)',
        }}
      />

      {/* Center Assembly: Original DEW oval emblem + counter-rotating precision gears */}
      <motion.div
        style={{ opacity: contentOpacity, scale: contentScale, y: contentY }}
        className="relative w-full max-w-[600px] flex flex-col items-center will-change-transform"
      >
        <svg
          viewBox="0 0 600 280"
          className="w-full h-auto overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={bgId} cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="85%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </radialGradient>
            <linearGradient id={redId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e01822" />
              <stop offset="100%" stopColor="#b80c14" />
            </linearGradient>
            <clipPath id={clipId}>
              <ellipse cx="300" cy="140" rx="142" ry="83" />
            </clipPath>
            <linearGradient id={beamId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(59,130,246,0)" />
              <stop offset="32%" stopColor="rgba(59,130,246,0.28)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.68)" />
              <stop offset="68%" stopColor="rgba(96,165,250,0.3)" />
              <stop offset="100%" stopColor="rgba(59,130,246,0)" />
            </linearGradient>
          </defs>

          {/* Left & right precision counter-rotating gears engaging behind emblem */}
          <PrecisionGear
            cx={152}
            cy={140}
            teeth={18}
            outerR={74}
            rootR={62}
            boreR={17}
            direction={1}
            duration={11}
            strokeColor="#94a3b8"
            accentColor="#3b82f6"
            initialXOffset={-42}
            reduced={reduced}
          />
          <PrecisionGear
            cx={448}
            cy={140}
            teeth={18}
            outerR={74}
            rootR={62}
            boreR={17}
            direction={-1}
            duration={11}
            strokeColor="#94a3b8"
            accentColor="#3b82f6"
            initialXOffset={42}
            reduced={reduced}
          />
          <PrecisionGear
            cx={410}
            cy={62}
            teeth={12}
            outerR={34}
            rootR={26}
            boreR={8}
            direction={1}
            duration={7}
            strokeColor="#cbd5e1"
            accentColor="#60a5fa"
            initialXOffset={24}
            reduced={reduced}
          />

          {/* Axis crosshair guide ticks */}
          <motion.g
            stroke="#3b82f6"
            strokeWidth="0.9"
            opacity="0.45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <line x1="56" y1="140" x2="128" y2="140" strokeDasharray="4 4" />
            <line x1="472" y1="140" x2="544" y2="140" strokeDasharray="4 4" />
            <line x1="300" y1="18" x2="300" y2="44" strokeDasharray="3 3" />
            <line x1="300" y1="236" x2="300" y2="262" strokeDasharray="3 3" />
          </motion.g>

          {/* Original red & white DEW oval emblem assembly */}
          <motion.g
            initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '300px 140px' }}
          >
            <ellipse cx="300" cy="140" rx="145" ry="86" fill={`url(#${bgId})`} />

            <motion.ellipse
              cx="300"
              cy="140"
              rx="145"
              ry="86"
              fill="none"
              stroke={`url(#${redId})`}
              strokeWidth="8"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.72, delay: 0.12, ease: [0.45, 0, 0.2, 1] }}
            />

            <motion.ellipse
              cx="300"
              cy="140"
              rx="138"
              ry="79"
              fill="none"
              stroke="#fecaca"
              strokeWidth="1.5"
              initial={reduced ? { pathLength: 1, opacity: 0.75 } : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.75 }}
              transition={{ duration: 0.65, delay: 0.34, ease: [0.45, 0, 0.2, 1] }}
            />

            <motion.text
              x="300"
              y="119"
              fill={`url(#${redId})`}
              fontFamily="'Arial Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="62"
              letterSpacing="3"
              textAnchor="middle"
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
            >
              DE
            </motion.text>

            <motion.line
              x1="192"
              y1="134"
              x2="408"
              y2="134"
              stroke={`url(#${redId})`}
              strokeWidth="8"
              strokeLinecap="round"
              initial={reduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '300px 134px' }}
            />

            <motion.polyline
              points="216,134 258,188 300,134 342,188 384,134"
              fill="none"
              stroke={`url(#${redId})`}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.62, delay: 0.68, ease: [0.25, 0.8, 0.25, 1] }}
            />

            {[
              { cx: 258, cy: 156, delay: 0.98 },
              { cx: 342, cy: 156, delay: 1.08 },
              { cx: 300, cy: 194, delay: 1.18 },
            ].map((dot, idx) => (
              <motion.circle
                key={idx}
                cx={dot.cx}
                cy={dot.cy}
                r="6"
                fill={`url(#${redId})`}
                initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, delay: dot.delay, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
              />
            ))}

            {/* Repeating subtle electric-blue specular sweep across the emblem */}
            {!reduced && (
              <g clipPath={`url(#${clipId})`}>
                <motion.rect
                  x="0"
                  y="30"
                  width="110"
                  height="220"
                  fill={`url(#${beamId})`}
                  transform="skewX(-24)"
                  initial={{ x: -120, opacity: 0 }}
                  animate={{ x: 640, opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 1.1,
                    delay: 1.35,
                    repeat: Infinity,
                    repeatDelay: 4.5,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                />
              </g>
            )}
          </motion.g>
        </svg>

        {/* Company Name with Metallic Electric-Blue Light Sweep */}
        <motion.div
          initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mt-2 text-center"
        >
          <p
            className={`font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[0.08em] uppercase ${
              reduced ? 'text-slate-100' : 'dew-title-sweep'
            }`}
          >
            {COMPANY_FACTS.name}
          </p>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-3.5 h-[2px] w-48 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 1.3 }}
            className="mt-3 text-[11px] sm:text-xs font-medium uppercase tracking-[0.24em] text-slate-400"
          >
            MIDC Bhosari, Pune · Est. {COMPANY_FACTS.established} · {COMPANY_FACTS.certification}
          </motion.p>
        </motion.div>

        {isSplash ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: reduced ? 0 : 1.0 }}
            className="mt-10 flex flex-col items-center gap-3"
          >
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] text-blue-300/80">
              Welcome — Opening Your Workspace
            </p>
            {onComplete && (
              <button
                type="button"
                onClick={onComplete}
                className="glass-pill rounded-full px-5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-blue-400/70 transition-colors cursor-pointer"
              >
                Skip intro
              </button>
            )}
          </motion.div>
        ) : (
          <motion.button
            type="button"
            onClick={scrollToCinematicStage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.5 }}
            className="mt-10 glass-pill min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium text-slate-200 hover:text-white hover:border-blue-400/70 transition-colors cursor-pointer"
          >
            <span>Scroll down to explore</span>
            <motion.span
              animate={reduced ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ChevronDown className="w-4 h-4 text-blue-400" />
            </motion.span>
          </motion.button>
        )}
      </motion.div>
    </motion.section>
  );
}
