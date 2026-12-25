import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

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
      initial={reduced ? { opacity: 0.45, x: 0 } : { opacity: 0, x: initialXOffset }}
      animate={{ opacity: 0.9, x: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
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
          fillOpacity="0.88"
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

interface DewLogoRevealProps {
  onComplete: () => void;
}

export default function DewLogoReveal({ onComplete }: DewLogoRevealProps) {
  const reduced = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const durationMs = reduced ? 900 : 2450;
    const exitTimer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);
    return () => window.clearTimeout(exitTimer);
  }, [reduced]);

  const dismiss = () => setVisible(false);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="dew-logo-reveal"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] bg-[#050912] flex flex-col items-center justify-center overflow-hidden px-6 select-none cursor-pointer"
          role="dialog"
          aria-label="Desai Engineering Works loading animation"
        >
          {/* Subtle architectural grid & radial electric blue vignette */}
          <div className="absolute inset-0 bg-blueprint-grid opacity-35 pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(37, 99, 235, 0.16) 0%, rgba(6, 11, 22, 0.08) 42%, rgba(5, 9, 18, 0.96) 78%)',
            }}
          />

          {/* Main Emblem + Meshing Precision Gears Assembly */}
          <div className="relative w-full max-w-[540px] flex flex-col items-center">
            <svg
              viewBox="0 0 600 280"
              className="w-full h-auto overflow-visible"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="revealWhiteBg" cx="45%" cy="40%" r="65%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="85%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#e2e8f0" />
                </radialGradient>
                <linearGradient id="revealRed" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e01822" />
                  <stop offset="100%" stopColor="#b80c14" />
                </linearGradient>
                <clipPath id="revealEmblemClip">
                  <ellipse cx="300" cy="140" rx="142" ry="83" />
                </clipPath>
                <linearGradient id="sweepBeam" x1="0%" y1="0%" x2="100%" y2="0%">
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
                duration={9}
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
                duration={9}
                strokeColor="#94a3b8"
                accentColor="#3b82f6"
                initialXOffset={42}
                reduced={reduced}
              />
              {/* Smaller top-right secondary pinion */}
              <PrecisionGear
                cx={410}
                cy={62}
                teeth={12}
                outerR={34}
                rootR={26}
                boreR={8}
                direction={1}
                duration={6}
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

              {/* Central authentic original red & white DEW oval emblem assembly */}
              <motion.g
                initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '300px 140px' }}
              >
                {/* Original white oval background */}
                <ellipse cx="300" cy="140" rx="145" ry="86" fill="url(#revealWhiteBg)" />

                {/* Original red outer bezel draws itself */}
                <motion.ellipse
                  cx="300"
                  cy="140"
                  rx="145"
                  ry="86"
                  fill="none"
                  stroke="url(#revealRed)"
                  strokeWidth="8"
                  initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.72, delay: 0.12, ease: [0.45, 0, 0.2, 1] }}
                />

                {/* Original subtle inner accent ring locks in */}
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

                {/* Authentic red DE letters settle cleanly */}
                <motion.text
                  x="300"
                  y="119"
                  fill="url(#revealRed)"
                  fontFamily="'Arial Black', 'Impact', sans-serif"
                  fontWeight="900"
                  fontSize="62"
                  letterSpacing="3"
                  textAnchor="middle"
                  initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
                >
                  DE
                </motion.text>

                {/* Original red crossbar extends outward */}
                <motion.line
                  x1="192"
                  y1="134"
                  x2="408"
                  y2="134"
                  stroke="url(#revealRed)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={reduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.42, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: '300px 134px' }}
                />

                {/* Authentic red stylized W polyline draws stroke-by-stroke */}
                <motion.polyline
                  points="216,134 258,188 300,134 342,188 384,134"
                  fill="none"
                  stroke="url(#revealRed)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.62, delay: 0.72, ease: [0.25, 0.8, 0.25, 1] }}
                />

                {/* Three characteristic red DEW dots seat sequentially */}
                {[
                  { cx: 258, cy: 156, delay: 1.05 },
                  { cx: 342, cy: 156, delay: 1.15 },
                  { cx: 300, cy: 194, delay: 1.25 },
                ].map((dot, idx) => (
                  <motion.circle
                    key={idx}
                    cx={dot.cx}
                    cy={dot.cy}
                    r="6"
                    fill="url(#revealRed)"
                    initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.28, delay: dot.delay, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
                  />
                ))}

                {/* Subtle electric blue light sweep across emblem */}
                {!reduced && (
                  <g clipPath="url(#revealEmblemClip)">
                    <motion.rect
                      x="0"
                      y="30"
                      width="110"
                      height="220"
                      fill="url(#sweepBeam)"
                      transform="skewX(-24)"
                      initial={{ x: -120, opacity: 0 }}
                      animate={{ x: 640, opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 0.95, delay: 1.42, ease: [0.4, 0, 0.2, 1] }}
                    />
                  </g>
                )}
              </motion.g>
            </svg>

            {/* Company Name with Electric Blue Light Sweep */}
            <motion.div
              initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.98, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 text-center"
            >
              <h2
                className={`font-display text-2xl sm:text-4xl font-extrabold tracking-[0.09em] uppercase ${
                  reduced ? 'text-slate-100' : 'dew-title-sweep'
                }`}
              >
                Desai Engineering Works
              </h2>

              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.55, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-3.5 h-[2px] w-44 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
              />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 1.42 }}
                className="mt-3 text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-slate-400"
              >
                MIDC Bhosari, Pune · Est. 1997
              </motion.p>
            </motion.div>

            {/* Subtle loading progress hairline */}
            <div className="mt-9 w-44 h-[1.5px] bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduced ? 0.7 : 2.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full bg-gradient-to-r from-blue-600 via-blue-400 to-slate-200"
              />
            </div>
          </div>

          <span className="sr-only">Click anywhere to skip intro</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
