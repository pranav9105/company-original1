import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type ProcessKey = 'turning' | 'vmc' | 'bar_feeder';

interface ProcessBlueprintGraphicProps {
  process: ProcessKey;
}

export default function ProcessBlueprintGraphic({ process }: ProcessBlueprintGraphicProps) {
  const reduced = Boolean(useReducedMotion());

  if (process === 'turning') {
    return (
      <svg
        viewBox="0 0 640 310"
        className="w-full h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Animated CNC turning schematic"
      >
        <defs>
          <linearGradient id="bpSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Reference blueprint grid hairlines */}
        <g stroke="#1e3a5f" strokeWidth="0.6" opacity="0.55">
          {[60, 120, 180, 240].map((y) => (
            <line key={y} x1="20" y1={y} x2="620" y2={y} />
          ))}
          {[100, 200, 300, 400, 500].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="290" />
          ))}
        </g>

        {/* Spindle centerline axis */}
        <line
          x1="36"
          y1="155"
          x2="590"
          y2="155"
          stroke="#3b82f6"
          strokeWidth="1"
          strokeDasharray="10 5 2 5"
          opacity="0.75"
        />

        {/* Chuck body + jaws */}
        <rect x="68" y="84" width="66" height="142" fill="#0d172a" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="134" y="96" width="22" height="24" fill="#182640" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="134" y="190" width="22" height="24" fill="#182640" stroke="#cbd5e1" strokeWidth="1.2" />
        <line x1="90" y1="84" x2="90" y2="226" stroke="#334155" strokeWidth="1" />
        <line x1="112" y1="84" x2="112" y2="226" stroke="#334155" strokeWidth="1" />

        {/* Rotating stepped shaft workpiece (animated lathe sheen lines) */}
        <rect x="156" y="114" width="142" height="82" fill="url(#bpSilver)" fillOpacity="0.18" stroke="#e2e8f0" strokeWidth="1.6" />
        <rect x="298" y="128" width="124" height="54" fill="url(#bpSilver)" fillOpacity="0.24" stroke="#e2e8f0" strokeWidth="1.6" />
        <rect x="422" y="138" width="68" height="34" fill="url(#bpSilver)" fillOpacity="0.28" stroke="#e2e8f0" strokeWidth="1.6" />

        {/* Animated turned surface motion lines */}
        {!reduced &&
          [130, 148, 166, 182].map((y, idx) => (
            <motion.line
              key={y}
              x1="168"
              y1={y}
              x2="288"
              y2={y}
              stroke="#60a5fa"
              strokeWidth="0.9"
              strokeDasharray="16 20"
              initial={{ strokeDashoffset: 0, opacity: 0.35 }}
              animate={{ strokeDashoffset: idx % 2 === 0 ? -72 : 72, opacity: [0.25, 0.7, 0.25] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
            />
          ))}

        {/* Animated carbide turning tool traversing axial profile */}
        <motion.g
          initial={reduced ? { x: 0, y: 0 } : { x: 118, y: -8 }}
          animate={
            reduced
              ? undefined
              : {
                  x: [118, 0, -2, -2, 118],
                  y: [-8, -8, -22, -22, -8],
                }
          }
          transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <polygon points="354,196 368,214 388,214 366,196" fill="#3b82f6" fillOpacity="0.88" stroke="#bfdbfe" strokeWidth="1.1" />
          <rect x="358" y="214" width="38" height="44" fill="#132038" stroke="#cbd5e1" strokeWidth="1.4" />
          <line x1="358" y1="228" x2="396" y2="228" stroke="#475569" strokeWidth="1" />
        </motion.g>

        {/* Animated engineering dimension lines (symbolic, no fabricated numbers) */}
        <g stroke="#60a5fa" strokeWidth="0.95" opacity="0.85">
          {/* Overall Length extension */}
          <line x1="156" y1="62" x2="156" y2="108" strokeDasharray="3 3" opacity="0.55" />
          <line x1="490" y1="62" x2="490" y2="132" strokeDasharray="3 3" opacity="0.55" />
          <motion.line
            x1="156"
            y1="68"
            x2="490"
            y2="68"
            initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
          <polygon points="156,68 164,65 164,71" fill="#60a5fa" />
          <polygon points="490,68 482,65 482,71" fill="#60a5fa" />

          {/* OD callout */}
          <line x1="518" y1="128" x2="518" y2="182" />
          <polygon points="518,128 515,136 521,136" fill="#60a5fa" />
          <polygon points="518,182 515,174 521,174" fill="#60a5fa" />
        </g>

        <text x="323" y="59" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">
          LENGTH PER DRAWING
        </text>
        <text x="530" y="158" fill="#cbd5e1" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">
          Ø SPEC
        </text>
        <text x="68" y="256" fill="#64748b" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.4">
          CHUCK &amp; SPINDLE AXIS
        </text>
        <text x="415" y="278" fill="#60a5fa" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.4">
          AXIAL TURNING PASS
        </text>
      </svg>
    );
  }

  if (process === 'vmc') {
    return (
      <svg
        viewBox="0 0 640 310"
        className="w-full h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Animated 4-axis VMC machining schematic"
      >
        <g stroke="#1e3a5f" strokeWidth="0.6" opacity="0.55">
          {[60, 120, 180, 240].map((y) => (
            <line key={y} x1="20" y1={y} x2="620" y2={y} />
          ))}
          {[100, 200, 300, 400, 500].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="290" />
          ))}
        </g>

        {/* Machine table & T-slots */}
        <rect x="92" y="226" width="456" height="24" fill="#0d172a" stroke="#94a3b8" strokeWidth="1.5" />
        {[120, 175, 230, 390, 445, 500].map((x) => (
          <rect key={x} x={x} y="226" width="16" height="7" fill="#060b16" stroke="#475569" strokeWidth="0.8" />
        ))}

        {/* 4-axis rotary indexing fixture + flanged workpiece */}
        <rect x="150" y="154" width="42" height="72" fill="#132038" stroke="#94a3b8" strokeWidth="1.4" />
        <rect x="448" y="170" width="34" height="56" fill="#132038" stroke="#94a3b8" strokeWidth="1.4" />

        {/* Central cast/steel workpiece block */}
        <rect x="192" y="160" width="256" height="48" fill="#cbd5e1" fillOpacity="0.16" stroke="#e2e8f0" strokeWidth="1.6" />
        <circle cx="242" cy="184" r="10" fill="#060b16" stroke="#60a5fa" strokeWidth="1.2" />
        <circle cx="320" cy="184" r="14" fill="#060b16" stroke="#60a5fa" strokeWidth="1.4" />
        <circle cx="398" cy="184" r="10" fill="#060b16" stroke="#60a5fa" strokeWidth="1.2" />

        {/* Indexing arc arrows on left rotary head */}
        <motion.path
          d="M 126 144 A 40 40 0 0 0 126 218"
          stroke="#60a5fa"
          strokeWidth="1.3"
          strokeDasharray="5 4"
          initial={reduced ? { opacity: 0.8 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Animated VMC vertical spindle head traversing X-Y/Z pocket */}
        <motion.g
          initial={reduced ? { x: 0, y: 0 } : { x: -78, y: -12 }}
          animate={
            reduced
              ? undefined
              : {
                  x: [-78, 0, 78, 0, -78],
                  y: [-12, 14, -12, 14, -12],
                }
          }
          transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="284" y="34" width="72" height="46" fill="#0d172a" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="302" y="80" width="36" height="24" fill="#182640" stroke="#94a3b8" strokeWidth="1.3" />
          <polygon points="311,104 329,104 325,138 315,138" fill="#3b82f6" fillOpacity="0.82" stroke="#bfdbfe" strokeWidth="1" />
          <line x1="320" y1="22" x2="320" y2="152" stroke="#60a5fa" strokeWidth="0.9" strokeDasharray="4 4" />
        </motion.g>

        {/* Dimension guides */}
        <g stroke="#60a5fa" strokeWidth="0.95" opacity="0.85">
          <line x1="192" y1="274" x2="448" y2="274" />
          <polygon points="192,274 200,271 200,277" fill="#60a5fa" />
          <polygon points="448,274 440,271 440,277" fill="#60a5fa" />
        </g>

        <text x="320" y="292" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">
          FIXTURE DATUM &amp; BOLT PATTERN PER CAD
        </text>
        <text x="64" y="182" fill="#60a5fa" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.8">
          4-AXIS
        </text>
        <text x="415" y="54" fill="#94a3b8" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2">
          VERTICAL SPINDLE
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 310"
      className="w-full h-auto"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Animated bar feeder and Traub turning schematic"
    >
      <g stroke="#1e3a5f" strokeWidth="0.6" opacity="0.55">
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="20" y1={y} x2="620" y2={y} />
        ))}
        {[100, 200, 300, 400, 500].map((x) => (
          <line key={x} x1={x} y1="20" x2={x} y2="290" />
        ))}
      </g>

      {/* Center feed axis */}
      <line x1="28" y1="150" x2="604" y2="150" stroke="#3b82f6" strokeWidth="1" strokeDasharray="10 5" opacity="0.7" />

      {/* Raw bar stock feeding smoothly rightward */}
      <rect x="44" y="128" width="290" height="44" fill="#94a3b8" fillOpacity="0.16" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="334" y="106" width="44" height="88" fill="#0d172a" stroke="#e2e8f0" strokeWidth="1.6" />
      <text x="356" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">
        COLLET
      </text>

      {!reduced &&
        [92, 152, 212, 272].map((x) => (
          <motion.line
            key={x}
            x1={x}
            y1="150"
            x2={x + 26}
            y2="150"
            stroke="#60a5fa"
            strokeWidth="1.6"
            initial={{ x: -16, opacity: 0.25 }}
            animate={{ x: 24, opacity: [0.25, 0.9, 0.25] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
          />
        ))}

      {/* Finished parted bushes exiting neatly in sequence */}
      {[0, 1, 2].map((idx) => (
        <motion.g
          key={idx}
          initial={reduced ? { x: 0, opacity: 1 } : { x: -18, opacity: 0.45 }}
          animate={reduced ? undefined : { x: [0, 18, 0], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 3.4, delay: idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect
            x={414 + idx * 62}
            y="124"
            width="38"
            height="52"
            rx="2"
            fill="#cbd5e1"
            fillOpacity="0.22"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          <rect x={414 + idx * 62} y="140" width="38" height="20" fill="#060b16" stroke="#60a5fa" strokeWidth="1" />
        </motion.g>
      ))}

      {/* Part-off blade */}
      <motion.rect
        x="388"
        y="62"
        width="10"
        height="52"
        fill="#3b82f6"
        fillOpacity="0.85"
        stroke="#bfdbfe"
        strokeWidth="1"
        animate={reduced ? undefined : { y: [0, 32, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <text x="190" y="218" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.3">
        CONTINUOUS BAR FEED
      </text>
      <text x="492" y="218" textAnchor="middle" fill="#60a5fa" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.3">
        FINISHED BUSHES / SLEEVES
      </text>
      <text x="320" y="276" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.1">
        REPEATABLE TURNED GEOMETRY · BATCH SIZE CONFIRMED AT RFQ
      </text>
    </svg>
  );
}
