import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  animate,
  motion,
  PanInfo,
  useDragControls,
  useMotionValue,
} from 'framer-motion';
import { Award, Calendar, Clock, Expand, Globe, Scissors, Star, X } from 'lucide-react';
import { Barber } from '../types/booking';
import { DAY_NAMES_FULL, UI_TEXT } from '../data/translations';
import { formatTimeDisplay, getNextAvailableSlot } from '../utils/slotEngine';
import { useBooking } from '../context/BookingContext';
import { LuxuryImage } from './LuxuryImage';
import { LuxuryImageViewer, ViewerImageItem } from './LuxuryImageViewer';

interface BarberProfileModalProps {
  barber: Barber | null;
  onClose: () => void;
}

export const BarberProfileModal: React.FC<BarberProfileModalProps> = ({ barber, onClose }) => {
  const { language, bookings, manualBlocks, startBookingWithBarber, registerBackHandler } =
    useBooking();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const y = useMotionValue(0);
  const dragControls = useDragControls();

  // Register back handler while modal is open
  useEffect(() => {
    if (!barber) return;
    return registerBackHandler('barber-profile-modal', () => {
      onClose();
      return true;
    });
  }, [barber, onClose, registerBackHandler]);

  const viewerImages = useMemo<ViewerImageItem[]>(() => {
    if (!barber) return [];
    return [
      {
        src: barber.avatar,
        alt: `${barber.name[language]} — ${barber.title[language]}`,
        title: barber.name[language],
        subtitle: barber.specialty[language],
      },
      ...barber.portfolio.map((img, i) => ({
        src: img,
        alt: `${barber.name[language]} — ${i + 1}`,
        title: barber.name[language],
        subtitle: `${UI_TEXT.barbers.portfolio[language]} #${i + 1}`,
      })),
    ];
  }, [barber, language]);

  if (!barber) return null;

  const nextSlot = getNextAvailableSlot(barber, bookings, manualBlocks, 30);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = y.getVelocity();
    if (info.offset.y > 140 || velocity > 520) {
      animate(y, 640, { type: 'spring', duration: 0.5, bounce: 0, velocity });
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
          initial={{ opacity: 0, scale: 0.97, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 20 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
          drag="y"
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 320 }}
          dragElastic={{ top: 0.05, bottom: 0.45 }}
          onDragEnd={handleDragEnd}
          className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[var(--bg-surface)] shadow-2xl sm:rounded-3xl"
        >
          {/* Dedicated drag handle (scroll inside modal stays native) */}
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="flex shrink-0 cursor-grab touch-none justify-center bg-[var(--bg-surface)] py-2.5 sm:hidden"
          >
            <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'ar' ? 'إغلاق الملف الشخصي' : 'Close profile'}
            className="absolute top-4 end-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/85"
          >
            <X className="h-5 w-5" strokeWidth={1.7} />
          </button>

          {/* Independently Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div
              onClick={() => setViewerIndex(0)}
              className="media-card-interactive group relative h-60 w-full cursor-zoom-in sm:h-72"
            >
              <LuxuryImage
                src={barber.avatar}
                alt={barber.name[language]}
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
                {language === 'ar' ? 'معاينة' : 'Expand'}
              </span>
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-black/25 to-transparent" />
              <div className="absolute bottom-5 inset-x-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[var(--accent-text)]">
                    {barber.title[language]}
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {barber.name[language]}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {barber.specialty[language]}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-sm font-bold text-white backdrop-blur-md">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.6} />
                  {barber.rating.toFixed(1)}
                  <span className="text-xs font-normal text-white/75">({barber.reviewCount})</span>
                </span>
              </div>
            </div>

            <div className="space-y-7 p-6 pb-8 sm:p-7 sm:pb-8">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]">
                  <Award className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={1.6} />
                  {barber.experienceYears} {UI_TEXT.barbers.yearsExp[language]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]">
                  <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" strokeWidth={1.6} />
                  {barber.languages.map((l) => l[language]).join(' • ')}
                </span>
                {nextSlot && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--status-open-bg)',
                      color: 'var(--status-open-text)',
                    }}
                  >
                    {UI_TEXT.home.nextAvailable[language]}{' '}
                    {nextSlot.isToday
                      ? language === 'ar'
                        ? 'اليوم'
                        : 'Today'
                      : nextSlot.isTomorrow
                      ? language === 'ar'
                        ? 'غداً'
                        : 'Tmrw'
                      : nextSlot.date}{' '}
                    {formatTimeDisplay(nextSlot.time, language)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {barber.bio[language]}
              </p>

              {/* Portfolio */}
              <div>
                <h3 className="mb-3 font-display text-base font-bold text-[var(--text-primary)]">
                  {UI_TEXT.barbers.portfolio[language]}
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {barber.portfolio.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setViewerIndex(i + 1)}
                      aria-label={
                        language === 'ar'
                          ? `معاينة عمل ${i + 1} للحلاق ${barber.name.ar}`
                          : `Preview work ${i + 1} by ${barber.name.en}`
                      }
                      className="media-card-interactive group relative aspect-[3/4] overflow-hidden rounded-2xl"
                    >
                      <LuxuryImage
                        src={img}
                        alt={`${barber.name[language]} — ${i + 1}`}
                        width={260}
                        height={346}
                        containerClassName="h-full w-full"
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 end-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 opacity-0 backdrop-blur-md transition group-hover:opacity-100"
                      >
                        <Expand className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Weekly Schedule */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[var(--text-primary)]">
                  <Calendar className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
                  {UI_TEXT.barbers.weeklySchedule[language]}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {DAY_NAMES_FULL.map((day, idx) => {
                    const works = barber.workingDays.includes(idx);
                    return (
                      <div
                        key={idx}
                        className={`rounded-2xl p-3 text-xs ${
                          works
                            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-60'
                        }`}
                      >
                        <p className="font-semibold">{day[language]}</p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                          {works ? (
                            <>
                              <Clock className="h-3 w-3 shrink-0" strokeWidth={1.6} />
                              <span>
                                {formatTimeDisplay(barber.shiftStart, language)} –{' '}
                                {formatTimeDisplay(barber.shiftEnd, language)}
                              </span>
                            </>
                          ) : (
                            UI_TEXT.barbers.dayOff[language]
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reviews */}
              <div>
                <h3 className="mb-3 font-display text-base font-bold text-[var(--text-primary)]">
                  {UI_TEXT.barbers.clientReviews[language]}
                </h3>
                <div className="space-y-3">
                  {barber.reviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl bg-[var(--bg-subtle)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {rev.author[language]}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {rev.serviceName[language]}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" strokeWidth={1.6} />
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {rev.comment[language]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated non-overlapping opaque footer */}
          <div
            className="shrink-0 bg-[var(--bg-surface)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4"
            style={{ borderTop: '1px solid var(--divider)' }}
          >
            <button
              type="button"
              onClick={() => {
                startBookingWithBarber(barber.id);
                onClose();
              }}
              className="cta-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-sm font-bold"
            >
              <Scissors className="h-4 w-4" strokeWidth={1.6} />
              {UI_TEXT.barbers.bookWith[language]} {barber.name[language]}
            </button>
          </div>
        </motion.div>

        <LuxuryImageViewer
          images={viewerImages}
          initialIndex={viewerIndex ?? 0}
          open={viewerIndex !== null}
          onClose={() => setViewerIndex(null)}
        />
      </div>
    </AnimatePresence>,
    document.body
  );
};
