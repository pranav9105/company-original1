import React from 'react';

interface DewLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'flat' | 'badge3d';
}

export default function DewLogo({ className = '', size = 'md', variant = 'flat' }: DewLogoProps) {
  const sizeMap = {
    sm: 'w-10 h-7',
    md: 'w-14 h-9',
    lg: 'w-20 h-13',
    xl: 'w-28 h-18',
  };

  if (variant === 'badge3d') {
    return (
      <div className={`relative inline-flex items-center justify-center select-none transition-transform duration-300 ease-out group-hover:scale-[1.04] hover:scale-[1.04] ${sizeMap[size]} ${className}`}>
        <svg
          viewBox="0 0 340 230"
          className="w-full h-full block drop-shadow-md"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Desai Engineering Works logo"
        >
          <defs>
            <linearGradient id="dew3dSide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#b80f16" />
              <stop offset="100%" stopColor="#7f070c" />
            </linearGradient>
            <linearGradient id="dewRedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dc141d" />
              <stop offset="100%" stopColor="#b80c14" />
            </linearGradient>
          </defs>

          <ellipse cx="170" cy="132" rx="146" ry="86" fill="url(#dew3dSide)" />
          <ellipse
            cx="170"
            cy="116"
            rx="146"
            ry="86"
            fill="#ffffff"
            stroke="url(#dewRedGradient)"
            strokeWidth="7"
          />
          <ellipse
            cx="170"
            cy="116"
            rx="140"
            ry="81"
            fill="none"
            stroke="#fecaca"
            strokeWidth="1.5"
            opacity="0.7"
          />

          <g fill="url(#dewRedGradient)">
            <text
              x="170"
              y="96"
              fontFamily="'Arial Black', 'Impact', sans-serif"
              fontWeight="900"
              fontSize="60"
              letterSpacing="3"
              textAnchor="middle"
            >
              DE
            </text>
          </g>

          <g stroke="url(#dewRedGradient)" strokeLinecap="round" strokeLinejoin="round">
            <line x1="60" y1="110" x2="280" y2="110" strokeWidth="8" />
            <polyline
              points="84,110 126,162 170,110 214,162 256,110"
              fill="none"
              strokeWidth="12"
            />
          </g>

          <circle cx="126" cy="132" r="6" fill="url(#dewRedGradient)" />
          <circle cx="214" cy="132" r="6" fill="url(#dewRedGradient)" />
          <circle cx="170" cy="168" r="6" fill="url(#dewRedGradient)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-300 ease-out group-hover:scale-[1.05] ${sizeMap[size]} ${className}`}
    >
      <svg
        viewBox="0 0 320 200"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Desai Engineering Works logo"
      >
        <defs>
          <linearGradient id="dewRedFlat" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e01822" />
            <stop offset="100%" stopColor="#b90d15" />
          </linearGradient>
          <clipPath id="dewFlatClip">
            <ellipse cx="160" cy="100" rx="142" ry="83" />
          </clipPath>
        </defs>

        <ellipse
          cx="160"
          cy="100"
          rx="145"
          ry="86"
          fill="#ffffff"
          stroke="url(#dewRedFlat)"
          strokeWidth="8"
        />

        <ellipse
          cx="160"
          cy="100"
          rx="138"
          ry="79"
          fill="none"
          stroke="#fee2e2"
          strokeWidth="1.5"
        />

        <g fill="url(#dewRedFlat)">
          <text
            x="160"
            y="79"
            fontFamily="'Arial Black', 'Impact', sans-serif"
            fontWeight="900"
            fontSize="62"
            letterSpacing="3"
            textAnchor="middle"
          >
            DE
          </text>
        </g>

        <g stroke="url(#dewRedFlat)" strokeLinecap="round" strokeLinejoin="round">
          <line x1="52" y1="94" x2="268" y2="94" strokeWidth="8" />
          <polyline
            points="76,94 118,148 160,94 202,148 244,94"
            fill="none"
            strokeWidth="12"
          />
        </g>

        <circle cx="118" cy="116" r="6" fill="url(#dewRedFlat)" />
        <circle cx="202" cy="116" r="6" fill="url(#dewRedFlat)" />
        <circle cx="160" cy="154" r="6" fill="url(#dewRedFlat)" />

        {/* Subtle lightweight metallic silver-blue light sheen on hover */}
        <g clipPath="url(#dewFlatClip)" className="pointer-events-none">
          <defs>
            <linearGradient id="dewNavSheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(59,130,246,0)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0.58)" />
              <stop offset="72%" stopColor="rgba(96,165,250,0.3)" />
              <stop offset="100%" stopColor="rgba(59,130,246,0)" />
            </linearGradient>
          </defs>
          <rect
            x="-140"
            y="-40"
            width="86"
            height="280"
            fill="url(#dewNavSheen)"
            transform="skewX(-24)"
            className="dew-emblem-sweep"
          />
        </g>
      </svg>
    </div>
  );
}
