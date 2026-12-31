import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  animate,
  motion,
  PanInfo,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface ViewerImageItem {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

interface LuxuryImageViewerProps {
  images: ViewerImageItem[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
}

/**
 * Cinema-grade Apple Photos-inspired fullscreen image viewer.
 * Features spring blur-to-sharp entrance, velocity-preserving swipe dismiss,
 * RTL-aware gallery navigation, keyboard shortcuts, and 1.85x zoom toggle.
 */
export const LuxuryImageViewer: React.FC<LuxuryImageViewerProps> = ({
  images,
  initialIndex = 0,
  open,
  onClose,
}) => {
  const { language, dir, registerBackHandler } = useBooking();
  const prefersReduced = useReducedMotion();

  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  const dragY = useMotionValue(0);
  const backdropOpacity = useTransform(dragY, [-240, 0, 240], [0.22, 1, 0.22]);

  useEffect(() => {
    if (open) {
      setIndex(Math.max(0, Math.min(initialIndex, images.length - 1)));
      setZoomed(false);
      dragY.set(0);
    }
  }, [open, initialIndex, images.length, dragY]);

  // Register topmost back handler so edge-swipe or back button closes viewer first
  useEffect(() => {
    if (!open) return;
    return registerBackHandler('luxury-image-viewer', () => {
      onClose();
      return true;
    });
  }, [open, onClose, registerBackHandler]);

  // Lock body scroll while viewer is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    setZoomed(false);
    setIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    setZoomed(false);
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Keyboard support
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (dir === 'rtl') goPrev();
        else goNext();
      } else if (e.key === 'ArrowLeft') {
        if (dir === 'rtl') goNext();
        else goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, dir, goNext, goPrev]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (zoomed) return;
    const velY = info.velocity.y;
    if (Math.abs(info.offset.y) > 110 || Math.abs(velY) > 480) {
      const target = info.offset.y >= 0 ? 460 : -460;
      animate(dragY, target, { type: 'spring', duration: 0.35, bounce: 0, velocity: velY });
      window.setTimeout(() => {
        dragY.set(0);
        onClose();
      }, 150);
    } else {
      animate(dragY, 0, { type: 'spring', stiffness: 360, damping: 32, velocity: velY });
    }
  };

  const active = images[index];

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && active && (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          data-swipe-ignore="true"
          aria-label={active.alt}
        >
          {/* Deep frosted backdrop linked to vertical drag */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
            style={{ opacity: backdropOpacity }}
            onClick={onClose}
            className="absolute inset-0 bg-[#050507]/94 backdrop-blur-2xl"
          />

          {/* Top Floating Glass HUD */}
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-20 mb-4 flex w-full max-w-4xl items-center justify-between gap-3"
          >
            <div className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white/[0.08] px-4 text-xs font-semibold text-white/90 backdrop-blur-xl ring-1 ring-white/[0.12]">
              {images.length > 1 ? (
                <span className="tabular-nums">
                  {index + 1} / {images.length}
                </span>
              ) : (
                <span className="max-w-[180px] truncate sm:max-w-xs">
                  {active.title || (language === 'ar' ? 'معاينة الصورة' : 'Photo Preview')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={
                  zoomed
                    ? language === 'ar'
                      ? 'تصغير الصورة'
                      : 'Zoom out'
                    : language === 'ar'
                    ? 'تكبير الصورة'
                    : 'Zoom in'
                }
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-white backdrop-blur-xl ring-1 ring-white/[0.12] hover:bg-white/[0.16]"
              >
                {zoomed ? (
                  <ZoomOut className="h-4 w-4" strokeWidth={1.8} />
                ) : (
                  <ZoomIn className="h-4 w-4" strokeWidth={1.8} />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={language === 'ar' ? 'إغلاق المعاينة' : 'Close viewer'}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.12] text-white backdrop-blur-xl ring-1 ring-white/[0.15] hover:bg-white/[0.22]"
              >
                <X className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </div>
          </motion.div>

          {/* Main Image Stage */}
          <div className="relative z-10 flex w-full max-w-4xl flex-1 items-center justify-center">
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dir === 'rtl' ? goNext() : goPrev();
                  }}
                  aria-label={language === 'ar' ? 'الصورة التالية' : 'Previous photo'}
                  className="absolute start-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xl ring-1 ring-white/15 hover:bg-black/80 sm:start-4"
                >
                  {dir === 'rtl' ? (
                    <ChevronRight className="h-5 w-5" strokeWidth={1.9} />
                  ) : (
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.9} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dir === 'rtl' ? goPrev() : goNext();
                  }}
                  aria-label={language === 'ar' ? 'الصورة السابقة' : 'Next photo'}
                  className="absolute end-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xl ring-1 ring-white/15 hover:bg-black/80 sm:end-4"
                >
                  {dir === 'rtl' ? (
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.9} />
                  ) : (
                    <ChevronRight className="h-5 w-5" strokeWidth={1.9} />
                  )}
                </button>
              </>
            )}

            <motion.div
              key={`${active.src}-${index}`}
              style={{ y: dragY }}
              drag={zoomed ? false : 'y'}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.55}
              onDragEnd={handleDragEnd}
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, y: 18, filter: 'blur(8px)' }
              }
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
              }
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, filter: 'blur(6px)' }
              }
              transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }}
              onDoubleClick={() => setZoomed((z) => !z)}
              className={`relative flex max-h-[68vh] max-w-full items-center justify-center overflow-hidden rounded-[26px] bg-[#0C0C0F] shadow-[0_32px_90px_rgba(0,0,0,0.85)] ring-1 ring-white/[0.12] ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <motion.img
                src={resolveAssetUrl(active.src)}
                alt={active.alt}
                draggable={false}
                animate={{ scale: zoomed ? 1.85 : 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                onClick={() => setZoomed((z) => !z)}
                className="max-h-[68vh] max-w-[90vw] select-none object-contain sm:max-w-[78vw]"
              />
            </motion.div>
          </div>

          {/* Bottom Editorial Caption & Gallery Dots */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-20 mt-4 flex flex-col items-center gap-3 text-center"
          >
            {(active.title || active.subtitle) && (
              <div className="max-w-lg rounded-2xl bg-white/[0.06] px-5 py-2.5 backdrop-blur-xl ring-1 ring-white/[0.1]">
                {active.title && (
                  <p className="font-display text-sm font-bold text-white sm:text-base">
                    {active.title}
                  </p>
                )}
                {active.subtitle && (
                  <p className="mt-0.5 text-xs text-white/70">{active.subtitle}</p>
                )}
              </div>
            )}

            {images.length > 1 && (
              <div className="flex items-center gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${language === 'ar' ? 'صورة' : 'Photo'} ${i + 1}`}
                    onClick={() => {
                      setZoomed(false);
                      setIndex(i);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? 'w-7 bg-[#C5A059]' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
