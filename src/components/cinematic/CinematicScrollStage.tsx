import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, FileText, ChevronDown } from 'lucide-react';
import { MEDIA } from '../../lib/media';
import { IM_BY_ID } from '../../data/indiamartPhotos';
import { COMPANY_FACTS, KEY_VERIFIED_FACTS } from '../../data/verifiedCompanyData';
import type { PageId } from '../../lib/types';

interface CinematicScrollStageProps {
  headline: string;
  subheadline: string;
  onNavigate: (page: PageId) => void;
  onRequestQuoteFor?: (componentName: string) => void;
}

interface CapabilitySpec {
  k: string;
  v?: string;
  tag?: string;
}

interface CapabilityScene {
  id: string;
  label: string;
  title: string;
  ctaLabel: string;
  targetPage: PageId;
  bg: string;
  fg: string;
  fgSurface: 'dark' | 'light';
  thumb: string;
  specs: CapabilitySpec[];
  swatches?: Array<{ color: string; name: string }>;
}

const CAPABILITY_SCENES: CapabilityScene[] = [
  {
    id: 'cnc-turning',
    label: 'CNC Turning',
    title: 'CNC Precision Turned Components',
    ctaLabel: 'Explore CNC & VMC Machining',
    targetPage: 'machining',
    bg: MEDIA.turning,
    fg: IM_BY_ID['im-35'].src,
    fgSurface: IM_BY_ID['im-35'].surface,
    thumb: IM_BY_ID['im-35'].src,
    specs: [
      { k: 'Process', v: 'CNC turning job work & turned housings' },
      { k: 'Quality System', tag: COMPANY_FACTS.certification },
      { k: 'Drawing Compliance', v: 'Manufactured to customer CAD drawings' },
      { k: 'Facility', v: 'MIDC Bhosari, Pune · Est. 1997' },
    ],
  },
  {
    id: 'vmc-machining',
    label: '4-Axis & VMC',
    title: 'VMC Machine Job Works',
    ctaLabel: 'View VMC Machining Scope',
    targetPage: 'machining',
    bg: MEDIA.vmc,
    fg: IM_BY_ID['im-63'].src,
    fgSurface: IM_BY_ID['im-63'].surface,
    thumb: IM_BY_ID['im-63'].src,
    specs: [
      { k: 'Capabilities', v: '4-Axis VMC & standard VMC job work' },
      { k: 'Component Types', v: 'Flanges, manifold blocks & cast housings' },
      { k: 'Quality System', tag: COMPANY_FACTS.certification },
      { k: 'Engagement', v: 'Prototype to repeat production batches' },
    ],
  },
  {
    id: 'automotive-parts',
    label: 'Automotive Parts',
    title: 'Shift Rails & Turned Assemblies',
    ctaLabel: 'Browse Component Catalogue',
    targetPage: 'components',
    bg: MEDIA.parts_studio,
    fg: IM_BY_ID['im-23'].src,
    fgSurface: IM_BY_ID['im-23'].surface,
    thumb: IM_BY_ID['im-23'].src,
    specs: [
      { k: 'Verified Range', v: 'Gear shift rails, speedo adapters & bushes' },
      { k: 'Additional Parts', v: 'Damper pistons, hub sleeves & flanges' },
      { k: 'Drawing Review', v: 'STEP, IGES, DXF, DWG & PDF accepted' },
    ],
  },
  {
    id: 'bar-feeder-traub',
    label: 'Bar Feeder & Traub',
    title: 'High-Repeatability Turned Parts',
    ctaLabel: 'Inspect Machine Infrastructure',
    targetPage: 'infrastructure',
    bg: MEDIA.bar_feeder,
    fg: IM_BY_ID['im-61'].src,
    fgSurface: IM_BY_ID['im-61'].surface,
    thumb: IM_BY_ID['im-61'].src,
    specs: [
      { k: 'Production Setup', v: 'CNC bar feeder & Traub machining' },
      { k: 'Typical Parts', v: 'Standoffs, studs, collars & compact inserts' },
      { k: 'Workforce', v: COMPANY_FACTS.employeeRange },
    ],
  },
  {
    id: 'materials-alloys',
    label: 'Materials & Alloys',
    title: 'MS, SS, Cast Iron, Copper & GI',
    ctaLabel: 'Open Material Library',
    targetPage: 'materials',
    bg: MEDIA.quality,
    fg: IM_BY_ID['im-44'].src,
    fgSurface: IM_BY_ID['im-44'].surface,
    thumb: IM_BY_ID['im-44'].src,
    specs: [
      { k: 'Verified Materials', v: 'Mild Steel, Stainless Steel, Cast Iron, Copper & GI' },
      { k: 'Drawing Spec', v: 'Material grade confirmed against customer drawing' },
      { k: 'Facility', tag: 'MIDC BHOSARI, PUNE' },
    ],
    swatches: [
      { color: '#94a3b8', name: 'Mild Steel' },
      { color: '#e2e8f0', name: 'Stainless Steel' },
      { color: '#475569', name: 'Cast Iron' },
      { color: '#b45309', name: 'Copper' },
      { color: '#64748b', name: 'Galvanized Iron' },
    ],
  },
];

