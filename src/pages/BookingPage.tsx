import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  PanInfo,
  useDragControls,
  useMotionValue,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronUp,
  Clock,
  MapPin,
  MessageCircle,
  Moon,
  Scissors,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Users,
  X,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { SlotPeriod } from '../types/booking';
import {
  formatDisplayDate,
  formatTimeDisplay,
  getBarberDaySlots,
  getDateAvailabilityLevel,
  getMergedAnyBarberSlots,
  getNextAvailableSlot,
  getNextNDays,
  isBarberWorkingOnDate,
  minutesToTime,
  timeToMinutes,
} from '../utils/slotEngine';
import { buildWhatsAppShareUrl, downloadICSFile } from '../utils/calendarAndShare';
import { FieldErrors } from '../utils/validation';
import { LuxuryImage } from '../components/LuxuryImage';
import { QRCodeSVG } from '../components/QRCodeSVG';
import { buildBookingPassRelativePath, buildBookingPassUrl } from '../utils/bookingPass';

const STEP_SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 44 : -44,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -44 : 44,
    opacity: 0,
  }),
};

const APPOINTMENT_DURATION = 30;

export const BookingPage: React.FC = () => {
  const {
    language,
    dir,
    selectedBranch,
    barbers,
    bookings,
    manualBlocks,
    bookingDraft,
    lastConfirmedBooking,
    updateDraft,
    confirmBooking,
    cancelReschedule,
    clearLastConfirmed,
    navigateTo,
    goBack,
    registerBackHandler,
  } = useBooking();

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [shakeSeq, setShakeSeq] = useState(0);
  const [honeypot, setHoneypot] = useState('');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [stepDirection, setStepDirection] = useState<number>(1);
  const prevStepRef = useRef<number>(bookingDraft.step);

  const sheetY = useMotionValue(0);
  const sheetDragControls = useDragControls();

  const scrollToTopClean = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (lastConfirmedBooking) {
      scrollToTopClean();
    }
  }, [lastConfirmedBooking]);

  const goToStep = (nextStep: 1 | 2 | 3) => {
    const dirSign = nextStep >= prevStepRef.current ? 1 : -1;
    setStepDirection(dir === 'rtl' ? -dirSign : dirSign);
    prevStepRef.current = nextStep;
    updateDraft({ step: nextStep });
    scrollToTopClean();
  };

  // Unified back handler: only registered when there is an inner step/sheet/confirmation to unwind
  useEffect(() => {
    const hasInnerState = mobileSummaryOpen || Boolean(lastConfirmedBooking) || bookingDraft.step > 1;
    if (!hasInnerState) return;
    return registerBackHandler('booking-wizard', () => {
      if (mobileSummaryOpen) {
        setMobileSummaryOpen(false);
        return true;
      }
      if (lastConfirmedBooking) {
        clearLastConfirmed();
        return true;
      }
      if (bookingDraft.step > 1) {
        goToStep((bookingDraft.step - 1) as 1 | 2 | 3);
        return true;
      }
      return false;
    });
  }, [registerBackHandler, mobileSummaryOpen, lastConfirmedBooking, bookingDraft.step, clearLastConfirmed]);

  const getNextStepCtaLabel = (step: 1 | 2): string => {
    if (step === 1) {
      return language === 'ar' ? 'التالي: التاريخ والوقت' : 'Next: Date & Time';
    }
    return language === 'ar' ? 'التالي: تأكيد الموعد' : 'Next: Confirm';
  };

  const excludeBookingId = bookingDraft.reschedulingBookingId || null;
  const calendarDays = useMemo(() => getNextNDays(14, language), [language]);

  const selectedBarber = useMemo(
    () =>
      bookingDraft.barberId === 'any'
        ? null
        : barbers.find((b) => b.id === bookingDraft.barberId) ?? null,
    [barbers, bookingDraft.barberId]
  );

  const liveSlots = useMemo(() => {
    if (bookingDraft.barberId === 'any') {
      return getMergedAnyBarberSlots({
        barbers,
        date: bookingDraft.date,
        durationMinutes: APPOINTMENT_DURATION,
        bookings,
        manualBlocks,
        excludeBookingId,
      });
    }
    if (!selectedBarber) return [];
    return getBarberDaySlots({
      barber: selectedBarber,
      date: bookingDraft.date,
      durationMinutes: APPOINTMENT_DURATION,
      bookings,
      manualBlocks,
      excludeBookingId,
    });
  }, [
    bookingDraft.barberId,
    bookingDraft.date,
    barbers,
    selectedBarber,
    bookings,
    manualBlocks,
    excludeBookingId,
  ]);

  const slotsByPeriod = useMemo(() => {
    const groups: Record<SlotPeriod, typeof liveSlots> = {
      morning: [],
      afternoon: [],
      evening: [],
    };
    liveSlots.forEach((slot) => groups[slot.period].push(slot));
    return groups;
  }, [liveSlots]);

  const selectedSlotObj = useMemo(
    () => liveSlots.find((s) => s.time === bookingDraft.startTime) ?? null,
    [liveSlots, bookingDraft.startTime]
  );

  const assignedBarberForSlot = useMemo(() => {
    if (bookingDraft.barberId !== 'any' || !selectedSlotObj?.assignedBarberId) return null;
    return barbers.find((b) => b.id === selectedSlotObj.assignedBarberId) ?? null;
  }, [bookingDraft.barberId, selectedSlotObj, barbers]);

  const barberIsOffSelectedDate = useMemo(() => {
    if (!selectedBarber) return false;
    return !isBarberWorkingOnDate(selectedBarber, bookingDraft.date);
  }, [selectedBarber, bookingDraft.date]);

  const reschedulingTarget = useMemo(
    () =>
      bookingDraft.reschedulingBookingId
        ? bookings.find((b) => b.id === bookingDraft.reschedulingBookingId) ?? null
        : null,
    [bookings, bookingDraft.reschedulingBookingId]
  );

  const canProceedFromStep = (step: 1 | 2 | 3): boolean => {
    if (step === 1) return Boolean(bookingDraft.barberId);
    if (step === 2) return Boolean(bookingDraft.startTime);
    return true;
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    const res = confirmBooking(honeypot);
    if (!res.ok) {
      setShakeSeq((n) => n + 1);
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);

      if (res.error === 'invalid_name') {
        setFormError(UI_TEXT.booking.validationName[language]);
      } else if (res.error === 'invalid_phone') {
        setFormError(UI_TEXT.booking.validationPhone[language]);
      } else if (res.error === 'rate_limit') {
        setFormError(res.fieldErrors?.rateLimit || 'Too many requests');
      } else if (res.error === 'spam_blocked') {
        setFormError(language === 'ar' ? 'تم رفض الطلب.' : 'Request rejected.');
      } else if (res.error === 'slot_unavailable' || res.error === 'missing_slot') {
        setFormError(UI_TEXT.booking.validationSlot[language]);
        updateDraft({ startTime: null });
        goToStep(2);
      }
    }
  };

  const handleSheetDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = sheetY.getVelocity();
    if (info.offset.y > 100 || velocity > 440) {
      animate(sheetY, 480, { type: 'spring', duration: 0.4, bounce: 0, velocity });
      window.setTimeout(() => {
        sheetY.set(0);
        setMobileSummaryOpen(false);
      }, 150);
    } else {
      animate(sheetY, 0, { type: 'spring', stiffness: 360, damping: 32, velocity });
    }
  };

  // Confirmation Screen (Zero price, zero services, zero payment!)
  if (lastConfirmedBooking) {
    const confirmedBarber = barbers.find((b) => b.id === lastConfirmedBooking.barberId);
    const endTime = minutesToTime(
      timeToMinutes(lastConfirmedBooking.startTime) + lastConfirmedBooking.durationMinutes
    );

    return (
      <div className="mx-auto max-w-3xl px-5 pb-36 pt-10 sm:px-6 lg:pb-24 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
          className="surface-card overflow-hidden rounded-[32px] p-6 sm:p-11"
        >
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1], delay: 0.08 }}
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--status-open-bg)',
                color: 'var(--status-open-text)',
              }}
            >
              <CheckCircle2 className="h-8 w-8" strokeWidth={1.7} />
            </motion.div>

            <h1 className="mt-6 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
              {bookingDraft.reschedulingBookingId
                ? UI_TEXT.booking.rescheduledTitle[language]
                : UI_TEXT.booking.confirmedTitle[language]}
            </h1>
            <p className="mt-2.5 max-w-md text-sm text-[var(--text-secondary)]">
              {UI_TEXT.booking.confirmedSubtitle[language]}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-5 py-2">
              <span className="text-xs text-[var(--accent-text)]">
                {UI_TEXT.booking.refCodeLabel[language]}:
              </span>
              <span
                dir="ltr"
                className="font-display text-lg font-extrabold text-[var(--text-primary)]"
              >
                {lastConfirmedBooking.refCode}
              </span>
            </div>

            <div className="mt-7 flex flex-col items-center">
              <QRCodeSVG
                value={buildBookingPassUrl(lastConfirmedBooking)}
                size={168}
              />
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                {UI_TEXT.booking.scanHint[language]}
              </p>
              <a
                href={buildBookingPassRelativePath(lastConfirmedBooking)}
                onClick={(e) => {
                  e.preventDefault();
                  const passPath = buildBookingPassRelativePath(lastConfirmedBooking);
                  clearLastConfirmed();
                  window.history.pushState({}, '', passPath);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-brass mt-3 inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-xs font-semibold"
              >
                {language === 'ar' ? 'فتح التذكرة الرقمية' : 'Open Digital Pass'}
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 rounded-3xl bg-[var(--bg-subtle)] p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {UI_TEXT.booking.barberLabel[language]}
              </p>
              <div className="mt-2 flex items-center gap-3">
                {confirmedBarber && (
                  <LuxuryImage
                    src={confirmedBarber.avatar}
                    alt={confirmedBarber.name[language]}
                    width={80}
                    height={80}
                    containerClassName="h-11 w-11 rounded-full shrink-0"
                    className="object-cover object-top"
                  />
                )}
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {confirmedBarber?.name[language]}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {selectedBranch.name[language]}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {UI_TEXT.booking.dateTimeLabel[language]}
              </p>
              <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                {formatDisplayDate(lastConfirmedBooking.date, language)}
              </p>
              <p className="text-xs font-semibold text-[var(--accent-text)]">
                {formatTimeDisplay(lastConfirmedBooking.startTime, language)} –{' '}
                {formatTimeDisplay(endTime, language)} ({lastConfirmedBooking.durationMinutes}{' '}
                {UI_TEXT.minUnit[language]})
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                downloadICSFile(
                  lastConfirmedBooking,
                  confirmedBarber,
                  [],
                  selectedBranch,
                  language
                )
              }
              className="btn-glass flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
            >
              <CalendarPlus className="h-4 w-4" strokeWidth={1.6} />
              {UI_TEXT.booking.addToCalendar[language]}
            </button>

            <a
              href={buildWhatsAppShareUrl(
                lastConfirmedBooking,
                confirmedBarber,
                [],
                selectedBranch,
                language
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold hover:opacity-90"
              style={{
                backgroundColor: 'var(--status-open-bg)',
                color: 'var(--status-open-text)',
              }}
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
              {UI_TEXT.booking.shareWhatsapp[language]}
            </a>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                clearLastConfirmed();
                navigateTo('bookings');
              }}
              className="cta-primary min-h-[48px] flex-1 rounded-full text-sm font-bold"
            >
              {UI_TEXT.booking.viewMyBookings[language]}
            </button>
            <button
              type="button"
              onClick={clearLastConfirmed}
              className="btn-glass min-h-[48px] rounded-full px-6 text-sm font-semibold"
            >
              {UI_TEXT.booking.bookAnother[language]}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const NextIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const stepsMeta: { step: 1 | 2 | 3; label: string }[] = [
    { step: 1, label: UI_TEXT.booking.barberLabel[language] },
    { step: 2, label: UI_TEXT.booking.dateTimeLabel[language] },
    { step: 3, label: language === 'ar' ? 'تأكيد الموعد' : 'Confirm' },
  ];

  const renderSummaryBody = () => (
    <div className="space-y-4">
      <div
        className="flex items-center justify-between pb-3"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          {UI_TEXT.booking.summaryTitle[language]}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
          <MapPin className="h-3 w-3 text-[var(--accent-text)]" strokeWidth={1.6} />
          {selectedBranch.name[language]}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[var(--text-muted)]">{UI_TEXT.booking.barberLabel[language]}</span>
        <span className="font-semibold text-[var(--text-primary)]">
          {selectedBarber
            ? selectedBarber.name[language]
            : assignedBarberForSlot
            ? `${assignedBarberForSlot.name[language]} (${language === 'ar' ? 'تلقائي' : 'Auto'})`
            : UI_TEXT.booking.anyBarber[language]}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2 text-xs">
        <span className="text-[var(--text-muted)]">{UI_TEXT.booking.dateTimeLabel[language]}</span>
        <div className="text-end">
          <p className="font-semibold text-[var(--text-primary)]">
            {formatDisplayDate(bookingDraft.date, language)}
          </p>
          {bookingDraft.startTime ? (
            <p className="font-bold text-[var(--accent-text)]">
              {formatTimeDisplay(bookingDraft.startTime, language)} –{' '}
              {formatTimeDisplay(
                minutesToTime(timeToMinutes(bookingDraft.startTime) + APPOINTMENT_DURATION),
                language
              )}
            </p>
          ) : (
            <p className="text-[var(--text-muted)]">{UI_TEXT.booking.notSelectedYet[language]}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 text-xs text-[var(--text-secondary)]" style={{ borderTop: '1px solid var(--divider)' }}>
        <span>{language === 'ar' ? 'مدة الموعد' : 'Duration'}</span>
        <span className="font-semibold text-[var(--text-primary)]">
          {APPOINTMENT_DURATION} {UI_TEXT.minUnit[language]}
        </span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
      {/* Compact mobile back / exit bar */}
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => goBack()}
          className="btn-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold"
        >
          <BackIcon className="h-4 w-4" strokeWidth={1.7} />
          {bookingDraft.step > 1
            ? UI_TEXT.booking.back[language]
            : UI_TEXT.nav.home[language]}
        </button>
        <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
          {bookingDraft.step} / 3
        </span>
      </div>

      <div className="mb-6 lg:mb-8">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          {UI_TEXT.booking.title[language]}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {language === 'ar'
            ? 'اختر حلاقك والوقت المناسب لك وثبّت موعدك مباشرة خلال ثوانٍ.'
            : 'Choose your barber and preferred time slot to lock your appointment in seconds.'}
        </p>
      </div>

      {reschedulingTarget && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Calendar className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
            <span>
              {UI_TEXT.booking.rescheduleBanner[language]}{' '}
              <strong dir="ltr">{reschedulingTarget.refCode}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={cancelReschedule}
            className="rounded-full bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            {UI_TEXT.booking.cancelReschedule[language]}
          </button>
        </div>
      )}

      {/* Clean 3-Step Horizontal Stepper */}
      <div className="mb-8 grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-3">
        {stepsMeta.map((item, idx) => {
          const isCurrent = bookingDraft.step === item.step;
          const isCompleted = bookingDraft.step > item.step;
          const clickable = item.step < bookingDraft.step || canProceedFromStep(bookingDraft.step);

          return (
            <React.Fragment key={item.step}>
              <button
                type="button"
                disabled={!clickable && !isCurrent}
                onClick={() => {
                  if (item.step < bookingDraft.step || clickable) {
                    goToStep(item.step);
                  }
                }}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold transition sm:px-5 sm:text-sm ${
                  isCurrent
                    ? 'bg-[#A92616] text-white'
                    : isCompleted
                    ? 'bg-[var(--status-open-bg)] text-[var(--status-open-text)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-white text-[#A92616]'
                      : isCompleted
                      ? 'bg-emerald-500/25'
                      : 'bg-[var(--bg-elevated)]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" strokeWidth={2.5} /> : item.step}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
              {idx < stepsMeta.length - 1 && (
                <div className="hidden h-px w-6 shrink-0 bg-[var(--divider)] sm:block sm:w-10" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Split-Screen Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="overflow-x-clip lg:col-span-8">
          <AnimatePresence mode="wait" custom={stepDirection}>
            {/* STEP 1 — CHOOSE BARBER */}
            {bookingDraft.step === 1 && (
              <motion.div
                key="step-1"
                custom={stepDirection}
                variants={STEP_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: [0.77, 0, 0.175, 1] }}
                className="surface-card space-y-6 rounded-3xl p-5 sm:p-8"
              >
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    {UI_TEXT.booking.step2Title[language]}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {UI_TEXT.booking.step2Desc[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => updateDraft({ barberId: 'any', startTime: null })}
                  className={`flex w-full items-center gap-4 rounded-3xl p-4 text-start transition ${
                    bookingDraft.barberId === 'any'
                      ? 'bg-[var(--accent-soft)] ring-[1.5px] ring-[#A92616]'
                      : 'bg-[var(--bg-subtle)] ring-1 ring-white/[0.06] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A92616] to-[#6D180E] text-white shadow-lg">
                    <Users className="h-6 w-6" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {UI_TEXT.booking.anyBarber[language]}
                      </p>
                      <span className="rounded-full bg-[#C5A059]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#E5C98B]">
                        {language === 'ar' ? 'الأسرع' : 'Fastest'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {UI_TEXT.booking.anyBarberDesc[language]}
                    </p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      bookingDraft.barberId === 'any'
                        ? 'bg-[#A92616] text-white'
                        : 'bg-[var(--bg-elevated)]'
                    }`}
                  >
                    {bookingDraft.barberId === 'any' && (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    )}
                  </span>
                </button>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {barbers.map((barber) => {
                    const active = bookingDraft.barberId === barber.id;
                    const nextSlot = getNextAvailableSlot(
                      barber,
                      bookings,
                      manualBlocks,
                      APPOINTMENT_DURATION
                    );
                    return (
                      <button
                        key={barber.id}
                        type="button"
                        onClick={() => updateDraft({ barberId: barber.id, startTime: null })}
                        className={`flex items-start gap-4 rounded-3xl p-4 text-start transition ${
                          active
                            ? 'bg-[var(--accent-soft)] ring-[1.5px] ring-[#A92616]'
                            : 'bg-[var(--bg-subtle)] ring-1 ring-white/[0.06] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <LuxuryImage
                          src={barber.avatar}
                          alt={barber.name[language]}
                          width={160}
                          height={192}
                          containerClassName="h-24 w-20 shrink-0 rounded-2xl ring-1 ring-white/10"
                          className="object-cover object-top"
                        />
                        <div className="flex min-w-0 flex-1 flex-col self-stretch">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                              {barber.name[language]}
                            </p>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                active ? 'bg-[#A92616] text-white' : 'bg-[var(--bg-elevated)]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-[#C5A059]">
                            {barber.experienceYears} {UI_TEXT.barbers.yearsExp[language]} •{' '}
                            {barber.title[language]}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                            {barber.specialty[language]}
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)]">
                              <Clock className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={1.6} />
                              <span className="tabular-nums text-[var(--text-primary)]">
                                {nextSlot
                                  ? nextSlot.isToday
                                    ? `${UI_TEXT.home.nextAvailable[language]} ${formatTimeDisplay(
                                        nextSlot.time,
                                        language
                                      )}`
                                    : `${
                                        nextSlot.isTomorrow
                                          ? language === 'ar'
                                            ? 'غداً'
                                            : 'Tmrw'
                                          : nextSlot.date.slice(5)
                                      } ${formatTimeDisplay(nextSlot.time, language)}`
                                  : UI_TEXT.home.fullyBookedToday[language]}
                              </span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 font-bold tabular-nums text-[#E5C98B]">
                              <Star className="h-3 w-3 fill-[#C5A059] text-[#C5A059]" strokeWidth={1.6} />
                              {barber.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="cta-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-8 text-sm font-bold sm:w-auto"
                  >
                    {getNextStepCtaLabel(1)}
                    <NextIcon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2 — DATE & LIVE TIME SLOTS */}
            {bookingDraft.step === 2 && (
              <motion.div
                key="step-2"
                custom={stepDirection}
                variants={STEP_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: [0.77, 0, 0.175, 1] }}
                className="surface-card space-y-6 rounded-3xl p-5 sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {UI_TEXT.booking.step3Title[language]}
                    </h2>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {UI_TEXT.booking.step3Desc[language]}
                    </p>
                  </div>

                  {(() => {
                    const earliest = liveSlots.find((s) => s.status === 'available');
                    if (!earliest) return null;
                    const isPicked = bookingDraft.startTime === earliest.time;
                    return (
                      <button
                        type="button"
                        onClick={() => updateDraft({ startTime: earliest.time })}
                        className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold ${
                          isPicked ? 'cta-primary' : 'btn-brass'
                        }`}
                      >
                        {isPicked ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                        )}
                        {language === 'ar' ? 'أقرب وقت متاح:' : 'Earliest:'}{' '}
                        <span className="tabular-nums">
                          {formatTimeDisplay(earliest.time, language)}
                        </span>
                      </button>
                    );
                  })()}
                </div>

                <div data-swipe-ignore="true" className="no-scrollbar flex gap-2.5 overflow-x-auto pb-2">
                  {calendarDays.map((d) => {
                    const selected = bookingDraft.date === d.date;
                    const { level } = getDateAvailabilityLevel(
                      barbers,
                      bookingDraft.barberId,
                      d.date,
                      APPOINTMENT_DURATION,
                      bookings,
                      manualBlocks,
                      excludeBookingId
                    );
                    const dotColor =
                      level === 'plenty'
                        ? 'bg-emerald-500'
                        : level === 'limited'
                        ? 'bg-amber-500'
                        : 'bg-[var(--text-muted)]';

                    return (
                      <button
                        key={d.date}
                        type="button"
                        onClick={() => updateDraft({ date: d.date, startTime: null })}
                        className={`flex w-[72px] shrink-0 flex-col items-center gap-1 rounded-2xl py-3 ${
                          selected
                            ? 'bg-[#A92616] text-white'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="text-[11px] font-medium opacity-90">{d.dayLabel}</span>
                        <span className="font-display text-xl font-extrabold leading-none">
                          {d.dayNumber}
                        </span>
                        <span className="text-[10px] opacity-80">{d.monthShort}</span>
                        <span
                          className={`mt-1 h-1.5 w-1.5 rounded-full ${
                            selected ? 'bg-white' : dotColor
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* High-contrast Status Legend */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-2xl bg-[var(--bg-subtle)] px-4 py-3.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                    <span className="h-3.5 w-3.5 rounded bg-[var(--bg-elevated)] ring-1 ring-[var(--text-muted)]" />
                    {UI_TEXT.booking.legendAvailable[language]}
                  </span>
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                    <span className="h-3.5 w-3.5 rounded bg-[#A92616]" />
                    {UI_TEXT.booking.legendSelected[language]}
                  </span>
                  <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-[var(--bg-page)] ring-1 ring-[var(--text-muted)]/40">
                      <span className="h-[1.5px] w-2.5 bg-[var(--text-muted)]" />
                    </span>
                    {UI_TEXT.booking.legendBooked[language]}
                  </span>
                  <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="slot-break-pattern h-3.5 w-3.5 rounded ring-1 ring-[var(--text-muted)]/35" />
                    {UI_TEXT.booking.legendBreak[language]}
                  </span>
                </div>

                {barberIsOffSelectedDate ? (
                  <div className="rounded-3xl bg-[var(--bg-subtle)] px-6 py-12 text-center">
                    <Calendar className="mx-auto h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
                    <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                      {UI_TEXT.booking.barberOffMessage[language]}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {UI_TEXT.booking.barberOffHint[language]}
                    </p>
                    <button
                      type="button"
                      onClick={() => updateDraft({ barberId: 'any', startTime: null })}
                      className="cta-primary mt-5 min-h-[44px] rounded-full px-6 text-xs font-bold"
                    >
                      {UI_TEXT.booking.switchAnyBarber[language]}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {(
                      [
                        { key: 'morning', label: UI_TEXT.booking.morning[language], icon: Sun },
                        { key: 'afternoon', label: UI_TEXT.booking.afternoon[language], icon: Sunset },
                        { key: 'evening', label: UI_TEXT.booking.evening[language], icon: Moon },
                      ] as const
                    ).map((period) => {
                      const list = slotsByPeriod[period.key];
                      if (list.length === 0) return null;
                      const Icon = period.icon;
                      const openCount = list.filter((s) => s.status === 'available').length;

                      return (
                        <div key={period.key}>
                          <div className="mb-3 flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                              <Icon className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
                              {period.label}
                            </span>
                            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
                              {openCount} {UI_TEXT.booking.slotsLeft[language]}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                            {list.map((slot) => {
                              const isSelected = bookingDraft.startTime === slot.time;
                              const isBooked = slot.status === 'booked';
                              const isBreak = slot.status === 'break';
                              const clickable = slot.status === 'available';

                              if (isSelected) {
                                return (
                                  <button
                                    key={slot.time}
                                    type="button"
                                    onClick={() => updateDraft({ startTime: slot.time })}
                                    className="cta-primary flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-2 text-sm font-bold text-white"
                                  >
                                    {formatTimeDisplay(slot.time, language)}
                                  </button>
                                );
                              }

                              if (isBooked) {
                                return (
                                  <button
                                    key={slot.time}
                                    type="button"
                                    disabled
                                    aria-disabled="true"
                                    className="flex min-h-[52px] cursor-not-allowed flex-col items-center justify-center rounded-2xl bg-[var(--bg-page)] px-2 opacity-50"
                                  >
                                    <span className="text-xs font-medium text-[var(--text-muted)] line-through">
                                      {formatTimeDisplay(slot.time, language)}
                                    </span>
                                    <span className="mt-0.5 rounded-full bg-[var(--bg-elevated)] px-2 py-px text-[10px] font-medium text-[var(--text-muted)]">
                                      {UI_TEXT.booking.bookedBadge[language]}
                                    </span>
                                  </button>
                                );
                              }

                              if (isBreak) {
                                return (
                                  <button
                                    key={slot.time}
                                    type="button"
                                    disabled
                                    aria-disabled="true"
                                    className="slot-break-pattern flex min-h-[52px] cursor-not-allowed flex-col items-center justify-center rounded-2xl px-2 opacity-70"
                                  >
                                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                                      {formatTimeDisplay(slot.time, language)}
                                    </span>
                                    <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                                      {UI_TEXT.booking.breakBadge[language]}
                                    </span>
                                  </button>
                                );
                              }

                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!clickable}
                                  onClick={() => updateDraft({ startTime: slot.time })}
                                  className="btn-glass flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-2 text-sm font-semibold hover:bg-[var(--accent-soft)]"
                                >
                                  {formatTimeDisplay(slot.time, language)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {bookingDraft.barberId === 'any' && assignedBarberForSlot && (
                  <div
                    className="flex items-center gap-3 rounded-2xl p-3.5 text-xs"
                    style={{
                      backgroundColor: 'var(--status-open-bg)',
                      color: 'var(--status-open-text)',
                    }}
                  >
                    <LuxuryImage
                      src={assignedBarberForSlot.avatar}
                      alt={assignedBarberForSlot.name[language]}
                      width={64}
                      height={64}
                      containerClassName="h-9 w-9 rounded-full shrink-0"
                      className="object-cover object-top"
                    />
                    <span>
                      {UI_TEXT.booking.autoAssignedNote[language]}{' '}
                      <strong>{assignedBarberForSlot.name[language]}</strong>
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="btn-glass inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <BackIcon className="h-4 w-4" strokeWidth={1.6} />
                    {UI_TEXT.booking.back[language]}
                  </button>
                  <button
                    type="button"
                    disabled={!canProceedFromStep(2)}
                    onClick={() => goToStep(3)}
                    className="cta-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold disabled:opacity-40 sm:flex-initial"
                  >
                    {getNextStepCtaLabel(2)}
                    <NextIcon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3 — CUSTOMER DETAILS & CONFIRM (ZERO PAYMENT, ZERO HAIRCUT NOTES) */}
            {bookingDraft.step === 3 && (
              <motion.form
                key="step-3"
                custom={stepDirection}
                variants={STEP_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: [0.77, 0, 0.175, 1] }}
                onSubmit={handleConfirmSubmit}
                noValidate
                className="surface-card space-y-6 rounded-3xl p-5 sm:p-8"
              >
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    {UI_TEXT.booking.step4Title[language]}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {language === 'ar'
                      ? 'أدخل اسمك ورقم جوالك لتثبيت موعدك وإصدار تذكرة QR مباشرة.'
                      : 'Enter your name and mobile number to lock your appointment and issue your QR pass.'}
                  </p>
                </div>

                {/* Honeypot anti-spam field */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-9999px',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                  }}
                >
                  <label htmlFor="tahdeeb-website-field">Website</label>
                  <input
                    id="tahdeeb-website-field"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {formError && (
                  <motion.div
                    key={`err-${shakeSeq}`}
                    role="alert"
                    animate={{ x: [0, -10, 10, -6, 6, -3, 0] }}
                    transition={{ duration: 0.36 }}
                    className="flex items-center gap-2.5 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--accent-text)]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                    <span>{formError}</span>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <motion.div
                    key={`name-${shakeSeq}`}
                    animate={fieldErrors.customerName ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
                    transition={{ duration: 0.36 }}
                  >
                    <label
                      htmlFor="booking-name"
                      className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {UI_TEXT.header.fullName[language]} *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.customerName)}
                      value={bookingDraft.customerName}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      onChange={(e) => {
                        updateDraft({ customerName: e.target.value });
                        if (fieldErrors.customerName) {
                          setFieldErrors((p) => ({ ...p, customerName: undefined }));
                        }
                      }}
                      placeholder={UI_TEXT.booking.namePlaceholder[language]}
                      className={`h-12 w-full rounded-2xl bg-[var(--bg-input)] px-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-sm ${
                        fieldErrors.customerName
                          ? 'ring-1 ring-[#C42E1B]'
                          : 'focus:ring-1 focus:ring-[#A92616]'
                      }`}
                    />
                    {fieldErrors.customerName && (
                      <p role="alert" className="mt-1.5 text-xs text-[var(--accent-text)]">
                        {fieldErrors.customerName}
                      </p>
                    )}
                  </motion.div>

                  <motion.div
                    key={`phone-${shakeSeq}`}
                    animate={fieldErrors.customerPhone ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
                    transition={{ duration: 0.36 }}
                  >
                    <label
                      htmlFor="booking-phone"
                      className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {UI_TEXT.header.phone[language]} *
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      dir="ltr"
                      required
                      maxLength={20}
                      autoComplete="tel"
                      aria-invalid={Boolean(fieldErrors.customerPhone)}
                      value={bookingDraft.customerPhone}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      onChange={(e) => {
                        updateDraft({ customerPhone: e.target.value });
                        if (fieldErrors.customerPhone) {
                          setFieldErrors((p) => ({ ...p, customerPhone: undefined }));
                        }
                      }}
                      placeholder={UI_TEXT.booking.phonePlaceholder[language]}
                      className={`h-12 w-full rounded-2xl bg-[var(--bg-input)] px-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-sm ${
                        fieldErrors.customerPhone
                          ? 'ring-1 ring-[#C42E1B]'
                          : 'focus:ring-1 focus:ring-[#A92616]'
                      }`}
                    />
                    {fieldErrors.customerPhone && (
                      <p role="alert" className="mt-1.5 text-xs text-[var(--accent-text)]">
                        {fieldErrors.customerPhone}
                      </p>
                    )}
                  </motion.div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    {language === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (Optional)'}
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={400}
                    value={bookingDraft.notes}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    onChange={(e) => updateDraft({ notes: e.target.value })}
                    placeholder={
                      language === 'ar'
                        ? 'أي ملاحظة تود إبلاغ الحلاق بها قبل الموعد...'
                        : 'Any note you would like your barber to know...'
                    }
                    className="w-full rounded-2xl bg-[var(--bg-input)] p-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#A92616] sm:text-sm"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="btn-glass inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <BackIcon className="h-4 w-4" strokeWidth={1.6} />
                    {UI_TEXT.booking.back[language]}
                  </button>
                  <button
                    type="submit"
                    className="cta-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-9 text-sm font-bold"
                  >
                    <Scissors className="h-4 w-4" strokeWidth={1.7} />
                    {bookingDraft.reschedulingBookingId
                      ? UI_TEXT.booking.confirmRescheduleCta[language]
                      : language === 'ar'
                      ? 'تأكيد الموعد الآن'
                      : 'Confirm Appointment'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Sticky Desktop Summary */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="surface-card sticky top-24 rounded-3xl p-6">
            {renderSummaryBody()}
          </div>
        </aside>
      </div>

      {/* Single Unified Grounded Mobile Checkout Bar (no prices!) */}
      <AnimatePresence>
        {!isInputFocused && (
          <motion.div
            initial={{ y: 96, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 96, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-x-0 bottom-0 z-50 bg-[var(--bg-surface)]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
            style={{ borderTop: '1px solid var(--divider)' }}
          >
            <div className="mx-auto flex max-w-md items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen(true)}
                aria-expanded={mobileSummaryOpen}
                className="flex min-h-[48px] min-w-0 flex-1 flex-col justify-center rounded-2xl px-2 text-start"
              >
                <span className="flex items-center gap-1.5 truncate text-sm font-bold text-[var(--text-primary)]">
                  <span className="truncate">
                    {selectedBarber
                      ? selectedBarber.name[language].split(' ')[0]
                      : UI_TEXT.booking.anyBarber[language]}
                  </span>
                  <ChevronUp className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.8} />
                </span>
                <span className="truncate text-[11px] text-[var(--text-secondary)]">
                  {bookingDraft.startTime
                    ? `${formatTimeDisplay(bookingDraft.startTime, language)}`
                    : formatDisplayDate(bookingDraft.date, language)}
                </span>
              </button>

              {bookingDraft.step < 3 ? (
                <button
                  type="button"
                  disabled={!canProceedFromStep(bookingDraft.step)}
                  onClick={() => goToStep((bookingDraft.step + 1) as 1 | 2 | 3)}
                  className="cta-primary inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold disabled:opacity-40 sm:px-6 sm:text-sm"
                >
                  <span>{getNextStepCtaLabel(bookingDraft.step as 1 | 2)}</span>
                  <NextIcon className="h-4 w-4" strokeWidth={1.8} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                    handleConfirmSubmit(fakeEvent);
                  }}
                  className="cta-primary inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold"
                >
                  <Scissors className="h-4 w-4" strokeWidth={1.7} />
                  {language === 'ar' ? 'تأكيد الموعد' : 'Confirm'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Summary Bottom Sheet */}
      <AnimatePresence>
        {mobileSummaryOpen && (
          <div className="fixed inset-0 z-[85] flex items-end lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileSummaryOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              style={{ y: sheetY }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={sheetDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 260 }}
              dragElastic={{ top: 0.04, bottom: 0.45 }}
              onDragEnd={handleSheetDragEnd}
              className="relative z-10 w-full rounded-t-3xl bg-[var(--bg-surface)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 shadow-2xl"
            >
              <div
                onPointerDown={(e) => sheetDragControls.start(e)}
                className="flex cursor-grab touch-none justify-center py-2"
              >
                <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
              </div>
              {renderSummaryBody()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
