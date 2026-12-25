import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import type { CertificationBannerConfig } from '../../lib/types';

interface CertificationBannerProps {
  config?: CertificationBannerConfig | null;
  /** Preview mode is used exclusively inside the Admin Dashboard draft editor. */
  previewMode?: boolean;
}

/**
 * Top industrial certification strip rendered above the main navigation bar.
 * Stays hidden on the public website until an administrator confirms valid
 * certificate authorization and enters a verifiable certificate number.
 * Uses neutral typography and a ShieldCheck graphic (no unauthorized third-party logos).
 */
export default function CertificationBanner({
  config,
  previewMode = false,
}: CertificationBannerProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!config) return null;

  const isVerifiedForPublic =
    Boolean(config.published) &&
    Boolean(config.authorizedByBody) &&
    Boolean(config.certificateNumber?.trim());

  if (!previewMode && !isVerifiedForPublic) {
    return null;
  }

  const bodyText = config.bodyName?.trim() || 'CERTIFICATION BODY';
  const labelText = config.label?.trim() || 'ISO CERTIFIED';
  const standardText = config.standard?.trim();
  const certNo = config.certificateNumber?.trim();
  const hasValidUrl =
    Boolean(config.verifyUrl?.trim()) && /^https?:\/\/[^\s]+$/i.test(config.verifyUrl.trim());

  const content = (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 min-h-[38px] py-1.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1">
      {/* Left: Shield / Checkmark + Brand Typography */}
      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-sm border border-slate-400/50 bg-gradient-to-br from-slate-200/20 via-slate-400/10 to-blue-500/20 text-slate-100 shrink-0"
          aria-hidden="true"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
        </span>

        <span className="font-display text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-slate-100 whitespace-nowrap">
          {bodyText}
        </span>

        <span className="h-3.5 w-px bg-slate-500/60" aria-hidden="true" />

        {/* Metallic Silver & Navy ISO Certification Badge */}
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-slate-300/45 bg-gradient-to-r from-[#0e1b33] via-[#1c2f4f] to-[#0e1b33] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase whitespace-nowrap">
          <span className="bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            {labelText}
          </span>
        </span>

        {standardText && (
          <span className="hidden md:inline text-[11px] font-tech tracking-[0.08em] text-slate-300 whitespace-nowrap">
            {standardText}
          </span>
        )}
      </div>

      {/* Right: Certificate ID / Validity / Optional Verification Link */}
      <div className="flex items-center gap-3 text-[10px] sm:text-[11px] text-slate-300 font-tech tracking-[0.06em]">
        {certNo ? (
          <span className="whitespace-nowrap">
            Cert. No.: <strong className="text-slate-100 font-semibold">{certNo}</strong>
          </span>
        ) : (
          previewMode && (
            <span className="text-amber-300/90 whitespace-nowrap">
              Pending certificate verification
            </span>
          )
        )}

        {config.validUntil?.trim() && (
          <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
            Valid until {config.validUntil.trim()}
          </span>
        )}

        {!previewMode && hasValidUrl && (
          <a
            href={config.verifyUrl.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <span>Verify</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );

  if (previewMode || prefersReducedMotion) {
    return (
      <div
        role="region"
        aria-label={previewMode ? 'Draft certification banner preview' : 'Quality certification'}
        className="relative w-full bg-gradient-to-r from-[#071020] via-[#0d1c36] to-[#071020] border-b border-slate-500/35 overflow-hidden"
      >
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300/60 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        {content}
      </div>
    );
  }

  return (
    <motion.div
      role="region"
      aria-label="Quality certification"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full bg-gradient-to-r from-[#071020] via-[#0d1c36] to-[#071020] border-b border-slate-500/35 overflow-hidden"
    >
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300/60 to-transparent pointer-events-none"
        aria-hidden="true"
      />
      {content}
    </motion.div>
  );
}