const HERO_FRAMES = [
  { src: MEDIA.facility, label: '01 · Manufacturing Floor' },
  { src: MEDIA.turning, label: '02 · CNC Turning Operation' },
  { src: MEDIA.vmc, label: '03 · 4-Axis & VMC Spindle' },
  { src: MEDIA.parts_studio, label: '04 · Finished Components' },
] as const;

const HERO_VH = 3.0;
const FADE_VH = 0.85;
const STEP_VH = 0.85;
const STEPS = CAPABILITY_SCENES.length - 1;
const MOBILE_BP = 900;

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a || 1), 0, 1);

const OPTIONAL_VIDEO_URL: string =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_HERO_VIDEO_URL === 'string' &&
    import.meta.env.VITE_HERO_VIDEO_URL.trim()) ||
  '';

export default function CinematicScrollStage({
  headline,
  subheadline,
  onNavigate,
}: CinematicScrollStageProps) {
  const trackRef = useRef<HTMLElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const appsLayerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const optRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [onAppsMode, setOnAppsMode] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(!OPTIONAL_VIDEO_URL);
  const [loadPct, setLoadPct] = useState(OPTIONAL_VIDEO_URL ? 0 : 100);
  const [headerOffset, setHeaderOffset] = useState(84);
  const [frameLabel, setFrameLabel] = useState<string>(HERO_FRAMES[0].label);

  // Refs shared with the rAF loop so zero React re-renders happen per scroll frame
  const stateRef = useRef({
    heroTarget: 0,
    scrubP: 0, // 0..1 eased smoothly at 0.115
    seekAt: 0, // seconds eased toward heroTarget * dur
    dur: 6,
    videoAttachedReady: false,
    useVideo: Boolean(OPTIONAL_VIDEO_URL),
    vh: 800,
    lastW: 1200,
    heroLen: 2400,
    fadeLen: 680,
    appsLen: 2720,
    appsStart: 3080,
    stageTop: 0,
    index: 0,
    lastFade: -1,
    lastOnApps: false,
    lastFrameLabelIdx: 0,
    wheelLock: false,
    wheelTimer: 0,
    reducedMotion: false,
    rafId: 0,
    blobUrl: '',
  });

  const centerMobileChip = useCallback((idx: number) => {
    if (typeof window === 'undefined' || window.innerWidth > MOBILE_BP) return;
    const menuEl = menuRef.current;
    const chipEl = optRefs.current[idx];
    if (!menuEl || !chipEl) return;
    const m = menuEl.getBoundingClientRect();
    const a = chipEl.getBoundingClientRect();
    menuEl.scrollBy({
      left: a.left + a.width / 2 - (m.left + m.width / 2),
      behavior: 'smooth',
    });
  }, []);

  const scrollToScene = useCallback((idx: number) => {
    const s = stateRef.current;
    const next = clamp(idx, 0, STEPS);
    const targetTop = s.stageTop + s.appsStart + (next / STEPS) * s.appsLen;
    window.scrollTo({
      top: targetTop,
      behavior: s.reducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  const handleSelectScene = useCallback(
    (idx: number) => {
      const next = clamp(idx, 0, STEPS);
      stateRef.current.index = next;
      setActiveIndex(next);
      centerMobileChip(next);
      scrollToScene(next);
    },
    [centerMobileChip, scrollToScene]
  );

  const goHeroFilm = useCallback(() => {
    const s = stateRef.current;
    window.scrollTo({
      top: s.stageTop,
      behavior: s.reducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  const goExplore = useCallback(() => {
    const s = stateRef.current;
    window.scrollTo({
      top: s.stageTop + s.appsStart,
      behavior: s.reducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  useEffect(() => {
    const s = stateRef.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    s.reducedMotion = mq.matches;
    const onMqChange = (ev: MediaQueryListEvent) => {
      s.reducedMotion = ev.matches;
    };
    mq.addEventListener?.('change', onMqChange);

    const drawBlueprintCanvas = (p: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, w, h);

      // Keep reticle neatly on the right side on wide screens, subtle centered on narrow screens
      const isWide = w / dpr >= 1024;
      const cx = isWide ? w * 0.76 : w * 0.52;
      const cy = isWide ? h * 0.5 : h * 0.44;
      const baseR = Math.min(w, h) * (isWide ? 0.25 : 0.28);

      ctx.save();
      ctx.translate(cx, cy);

      // Outer dashed silver technical ring
      ctx.save();
      ctx.rotate(p * Math.PI * 1.4);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.16)';
      ctx.lineWidth = 1 * dpr;
      ctx.setLineDash([8 * dpr, 10 * dpr]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Graduated spindle degree ticks
      ctx.save();
      ctx.rotate(-p * Math.PI * 0.9);
      const ticks = 48;
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        const major = i % 6 === 0;
        const rIn = baseR * (major ? 0.92 : 0.96);
        const rOut = baseR * (major ? 1.06 : 1.02);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.strokeStyle = major
          ? 'rgba(96, 165, 250, 0.5)'
          : 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = (major ? 1.5 : 0.9) * dpr;
        ctx.stroke();
      }
      ctx.restore();

      // Electric-blue scroll-driven toolpath sweep arc
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, p));
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.75)';
      ctx.lineWidth = 2.4 * dpr;
      ctx.stroke();

      // Inner gear profile ring
      ctx.save();
      ctx.rotate(p * Math.PI * 2.2);
      const teeth = 16;
      ctx.beginPath();
      for (let i = 0; i <= teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? baseR * 0.44 : baseR * 0.37;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)';
      ctx.lineWidth = 1.2 * dpr;
      ctx.stroke();
      ctx.restore();

      // Crosshair axes
      ctx.beginPath();
      ctx.moveTo(-baseR * 1.4, 0);
      ctx.lineTo(baseR * 1.4, 0);
      ctx.moveTo(0, -baseR * 1.4);
      ctx.lineTo(0, baseR * 1.4);
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.lineWidth = 1 * dpr;
      ctx.setLineDash([6 * dpr, 8 * dpr]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving spindle indicator dot on the sweep arc
      const angle = -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, p);
      ctx.beginPath();
      ctx.arc(
        Math.cos(angle) * baseR * 0.78,
        Math.sin(angle) * baseR * 0.78,
        4 * dpr,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = '#93c5fd';
      ctx.fill();

      ctx.restore();
    };

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      drawBlueprintCanvas(s.scrubP);
    };

    const layout = (force: boolean) => {
      const h = Math.max(1, window.innerHeight);
      if (!force && window.innerWidth === s.lastW && Math.abs(h - s.vh) < 120) {
        return;
      }
      s.vh = h;
      s.lastW = window.innerWidth;
      document.documentElement.style.setProperty('--vh', `${h}px`);

      s.heroLen = Math.round(HERO_VH * h);
      s.fadeLen = Math.round(FADE_VH * h);
      s.appsLen = Math.round(STEP_VH * STEPS * h);
      s.appsStart = s.heroLen + s.fadeLen;

      const track = trackRef.current;
      if (track) {
        track.style.height = `${s.appsStart + s.appsLen + h}px`;
        s.stageTop = Math.round(
          track.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0)
        );
      }

      const headerEl = document.querySelector('header');
      if (headerEl) {
        const hh = Math.round(headerEl.getBoundingClientRect().height);
        setHeaderOffset(hh);
      }

      resizeCanvas();
    };

    const updateHeroTarget = () => {
      const track = trackRef.current;
      if (track) {
        s.stageTop = Math.round(
          track.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0)
        );
      }
      const y = Math.max(0, (window.scrollY || window.pageYOffset || 0) - s.stageTop);
      s.heroTarget = clamp(y / (s.heroLen || 1), 0, 1);
    };

    const paintUI = () => {
      const y = Math.max(0, (window.scrollY || window.pageYOffset || 0) - s.stageTop);
      const totalLen = s.appsStart + s.appsLen || 1;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp(y / totalLen, 0, 1)})`;
      }

      const fadeP = range(y, s.heroLen, s.appsStart);
      if (fadeP !== s.lastFade) {
        s.lastFade = fadeP;
        if (heroLayerRef.current) {
          heroLayerRef.current.style.opacity = String(1 - fadeP);
          heroLayerRef.current.style.visibility = fadeP >= 0.999 ? 'hidden' : 'visible';
          heroLayerRef.current.style.pointerEvents = fadeP > 0.5 ? 'none' : 'auto';
        }
        if (appsLayerRef.current) {
          appsLayerRef.current.style.opacity = String(fadeP);
          appsLayerRef.current.style.visibility = fadeP <= 0.001 ? 'hidden' : 'visible';
          appsLayerRef.current.style.pointerEvents = fadeP > 0.5 ? 'auto' : 'none';
        }
      }

      const nextOnApps = fadeP > 0.5;
      if (nextOnApps !== s.lastOnApps) {
        s.lastOnApps = nextOnApps;
        setOnAppsMode(nextOnApps);
      }

      const nextIdx = Math.round(range(y, s.appsStart, s.appsStart + s.appsLen) * STEPS);
      if (Number.isFinite(nextIdx) && nextIdx !== s.index) {
        s.index = nextIdx;
        setActiveIndex(nextIdx);
        centerMobileChip(nextIdx);
      }
    };

    const paintSequenceFrames = (p: number) => {
      const count = HERO_FRAMES.length;
      const scaled = p * (count - 1);
      const activeFloat = clamp(scaled, 0, count - 1);
      const nearestIdx = Math.round(activeFloat);
      if (nearestIdx !== s.lastFrameLabelIdx) {
        s.lastFrameLabelIdx = nearestIdx;
        setFrameLabel(HERO_FRAMES[nearestIdx].label);
      }

      for (let i = 0; i < count; i++) {
        const img = frameRefs.current[i];
        if (!img) continue;
        const dist = Math.abs(activeFloat - i);
        const opacity = clamp(1 - dist, 0, 1);
        const scale = s.reducedMotion ? 1.02 : 1.02 + clamp(p * 0.09, 0, 0.12) + (i - activeFloat) * 0.025;
        const tx = s.reducedMotion ? 0 : (activeFloat - i) * -1.4;
        img.style.opacity = String(opacity * 0.62);
        img.style.transform = `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(2)}%, 0, 0)`;
      }
      drawBlueprintCanvas(p);
    };

    const frame = () => {
      const ease = s.reducedMotion ? 1 : 0.115;
      const pGap = s.heroTarget - s.scrubP;
      if (Math.abs(pGap) > 0.0005) {
        s.scrubP += pGap * ease;
        if (!s.useVideo) {
          paintSequenceFrames(s.scrubP);
        }
      }

      // Video all-intra scrubbing path (active when VITE_HERO_VIDEO_URL is provided)
      const video = videoRef.current;
      if (s.useVideo && s.videoAttachedReady && video && s.dur > 0) {
        const gap = s.heroTarget * s.dur - s.seekAt;
        if (Math.abs(gap) > 0.0008) {
          s.seekAt += gap * ease;
          if (video.readyState >= 2 && !video.seeking) {
            try {
              video.currentTime = s.seekAt;
            } catch {
              // ignore transient seek rejection
            }
          }
        }
        drawBlueprintCanvas(s.scrubP);
      }

      paintUI();
      s.rafId = window.requestAnimationFrame(frame);
    };

    // Optional all-intra MP4 blob preloader (mirrors build brief mechanics exactly)
    let abortCtrl: AbortController | null = null;
    let bailTimer = 0;
    let safetyStartTimer = 0;
    let attached = false;
    let started = false;

    const finishVideoStart = (ok: boolean) => {
      if (started) return;
      started = true;
      s.videoAttachedReady = ok;
      if (!ok) {
        s.useVideo = false;
        setVideoFailed(true);
      } else {
        setVideoReady(true);
      }
      setLoadPct(100);
    };

    const attachVideo = (src: string) => {
      const video = videoRef.current;
      if (attached || !video) return;
      attached = true;
      video.pause();
      video.muted = true;

      const onMeta = () => {
        s.dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6;
        s.seekAt = s.heroTarget * s.dur;
        try {
          video.currentTime = s.seekAt;
        } catch {
          // ignore
        }
      };
      const onReady = () => finishVideoStart(true);
      const onError = () => finishVideoStart(false);

      video.addEventListener('loadedmetadata', onMeta, { once: true });
      video.addEventListener('loadeddata', onReady, { once: true });
      video.addEventListener('canplaythrough', onReady, { once: true });
      video.addEventListener('error', onError, { once: true });

      video.src = src;
      video.load();
      safetyStartTimer = window.setTimeout(() => finishVideoStart(video.readyState >= 2), 12000);
    };

    const unlockVideo = () => {
      const video = videoRef.current;
      if (!video || !s.useVideo) return;
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => video.pause()).catch(() => {});
      } else {
        video.pause();
      }
    };

    if (OPTIONAL_VIDEO_URL) {
      abortCtrl = 'AbortController' in window ? new AbortController() : null;
      bailTimer = window.setTimeout(() => {
        if (attached) return;
        abortCtrl?.abort();
        setLoadPct(100);
        attachVideo(OPTIONAL_VIDEO_URL);
      }, 15000);

      fetch(OPTIONAL_VIDEO_URL, abortCtrl ? { signal: abortCtrl.signal } : undefined)
        .then(async (res) => {
          if (!res.ok || !res.body) throw new Error('stream unavailable');
          const total = Number(res.headers.get('content-length') || 0);
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let got = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              got += value.length;
              const pct = total
                ? Math.round((got / total) * 100)
                : Math.min(95, Math.round((got / 6.5e6) * 100));
              setLoadPct(pct);
            }
          }
          return new Blob(chunks as BlobPart[], { type: 'video/mp4' });
        })
        .then((blob) => {
          window.clearTimeout(bailTimer);
          s.blobUrl = URL.createObjectURL(blob);
          setLoadPct(100);
          attachVideo(s.blobUrl);
        })
        .catch(() => {
          window.clearTimeout(bailTimer);
          setLoadPct(100);
          attachVideo(OPTIONAL_VIDEO_URL);
        });

      (['touchstart', 'pointerdown', 'wheel', 'keydown'] as const).forEach((ev) => {
        window.addEventListener(ev, unlockVideo, { once: true, passive: true });
      });
    }

    // Wheel & touch step-snapping inside the capability showcase zone (edge release intact)
    const inAppsZone = () => {
      const y = (window.scrollY || window.pageYOffset || 0) - s.stageTop;
      return y >= s.appsStart - 2 && y <= s.appsStart + s.appsLen + 2;
    };

    const onWheel = (e: WheelEvent) => {
      if (!inAppsZone() || s.wheelLock) return;
      if (Math.abs(e.deltaY) < 12) return;
      const down = e.deltaY > 0;
      if ((down && s.index >= STEPS) || (!down && s.index <= 0)) {
        return; // release cleanly into top hero or below-the-fold sections
      }
      e.preventDefault();
      s.wheelLock = true;
      const target = clamp(s.index + (down ? 1 : -1), 0, STEPS);
      s.index = target;
      setActiveIndex(target);
      centerMobileChip(target);
      scrollToScene(target);
      s.wheelTimer = window.setTimeout(() => {
        s.wheelLock = false;
      }, 620);
    };

    let touchStartY = 0;
    let touchStartX = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
      touchStartX = e.touches[0]?.clientX ?? 0;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!inAppsZone()) return;
      const endY = e.changedTouches[0]?.clientY ?? 0;
      const endX = e.changedTouches[0]?.clientX ?? 0;
      const dy = touchStartY - endY;
      const dx = Math.abs(touchStartX - endX);
      if (Math.abs(dy) < 40 || dx > 60) return;
      const down = dy > 0;
      if ((down && s.index >= STEPS) || (!down && s.index <= 0)) return;
      const target = clamp(s.index + (down ? 1 : -1), 0, STEPS);
      s.index = target;
      setActiveIndex(target);
      centerMobileChip(target);
      scrollToScene(target);
    };

    const onScroll = () => updateHeroTarget();
    const onResize = () => {
      layout(false);
      updateHeroTarget();
    };
    const onOrient = () => {
      layout(true);
      updateHeroTarget();
    };
    const onVis = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(s.rafId);
      } else {
        s.rafId = window.requestAnimationFrame(frame);
      }
    };

    // Bootstrap in exact order
    layout(true);
    updateHeroTarget();
    s.scrubP = s.heroTarget;
    paintSequenceFrames(s.scrubP);
    paintUI();
    s.rafId = window.requestAnimationFrame(frame);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.cancelAnimationFrame(s.rafId);
      window.clearTimeout(bailTimer);
      window.clearTimeout(safetyStartTimer);
      window.clearTimeout(s.wheelTimer);
      abortCtrl?.abort();
      if (s.blobUrl) URL.revokeObjectURL(s.blobUrl);
      mq.removeEventListener?.('change', onMqChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [centerMobileChip, scrollToScene]);

  const activeScene = CAPABILITY_SCENES[activeIndex] || CAPABILITY_SCENES[0];

  return (
    <section
      id="cinematic-stage"
      ref={trackRef}
      className="relative w-full bg-[#060b16] border-b border-slate-800/80"
      aria-label="Desai Engineering Works interactive showcase"
    >
      {/* Sticky full-viewport stage (releases naturally into the rest of HomePage after Scene 4) */}
      <div
        className="sticky top-0 w-full overflow-hidden bg-[#060b16]"
        style={{ height: 'var(--vh, 100vh)' }}
      >
        {/* Scroll progress hairline right beneath the sticky header */}
        <div
          className="absolute left-0 right-0 z-30 h-[2px] bg-slate-800/50 pointer-events-none"
          style={{ top: `${headerOffset}px` }}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full bg-gradient-to-r from-blue-600 via-sky-400 to-slate-200 origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Floating glassmorphism segmented pill: Hero Film / Explore */}
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3 w-full flex justify-center"
          style={{ top: `${headerOffset + 12}px` }}
        >
          <div
            className="glass-pill pointer-events-auto inline-flex items-center gap-1 rounded-full p-1"
            role="tablist"
            aria-label="Showcase mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!onAppsMode}
              onClick={goHeroFilm}
              className={`min-h-[38px] sm:min-h-[40px] px-4 sm:px-5 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                !onAppsMode
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/60'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Hero Stage
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={onAppsMode}
              onClick={goExplore}
              className={`min-h-[38px] sm:min-h-[40px] px-4 sm:px-5 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onAppsMode
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/60'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Explore Capabilities
            </button>
          </div>
        </div>

        {/* LAYER 1: HERO (isolation: isolate required for mix-blend-mode: screen on video) */}
        <div
          ref={heroLayerRef}
          className="absolute inset-0 bg-[#060b16] will-change-[opacity]"
          style={{ isolation: 'isolate' }}
        >
          {/* Copy & CTAs behind screen-blended video layer order OR crisp above sequence fallback */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {HERO_FRAMES.map((frame, i) => (
              <img
                key={frame.label}
                ref={(el) => {
                  frameRefs.current[i] = el;
                }}
                src={frame.src}
                alt={frame.label}
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover will-change-[transform,opacity]"
                style={{ opacity: i === 0 ? 0.56 : 0 }}
              />
            ))}

            {/* Optional all-intra MP4 scrubbed by scroll position */}
            {OPTIONAL_VIDEO_URL && !videoFailed && (
              <video
                ref={videoRef}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                poster={MEDIA.facility}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 will-change-transform ${
                  videoReady ? 'opacity-90' : 'opacity-0'
                }`}
                style={{
                  mixBlendMode: 'screen',
                  transform: 'translateZ(0)',
                }}
              />
            )}

            {/* Measured navy contrast scrims for WCAG AA legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#060b16]/95 via-[#060b16]/76 to-[#060b16]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060b16] via-transparent to-[#060b16]/70" />
            <div className="absolute inset-0 bg-blueprint-grid opacity-35" />

            {/* Live scroll-linked engineering blueprint reticle canvas */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-90"
            />
          </div>

          {/* Foreground Hero Copy & Verified Key Facts */}
          <div
            className="relative h-full max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-between pb-6 sm:pb-10"
            style={{ paddingTop: `${headerOffset + 76}px` }}
          >
            <div className="max-w-3xl my-auto">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-blue-400 mb-3 sm:mb-4">
                Desai Engineering Works · MIDC Bhosari, Pune · Est. {COMPANY_FACTS.established}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[60px] font-bold text-metallic leading-[1.04] tracking-tight text-balance">
                {headline}
              </h1>
              <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {subheadline}
              </p>

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('rfq')}
                  className="min-h-[44px] inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold px-5 sm:px-6 py-3 rounded-lg transition-colors cursor-pointer shadow-lg shadow-blue-950/60"
                >
                  Submit RFQ &amp; Drawing
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goExplore}
                  className="min-h-[44px] inline-flex items-center gap-2 glass-pill hover:border-blue-400/60 text-slate-100 hover:text-white text-xs sm:text-sm font-semibold px-5 sm:px-6 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  Explore Capabilities
                </button>
                <a
                  href="/api/brochure"
                  className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-blue-300 px-2 py-2 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  PDF Brochure
                </a>
              </div>
            </div>

            {/* Bottom Verified Facts Bar + Scroll Scrub Cue */}
            <div className="space-y-4">
              <div className="glass-panel rounded-xl px-4 sm:px-6 py-3.5 sm:py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {KEY_VERIFIED_FACTS.map((item) => (
                  <div key={item.label}>
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-slate-400">
                      {item.label}
                    </p>
                    <p className="font-display font-tech text-base sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span className="font-tech tracking-wider text-slate-300/90">
                  {OPTIONAL_VIDEO_URL && loadPct < 100
                    ? `LOADING ${loadPct}%`
                    : frameLabel}
                </span>
                <button
                  type="button"
                  onClick={goExplore}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <span>Scroll to explore</span>
                  <ChevronDown className="w-3.5 h-3.5 text-blue-400" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 2: 5-SCENE CROSSFADING CAPABILITY SHOWCASE */}
        <div
          ref={appsLayerRef}
          className="absolute inset-0 bg-[#050913] will-change-[opacity]"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          {CAPABILITY_SCENES.map((scene, i) => {
            const isOn = i === activeIndex;
            return (
              <div
                key={scene.id}
                className={`cinematic-scene ${isOn ? 'is-on' : ''}`}
                aria-hidden={!isOn}
              >
                {/* Blurred ambient backdrop matching scene palette */}
                <img src={scene.bg} alt="" className="cinematic-scene-bg" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#060b16]/82 via-[#060b16]/46 to-[#060b16]/90" />
                <div className="absolute inset-0 bg-blueprint-fine opacity-25" />

                {/* Crisp aspect-preserving product / machining visual centered on stage */}
                <div
                  className="absolute inset-0 z-[2] flex items-center justify-center px-6 sm:px-12 pointer-events-none"
                  style={{
                    paddingTop: `${headerOffset + 70}px`,
                    paddingBottom: '120px',
                  }}
                >
                  <div
                    className={`relative w-full max-w-[560px] aspect-[4/3] overflow-hidden rounded-xl border border-slate-300/20 shadow-2xl shadow-black/60 flex items-center justify-center ${
                      scene.fgSurface === 'light'
                        ? 'bg-slate-100/95 p-4'
                        : 'bg-[#08101f]/90'
                    }`}
                  >
                    <img
                      src={scene.fg}
                      alt={scene.title}
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {/* 3-Column Glassmorphism UI Grid */}
          <div
            className="cinematic-apps-ui"
            style={{ paddingTop: `${headerOffset + 72}px` }}
          >
            {/* Left Desktop Expanding-Thumbnail Menu / Mobile Horizontal Snap-Scroll Row */}
            <div
              ref={menuRef}
              className="cinematic-menu glass-panel"
              role="tablist"
              aria-label="Manufacturing capability scenes"
            >
              {CAPABILITY_SCENES.map((scene, i) => {
                const isOn = i === activeIndex;
                return (
                  <button
                    key={scene.id}
                    ref={(el) => {
                      optRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    onClick={() => handleSelectScene(i)}
                    className={`cinematic-opt ${isOn ? 'is-on' : ''}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span>{scene.label}</span>
                      <span className="font-tech text-[10px] text-blue-400/80 tabular-nums">
                        0{i + 1}
                      </span>
                    </span>
                    <img
                      src={scene.thumb}
                      alt=""
                      decoding="async"
                      className={`cinematic-opt-thumb ${
                        scene.fgSurface === 'light' ? 'bg-slate-100 object-contain p-1' : ''
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Center Pulsing Hotspot Reticle (desktop only) */}
            <div className="cinematic-hotspot" aria-hidden="true">
              <span className="hotspot-ring absolute inset-0 rounded-full border border-sky-400/75" />
              <span className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(96,165,250,0.95)]" />
            </div>

            {/* Right Glassmorphism Specification Card */}
            <article className="cinematic-card glass-card">
              <p className="font-tech text-[10px] uppercase tracking-[0.18em] text-blue-400 mb-2 tabular-nums">
                Scene 0{activeIndex + 1} / 0{CAPABILITY_SCENES.length}
              </p>
              <h2 className="font-display text-2xl sm:text-[30px] font-bold text-white leading-[1.08] tracking-tight mb-5">
                {activeScene.title}
              </h2>

              <div className="space-y-3.5">
                {activeScene.specs.map((spec) => (
                  <div key={spec.k} className="flex items-start gap-2.5">
                    <span className="block w-[3px] h-3.5 mt-1 bg-blue-500 rounded-full shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-0.5">
                        {spec.k}
                      </p>
                      {spec.tag ? (
                        <span className="inline-block bg-blue-600/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded">
                          {spec.tag}
                        </span>
                      ) : (
                        <p className="text-[13.5px] sm:text-[14.5px] font-medium text-slate-100 leading-snug">
                          {spec.v}
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                {activeScene.swatches && (
                  <div className="flex items-start gap-2.5 pt-1">
                    <span className="block w-[3px] h-3.5 mt-1 bg-sky-400 rounded-full shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                        Supplied In
                      </p>
                      <div className="flex items-center gap-2">
                        {activeScene.swatches.map((sw) => (
                          <span
                            key={sw.name}
                            title={sw.name}
                            className="w-4.5 h-4.5 rounded-full border border-white/35 block"
                            style={{ backgroundColor: sw.color }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          </div>

          {/* Floating Bottom Action Pill navigating to corresponding full page */}
          <button
            type="button"
            onClick={() => onNavigate(activeScene.targetPage)}
            className="glass-pill absolute left-1/2 -translate-x-1/2 z-[6] min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-slate-100 hover:text-white hover:border-blue-400/70 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
            style={{ bottom: 'calc(14px + var(--safe-bottom))' }}
          >
            <span>{activeScene.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
          </button>
        </div>
      </div>
    </section>
  );
}
