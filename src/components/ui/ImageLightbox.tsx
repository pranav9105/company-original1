import React, { useEffect, useState, useRef } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ImPhoto } from '../../data/indiamartPhotos';

interface ImageLightboxProps {
  photos: ImPhoto[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex?: (nextIndex: number) => void;
}

export default function ImageLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  const photo = photos[activeIndex];
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; ox: number; oy: number }>({
    active: false,
    startX: 0,
    startY: 0,
    ox: 0,
    oy: 0,
  });

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [activeIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3.5, +(z + 0.5).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)));
      if (e.key === '0') {
        setZoom(1);
        setOffset({ x: 0, y: 0 });
      }
      if (onChangeIndex && photos.length > 1) {
        if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % photos.length);
        if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, onChangeIndex, onClose, photos.length]);

  if (!photo) return null;

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(3.5, Math.max(1, +(prev + delta).toFixed(2)));
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.35 : -0.35);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    setOffset({
      x: dragRef.current.ox + (e.clientX - dragRef.current.startX),
      y: dragRef.current.oy + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const canNav = Boolean(onChangeIndex && photos.length > 1);

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#030711]/95 backdrop-blur-sm flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-[#060c19]/95 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-400">
            {photo.category}
            {photos.length > 1 && ` · ${activeIndex + 1} / ${photos.length}`}
          </p>
          <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
            {photo.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => adjustZoom(-0.5)}
            disabled={zoom <= 1}
            className="p-2 border border-slate-700 text-slate-200 hover:border-blue-400 hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-tech text-xs text-slate-300 w-11 text-center select-none">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => adjustZoom(0.5)}
            disabled={zoom >= 3.5}
            className="p-2 border border-slate-700 text-slate-200 hover:border-blue-400 hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            disabled={zoom === 1 && offset.x === 0 && offset.y === 0}
            className="p-2 border border-slate-700 text-slate-200 hover:border-blue-400 hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
            aria-label="Reset zoom"
            title="Reset zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="ml-2 p-2 bg-slate-800 hover:bg-blue-600 text-white transition-colors cursor-pointer"
            aria-label="Close fullscreen preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Zoomable Stage */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8 select-none"
        onClick={onClose}
        onWheel={handleWheel}
      >
        {canNav && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex!((activeIndex - 1 + photos.length) % photos.length);
            }}
            className="absolute left-3 sm:left-6 z-10 p-2.5 sm:p-3 bg-[#081020]/90 border border-slate-700 text-slate-200 hover:border-blue-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`relative max-w-full max-h-full flex items-center justify-center overflow-hidden border border-slate-800 ${
            photo.surface === 'light' ? 'bg-slate-100' : 'bg-[#070d19]'
          }`}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={() => (zoom > 1 ? resetView() : adjustZoom(1))}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ cursor: zoom > 1 ? 'grab' : 'zoom-in' }}
        >
          <img
            src={photo.src}
            alt={photo.title}
            draggable={false}
            className="max-h-[70vh] max-w-[86vw] w-auto h-auto object-contain transition-transform duration-150 ease-out"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
          />
        </div>

        {canNav && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex!((activeIndex + 1) % photos.length);
            }}
            className="absolute right-3 sm:right-6 z-10 p-2.5 sm:p-3 bg-[#081020]/90 border border-slate-700 text-slate-200 hover:border-blue-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption Bar */}
      <div
        className="px-4 sm:px-6 py-3.5 border-t border-slate-800 bg-[#060c19]/95 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-sm text-slate-300">{photo.caption}</p>
        <p className="text-[11px] font-tech text-slate-400 shrink-0">
          {photo.width}×{photo.height}px · Scroll or double-click to zoom
        </p>
      </div>
    </div>
  );
}
