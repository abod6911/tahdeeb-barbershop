import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  animate,
  motion,
  PanInfo,
  useDragControls,
  useMotionValue,
} from 'framer-motion';
import { Check, Clock, Expand, Scissors, Sparkles, X } from 'lucide-react';
import { ServiceItem, StyleItem } from '../types/booking';
import { CATEGORY_LABELS, UI_TEXT } from '../data/translations';
import { useBooking } from '../context/BookingContext';
import { LuxuryImage } from './LuxuryImage';
import { LuxuryImageViewer } from './LuxuryImageViewer';

interface DetailModalProps {
  styleItem?: StyleItem | null;
  serviceItem?: ServiceItem | null;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  styleItem,
  serviceItem,
  onClose,
}) => {
  const {
    language,
    bookingDraft,
    toggleDraftService,
    startBookingWithStyle,
    startBookingWithService,
    registerBackHandler,
  } = useBooking();

  const [viewerOpen, setViewerOpen] = useState(false);
  const y = useMotionValue(0);
  const dragControls = useDragControls();
  const isOpen = Boolean(styleItem || serviceItem);
  const activeItem = styleItem || serviceItem;
  const isServiceSelected = serviceItem
    ? bookingDraft.serviceIds.includes(serviceItem.id)
    : false;

  useEffect(() => {
    if (!isOpen) return;
    return registerBackHandler('detail-modal', () => {
      onClose();
      return true;
    });
  }, [isOpen, onClose, registerBackHandler]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = y.getVelocity();
    if (info.offset.y > 120 || velocity > 480) {
      animate(y, 560, { type: 'spring', duration: 0.5, bounce: 0, velocity });
      window.setTimeout(() => {
        y.set(0);
        onClose();
      }, 180);
    } else {
      animate(y, 0, { type: 'spring', duration: 0.5, bounce: 0, velocity });
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && activeItem && (
        <div
          className="fixed inset-0 z-[85] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--modal-backdrop)' }}
          />

          <motion.div
            style={{ y }}
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 18 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 320 }}
            dragElastic={{ top: 0.05, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-[var(--bg-surface)] shadow-2xl sm:rounded-3xl"
          >
            {/* Dedicated drag handle (does not hijack content scroll) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab touch-none justify-center bg-[var(--bg-surface)] py-2.5 sm:hidden"
            >
              <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
              className="absolute top-4 end-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/85"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div
                onClick={() => setViewerOpen(true)}
                className="media-card-interactive group relative h-60 w-full cursor-zoom-in sm:h-72"
              >
                <LuxuryImage
                  src={activeItem.image}
                  alt={activeItem.name[language]}
                  width={800}
                  height={1066}
                  priority
                  containerClassName="h-full w-full"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 start-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md"
                >
                  <Expand className="h-3 w-3" strokeWidth={1.8} />
                  {language === 'ar' ? 'تكبير' : 'Expand'}
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-black/20 to-transparent" />
                <div className="absolute bottom-4 inset-x-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    <Sparkles className="h-3 w-3 text-[#F27263]" strokeWidth={1.6} />
                    {CATEGORY_LABELS[activeItem.category][language]}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {activeItem.name[language]}
                  </h2>
                </div>
              </div>

              <div className="space-y-6 p-6 pb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-3.5 py-1.5 text-sm font-medium text-[var(--text-primary)]">
                    <Clock className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.6} />
                    {activeItem.durationMinutes} {UI_TEXT.minUnit[language]}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-sm font-bold text-[var(--accent-text)]">
                    {activeItem.price} {UI_TEXT.currency[language]}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeItem.fullDesc[language]}
                </p>

                {styleItem && styleItem.faceShapes.length > 0 && (
                  <div>
                    <p className="mb-2.5 text-xs font-semibold text-[var(--text-muted)]">
                      {UI_TEXT.explore.faceShapes[language]}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {styleItem.faceShapes.map((shape, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                        >
                          {shape[language]}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {serviceItem && serviceItem.includes && serviceItem.includes.length > 0 && (
                  <div>
                    <p className="mb-2.5 text-xs font-semibold text-[var(--text-muted)]">
                      {UI_TEXT.explore.includes[language]}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {serviceItem.includes.map((inc, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                        >
                          <Check className="h-3 w-3 text-[var(--accent-text)]" strokeWidth={2} />
                          {inc[language]}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Dedicated non-overlapping opaque footer */}
            <div
              className="flex shrink-0 flex-col gap-2.5 bg-[var(--bg-surface)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:p-5"
              style={{ borderTop: '1px solid var(--divider)' }}
            >
              {serviceItem && (
                <button
                  type="button"
                  onClick={() => toggleDraftService(serviceItem.id)}
                  className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold ${
                    isServiceSelected
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:opacity-90'
                  }`}
                >
                  {isServiceSelected ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.8} />
                      {UI_TEXT.explore.added[language]}
                    </>
                  ) : (
                    UI_TEXT.explore.addToBooking[language]
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (styleItem) startBookingWithStyle(styleItem.id);
                  else if (serviceItem) startBookingWithService(serviceItem.id);
                  onClose();
                }}
                className="cta-primary flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold"
              >
                <Scissors className="h-4 w-4" strokeWidth={1.6} />
                {styleItem
                  ? UI_TEXT.home.bookThisStyle[language]
                  : UI_TEXT.nav.book[language]}
              </button>
            </div>
          </motion.div>
          <LuxuryImageViewer
            images={[
              {
                src: activeItem.image,
                alt: activeItem.name[language],
                title: activeItem.name[language],
                subtitle: activeItem.shortDesc[language],
              },
            ]}
            open={viewerOpen}
            onClose={() => setViewerOpen(false)}
          />
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
