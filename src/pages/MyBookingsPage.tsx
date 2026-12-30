import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  MessageCircle,
  QrCode,
  RefreshCw,
  RotateCcw,
  Scissors,
  X,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { Booking, BookingStatus } from '../types/booking';
import {
  formatDisplayDate,
  formatTimeDisplay,
  minutesToTime,
  timeToMinutes,
} from '../utils/slotEngine';
import { buildWhatsAppShareUrl, downloadICSFile } from '../utils/calendarAndShare';
import { LuxuryImage } from '../components/LuxuryImage';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { QRCodeSVG } from '../components/QRCodeSVG';
import { buildBookingPassRelativePath, buildBookingPassUrl } from '../utils/bookingPass';

export const MyBookingsPage: React.FC = () => {
  const {
    language,
    userBookings,
    barbers,
    services,
    branches,
    startReschedule,
    cancelBooking,
    startBookAgain,
    navigateTo,
  } = useBooking();

  const [tab, setTab] = useState<BookingStatus>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [qrTarget, setQrTarget] = useState<Booking | null>(null);

  const counts = useMemo(
    () => ({
      upcoming: userBookings.filter((b) => b.status === 'upcoming').length,
      completed: userBookings.filter((b) => b.status === 'completed').length,
      cancelled: userBookings.filter((b) => b.status === 'cancelled').length,
    }),
    [userBookings]
  );

  const filtered = useMemo(
    () => userBookings.filter((b) => b.status === tab),
    [userBookings, tab]
  );

  return (
    <div className="mx-auto max-w-5xl px-5 pb-32 pt-10 sm:px-6 lg:px-8 lg:pt-16">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {UI_TEXT.bookings.title[language]}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
            {UI_TEXT.bookings.subtitle[language]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('book')}
          className="cta-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold sm:w-auto"
        >
          <Scissors className="h-4 w-4" strokeWidth={1.6} />
          {UI_TEXT.nav.book[language]}
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-8 inline-flex w-full rounded-full bg-[var(--bg-surface)] p-1 sm:w-auto">
        {(['upcoming', 'completed', 'cancelled'] as BookingStatus[]).map((status) => {
          const active = tab === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setTab(status)}
              className={`relative flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold sm:flex-initial sm:px-5 sm:text-sm ${
                active
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="bookingsTabPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#A92616]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {UI_TEXT.bookings[status][language]}
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {counts[status]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-3xl px-6 py-20 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h3 className="mt-4 font-display text-xl font-bold text-[var(--text-primary)]">
            {UI_TEXT.bookings.emptyTitle[language]}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
            {UI_TEXT.bookings.emptyDesc[language]}
          </p>
          <button
            type="button"
            onClick={() => navigateTo('book')}
            className="cta-primary mt-6 min-h-[46px] rounded-full px-7 text-sm font-bold"
          >
            {UI_TEXT.hero.primaryCta[language]}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((booking) => {
            const barber = barbers.find((b) => b.id === booking.barberId);
            const branch = branches.find((br) => br.id === booking.branchId) ?? branches[0];
            const bookedServices = booking.serviceIds
              .map((id) => services.find((s) => s.id === id))
              .filter((s): s is NonNullable<typeof s> => Boolean(s));
            const endTime = minutesToTime(
              timeToMinutes(booking.startTime) + booking.durationMinutes
            );

            return (
              <motion.div
                key={booking.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="surface-card overflow-hidden rounded-3xl p-5 sm:p-7"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    {barber && (
                      <LuxuryImage
                        src={barber.avatar}
                        alt={barber.name[language]}
                        width={128}
                        height={160}
                        containerClassName="h-20 w-16 shrink-0 rounded-2xl"
                        className="object-cover object-top"
                      />
                    )}
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-primary)]"
                        >
                          {booking.refCode}
                        </span>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                          style={
                            booking.status === 'upcoming'
                              ? {
                                  backgroundColor: 'var(--status-open-bg)',
                                  color: 'var(--status-open-text)',
                                }
                              : booking.status === 'completed'
                              ? {
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--text-secondary)',
                                }
                              : {
                                  backgroundColor: 'var(--accent-soft)',
                                  color: 'var(--accent-text)',
                                }
                          }
                        >
                          {UI_TEXT.bookings[booking.status][language]}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {bookedServices.map((s) => s.name[language]).join(' + ')}
                      </h3>

                      <p className="text-xs text-[var(--text-secondary)]">
                        {UI_TEXT.booking.barberLabel[language]}:{' '}
                        <span className="font-semibold text-[var(--text-primary)]">
                          {barber?.name[language]}
                        </span>
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={1.6} />
                          {formatDisplayDate(booking.date, language)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                          <Clock className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={1.6} />
                          {formatTimeDisplay(booking.startTime, language)} –{' '}
                          {formatTimeDisplay(endTime, language)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {branch.name[language]}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-end">
                    <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                      {booking.totalPrice}{' '}
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        {UI_TEXT.currency[language]}
                      </span>
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {booking.durationMinutes} {UI_TEXT.minUnit[language]}
                    </span>
                  </div>
                </div>

                {/* Clean 2-Row Mobile Action Grid (zero awkward wrapping) */}
                <div
                  className="mt-5 pt-4"
                  style={{ borderTop: '1px solid var(--divider)' }}
                >
                  {booking.status === 'upcoming' ? (
                    <div className="space-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:space-y-0">
                      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-2">
                        <button
                          type="button"
                          onClick={() => startReschedule(booking.id)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
                        >
                          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {UI_TEXT.bookings.reschedule[language]}
                        </button>

                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 text-xs font-semibold text-[var(--accent-text)] hover:bg-[#A92616] hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                          {UI_TEXT.bookings.cancel[language]}
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-2">
                        <button
                          type="button"
                          onClick={() => setQrTarget(booking)}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <QrCode className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {UI_TEXT.bookings.showQR[language]}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            downloadICSFile(booking, barber, bookedServices, branch, language)
                          }
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.6} />
                          .ics
                        </button>

                        <a
                          href={buildWhatsAppShareUrl(
                            booking,
                            barber,
                            bookedServices,
                            branch,
                            language
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-tactile inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold hover:opacity-90"
                          style={{
                            backgroundColor: 'var(--status-open-bg)',
                            color: 'var(--status-open-text)',
                          }}
                        >
                          <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {language === 'ar' ? 'واتساب' : 'WhatsApp'}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startBookAgain(booking)}
                      className="cta-primary inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-6 text-xs font-bold sm:w-auto"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {UI_TEXT.bookings.bookAgain[language]}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={UI_TEXT.bookings.cancelDialogTitle[language]}
        description={UI_TEXT.bookings.cancelDialogDesc[language]}
        confirmLabel={UI_TEXT.bookings.confirmCancel[language]}
        cancelLabel={UI_TEXT.bookings.keepBooking[language]}
        onConfirm={() => {
          if (cancelTarget) cancelBooking(cancelTarget.id);
          setCancelTarget(null);
        }}
        onCancel={() => setCancelTarget(null)}
      />

      <AnimatePresence>
        {qrTarget && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setQrTarget(null)}
              className="absolute inset-0 backdrop-blur-sm"
              style={{ backgroundColor: 'var(--modal-backdrop)' }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="surface-card relative z-10 flex w-full max-w-xs flex-col items-center rounded-3xl p-7 text-center"
            >
              <button
                type="button"
                onClick={() => setQrTarget(null)}
                aria-label={language === 'ar' ? 'إغلاق رمز QR' : 'Close QR pass'}
                className="absolute top-3.5 end-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.7} />
              </button>
              <p dir="ltr" className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {qrTarget.refCode}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {formatDisplayDate(qrTarget.date, language)} •{' '}
                {formatTimeDisplay(qrTarget.startTime, language)}
              </p>
              <div className="mt-5">
                <QRCodeSVG value={buildBookingPassUrl(qrTarget)} size={160} />
              </div>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {UI_TEXT.booking.scanHint[language]}
              </p>
              <a
                href={buildBookingPassRelativePath(qrTarget)}
                onClick={(e) => {
                  e.preventDefault();
                  const passPath = buildBookingPassRelativePath(qrTarget);
                  setQrTarget(null);
                  window.history.pushState({}, '', passPath);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="mt-3 inline-flex min-h-[38px] items-center justify-center rounded-full bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[#E5C98B] hover:opacity-90"
              >
                {language === 'ar' ? 'فتح التذكرة الرقمية' : 'Open Digital Pass'}
              </a>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
