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
  CreditCard,
  MapPin,
  MessageCircle,
  Moon,
  Scissors,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { CATEGORY_LABELS, formatSelectedServicesCount, UI_TEXT } from '../data/translations';
import { ServiceCategory, SlotPeriod } from '../types/booking';
import {
  formatDisplayDate,
  formatTimeDisplay,
  getBarberDaySlots,
  getCoveredSlots,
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

const STEP_CATS: ServiceCategory[] = ['all', 'haircuts', 'skin-fade', 'beard', 'vip', 'skincare', 'kids'];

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

export const BookingPage: React.FC = () => {
  const {
    language,
    dir,
    selectedBranch,
    barbers,
    services,
    styles,
    bookings,
    manualBlocks,
    bookingDraft,
    draftServices,
    draftTotalDuration,
    draftTotalPrice,
    lastConfirmedBooking,
    updateDraft,
    toggleDraftService,
    confirmBooking,
    cancelReschedule,
    clearLastConfirmed,
    navigateTo,
    goBack,
    registerBackHandler,
  } = useBooking();

  const [serviceCat, setServiceCat] = useState<ServiceCategory>('all');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [shakeSeq, setShakeSeq] = useState(0);
  const [honeypot, setHoneypot] = useState('');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const prevStepRef = useRef<number>(bookingDraft.step);
  const [stepDirection, setStepDirection] = useState<number>(1);
  const sheetY = useMotionValue(0);
  const dragControls = useDragControls();

  const scrollToTopClean = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  useEffect(() => {
    scrollToTopClean();
    setIsInputFocused(false);
  }, [bookingDraft.step, lastConfirmedBooking]);

  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    const dirSign = nextStep >= prevStepRef.current ? 1 : -1;
    setStepDirection(dir === 'rtl' ? -dirSign : dirSign);
    prevStepRef.current = nextStep;
    updateDraft({ step: nextStep });
    scrollToTopClean();
  };

  // Register booking wizard back handler so edge-swipe steps cleanly 4 -> 3 -> 2 -> 1
  useEffect(() => {
    return registerBackHandler('booking-wizard', () => {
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
  }, [registerBackHandler, lastConfirmedBooking, bookingDraft.step, clearLastConfirmed]);

  const getNextStepCtaLabel = (step: 1 | 2 | 3): string => {
    if (step === 1) {
      return language === 'ar' ? 'التالي: اختر الحلاق' : 'Next: Choose Barber';
    }
    if (step === 2) {
      return language === 'ar' ? 'التالي: التاريخ والوقت' : 'Next: Date & Time';
    }
    return language === 'ar' ? 'التالي: بيانات الحجز' : 'Next: Your Details';
  };

  const effectiveDuration = draftTotalDuration > 0 ? draftTotalDuration : 30;
  const excludeBookingId = bookingDraft.reschedulingBookingId || null;

  const calendarDays = useMemo(() => getNextNDays(14, language), [language]);

  const selectedStyle = useMemo(
    () => styles.find((s) => s.id === bookingDraft.styleId) ?? null,
    [styles, bookingDraft.styleId]
  );

  const selectedBarber = useMemo(
    () =>
      bookingDraft.barberId === 'any'
        ? null
        : barbers.find((b) => b.id === bookingDraft.barberId) ?? null,
    [barbers, bookingDraft.barberId]
  );

  const filteredServices = useMemo(
    () => (serviceCat === 'all' ? services : services.filter((s) => s.category === serviceCat)),
    [services, serviceCat]
  );

  const liveSlots = useMemo(() => {
    if (bookingDraft.barberId === 'any') {
      return getMergedAnyBarberSlots({
        barbers,
        date: bookingDraft.date,
        durationMinutes: effectiveDuration,
        bookings,
        manualBlocks,
        excludeBookingId,
      });
    }
    if (!selectedBarber) return [];
    return getBarberDaySlots({
      barber: selectedBarber,
      date: bookingDraft.date,
      durationMinutes: effectiveDuration,
      bookings,
      manualBlocks,
      excludeBookingId,
    });
  }, [
    bookingDraft.barberId,
    bookingDraft.date,
    barbers,
    selectedBarber,
    effectiveDuration,
    bookings,
    manualBlocks,
    excludeBookingId,
  ]);

  const coveredSelectedSlots = useMemo(() => {
    if (!bookingDraft.startTime) return new Set<string>();
    return new Set(getCoveredSlots(bookingDraft.startTime, effectiveDuration));
  }, [bookingDraft.startTime, effectiveDuration]);

  const slotsByPeriod = useMemo(() => {
    const groups: Record<SlotPeriod, typeof liveSlots> = {
      morning: [],
      afternoon: [],
      evening: [],
    };
    for (const s of liveSlots) {
      groups[s.period].push(s);
    }
    return groups;
  }, [liveSlots]);

  const assignedBarberForSlot = useMemo(() => {
    if (!bookingDraft.startTime) return selectedBarber;
    if (selectedBarber) return selectedBarber;
    const match = liveSlots.find((s) => s.time === bookingDraft.startTime);
    return match?.assignedBarberId
      ? barbers.find((b) => b.id === match.assignedBarberId) ?? null
      : null;
  }, [bookingDraft.startTime, selectedBarber, liveSlots, barbers]);

  const barberIsOffSelectedDate =
    selectedBarber !== null && !isBarberWorkingOnDate(selectedBarber, bookingDraft.date);

  const canProceedFromStep = (step: 1 | 2 | 3 | 4): boolean => {
    if (step === 1) return bookingDraft.serviceIds.length > 0;
    if (step === 2) return true;
    if (step === 3) return Boolean(bookingDraft.startTime);
    return true;
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    const res = confirmBooking(honeypot);
    if (!res.ok) {
      if (res.error === 'spam_blocked') {
        setFormError(
          language === 'ar' ? 'تعذر معالجة الطلب. حاول مجدداً.' : 'Unable to process submission.'
        );
        return;
      }
      if (res.fieldErrors) {
        setFieldErrors(res.fieldErrors);
        setShakeSeq((s) => s + 1);
      }
      if (res.error === 'rate_limit') {
        setFormError(res.fieldErrors?.rateLimit ?? null);
      } else if (res.error === 'invalid_name') {
        setFormError(res.fieldErrors?.customerName ?? UI_TEXT.booking.validationName[language]);
      } else if (res.error === 'invalid_phone') {
        setFormError(res.fieldErrors?.customerPhone ?? UI_TEXT.booking.validationPhone[language]);
      } else if (res.error === 'slot_unavailable') {
        setFormError(UI_TEXT.booking.validationSlot[language]);
        goToStep(3);
        updateDraft({ startTime: null });
      } else if (res.error === 'missing_services') {
        goToStep(1);
      } else {
        goToStep(3);
      }
    }
  };

  const handleSheetDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = sheetY.getVelocity();
    if (info.offset.y > 100 || velocity > 440) {
      animate(sheetY, 520, { type: 'spring', duration: 0.5, bounce: 0, velocity });
      window.setTimeout(() => {
        sheetY.set(0);
        setMobileSummaryOpen(false);
      }, 180);
    } else {
      animate(sheetY, 0, { type: 'spring', duration: 0.5, bounce: 0, velocity });
    }
  };

  const reschedulingTarget = useMemo(
    () =>
      bookingDraft.reschedulingBookingId
        ? bookings.find((b) => b.id === bookingDraft.reschedulingBookingId) ?? null
        : null,
    [bookings, bookingDraft.reschedulingBookingId]
  );

  // Confirmation Screen
  if (lastConfirmedBooking) {
    const confirmedBarber = barbers.find((b) => b.id === lastConfirmedBooking.barberId);
    const confirmedServices = lastConfirmedBooking.serviceIds
      .map((id) => services.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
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
                className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[var(--bg-elevated)] px-5 text-xs font-semibold text-[#E5C98B] transition hover:opacity-90"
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
                    containerClassName="h-10 w-10 rounded-full shrink-0"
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

            <div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {UI_TEXT.booking.step1[language]}
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                {confirmedServices.map((s) => s.name[language]).join(' + ')}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {UI_TEXT.booking.totalPrice[language]}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-[var(--text-primary)]">
                {lastConfirmedBooking.totalPrice} {UI_TEXT.currency[language]}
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
                  confirmedServices,
                  selectedBranch,
                  language
                )
              }
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--bg-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90"
            >
              <CalendarPlus className="h-4 w-4" strokeWidth={1.6} />
              {UI_TEXT.booking.addToCalendar[language]}
            </button>

            <a
              href={buildWhatsAppShareUrl(
                lastConfirmedBooking,
                confirmedBarber,
                confirmedServices,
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
              className="min-h-[48px] rounded-full bg-[var(--bg-subtle)] px-6 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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

  const stepsMeta: { step: 1 | 2 | 3 | 4; label: string }[] = [
    { step: 1, label: UI_TEXT.booking.step1[language] },
    { step: 2, label: UI_TEXT.booking.step2[language] },
    { step: 3, label: UI_TEXT.booking.step3[language] },
    { step: 4, label: UI_TEXT.booking.step4[language] },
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

      <div className="space-y-2">
        {draftServices.length === 0 ? (
          <p className="rounded-2xl bg-[var(--bg-subtle)] p-3.5 text-center text-xs text-[var(--text-muted)]">
            {UI_TEXT.booking.noServicesYet[language]}
          </p>
        ) : (
          draftServices.map((srv) => (
            <div
              key={srv.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--text-primary)]">
                  {srv.name[language]}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {srv.durationMinutes} {UI_TEXT.minUnit[language]}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  {srv.price} {UI_TEXT.currency[language]}
                </span>
                <button
                  type="button"
                  onClick={() => toggleDraftService(srv.id)}
                  aria-label={language === 'ar' ? 'إزالة الخدمة' : 'Remove service'}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-text)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedStyle && (
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg-subtle)] p-2.5">
          <LuxuryImage
            src={selectedStyle.image}
            alt={selectedStyle.name[language]}
            width={88}
            height={88}
            containerClassName="h-11 w-11 rounded-xl shrink-0"
            className="object-cover object-top"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-[var(--text-muted)]">
              {UI_TEXT.booking.styleLabel[language]}
            </p>
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {selectedStyle.name[language]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateDraft({ styleId: undefined })}
            aria-label={language === 'ar' ? 'إزالة القصة المرجعية' : 'Remove style'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      )}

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
                minutesToTime(timeToMinutes(bookingDraft.startTime) + effectiveDuration),
                language
              )}
            </p>
          ) : (
            <p className="text-[var(--text-muted)]">{UI_TEXT.booking.notSelectedYet[language]}</p>
          )}
        </div>
      </div>

      <div className="space-y-2 pt-3" style={{ borderTop: '1px solid var(--divider)' }}>
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>{UI_TEXT.booking.totalDuration[language]}</span>
          <span className="font-semibold text-[var(--text-primary)]">
            {draftTotalDuration} {UI_TEXT.minUnit[language]}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {UI_TEXT.booking.totalPrice[language]}
          </span>
          <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
            {draftTotalPrice}{' '}
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {UI_TEXT.currency[language]}
            </span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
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
          {bookingDraft.step} / 4
        </span>
      </div>

      <div className="mb-6 lg:mb-8">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          {UI_TEXT.booking.title[language]}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {UI_TEXT.booking.subtitle[language]}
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
            className="min-h-[38px] rounded-full bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            {UI_TEXT.booking.cancelReschedule[language]}
          </button>
        </div>
      )}

      {/* Clean 2x2 Mobile / Horizontal Desktop Stepper */}
      <div className="mb-8 grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:overflow-x-auto sm:no-scrollbar sm:pb-1">
        {stepsMeta.map((item, idx) => {
          const isCurrent = bookingDraft.step === item.step;
          const isCompleted = bookingDraft.step > item.step;
          const clickable =
            item.step === 1 ||
            (item.step === 2 && bookingDraft.serviceIds.length > 0) ||
            (item.step === 3 && bookingDraft.serviceIds.length > 0) ||
            (item.step === 4 && bookingDraft.serviceIds.length > 0 && Boolean(bookingDraft.startTime));

          return (
            <React.Fragment key={item.step}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && goToStep(item.step)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold sm:shrink-0 sm:justify-start sm:gap-2.5 sm:px-4 sm:text-sm ${
                  isCurrent
                    ? 'bg-[#A92616] text-white'
                    : isCompleted
                    ? 'text-emerald-400'
                    : clickable
                    ? 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-60'
                }`}
                style={
                  isCompleted && !isCurrent
                    ? {
                        backgroundColor: 'var(--status-open-bg)',
                        color: 'var(--status-open-text)',
                      }
                    : undefined
                }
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
                <div className="hidden h-px w-5 shrink-0 bg-[var(--divider)] sm:block sm:w-8" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Split-Screen Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="overflow-x-clip lg:col-span-8">
          <AnimatePresence mode="wait" custom={stepDirection}>
            {/* STEP 1 */}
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
                    {UI_TEXT.booking.step1Title[language]}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {UI_TEXT.booking.step1Desc[language]}
                  </p>
                </div>

                <div data-swipe-ignore="true" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {STEP_CATS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setServiceCat(cat)}
                      className={`min-h-[40px] shrink-0 rounded-full px-4 text-xs font-semibold ${
                        serviceCat === cat
                          ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {CATEGORY_LABELS[cat][language]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {filteredServices.map((srv) => {
                    const checked = bookingDraft.serviceIds.includes(srv.id);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => toggleDraftService(srv.id)}
                        className={`flex items-start gap-3.5 rounded-2xl p-3.5 text-start ${
                          checked
                            ? 'bg-[var(--accent-soft)] ring-1 ring-[#A92616]'
                            : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <LuxuryImage
                          src={srv.image}
                          alt={srv.name[language]}
                          width={120}
                          height={140}
                          containerClassName="h-16 w-14 shrink-0 rounded-xl"
                          className="object-cover object-top"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-[var(--text-primary)]">
                              {srv.name[language]}
                            </p>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                checked ? 'bg-[#A92616] text-white' : 'bg-[var(--bg-elevated)]'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                            {srv.shortDesc[language]}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                              <Clock className="h-3 w-3" strokeWidth={1.6} />
                              {srv.durationMinutes} {UI_TEXT.minUnit[language]}
                            </span>
                            <span className="font-bold text-[var(--text-primary)]">
                              {srv.price} {UI_TEXT.currency[language]}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4" style={{ borderTop: '1px solid var(--divider)' }}>
                  <div className="mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {UI_TEXT.booking.optionalStyleTitle[language]}
                    </h3>
                  </div>
                  <p className="mb-3 text-xs text-[var(--text-secondary)]">
                    {UI_TEXT.booking.optionalStyleDesc[language]}
                  </p>
                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                    {styles.map((style) => {
                      const active = bookingDraft.styleId === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => updateDraft({ styleId: active ? undefined : style.id })}
                          className={`group relative w-28 shrink-0 overflow-hidden rounded-2xl text-start ${
                            active ? 'ring-2 ring-[#A92616]' : ''
                          }`}
                        >
                          <div className="relative aspect-[3/4] w-full">
                            <LuxuryImage
                              src={style.image}
                              alt={style.name[language]}
                              width={220}
                              height={293}
                              containerClassName="h-full w-full"
                              className="object-cover object-top"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-transparent"
                            />
                            {active && (
                              <span className="absolute top-2 end-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#A92616] text-white">
                                <Check className="h-3 w-3" strokeWidth={2.5} />
                              </span>
                            )}
                            <p className="absolute bottom-2 inset-x-2 truncate text-[11px] font-semibold text-white">
                              {style.name[language]}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={!canProceedFromStep(1)}
                    onClick={() => goToStep(2)}
                    className="cta-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-8 text-sm font-bold disabled:opacity-40 sm:w-auto"
                  >
                    {getNextStepCtaLabel(1)}
                    <NextIcon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2 */}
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
                      effectiveDuration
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

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--bg-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90"
                  >
                    <BackIcon className="h-4 w-4" strokeWidth={1.6} />
                    {UI_TEXT.booking.back[language]}
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="cta-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold sm:flex-initial"
                  >
                    {getNextStepCtaLabel(2)}
                    <NextIcon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3 */}
            {bookingDraft.step === 3 && (
              <motion.div
                key="step-3"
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
                        onClick={() => {
                          updateDraft({ startTime: earliest.time });
                        }}
                        className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold ${
                          isPicked
                            ? 'cta-primary'
                            : 'btn-brass'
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
                      effectiveDuration,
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

                {effectiveDuration > 30 && (
                  <div className="flex items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                    <Clock className="h-4 w-4 shrink-0 text-[var(--accent-text)]" strokeWidth={1.6} />
                    <span>
                      {UI_TEXT.booking.durationHint[language]}{' '}
                      <strong className="text-[var(--text-primary)]">
                        {effectiveDuration} {UI_TEXT.minUnit[language]}
                      </strong>{' '}
                      ({Math.ceil(effectiveDuration / 30)}{' '}
                      {language === 'ar' ? 'فترات متتالية' : 'consecutive slots'}).
                    </span>
                  </div>
                )}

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
                  {effectiveDuration > 30 && (
                    <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="h-3.5 w-3.5 rounded border border-dashed border-amber-500/70" />
                      {UI_TEXT.booking.legendInsufficient[language]}
                    </span>
                  )}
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
                            <span className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                              <Icon className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
                              {period.label}
                            </span>
                            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                              {openCount} {UI_TEXT.booking.slotsLeft[language]}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                            {list.map((slot) => {
                              const isPrimarySelected = bookingDraft.startTime === slot.time;
                              const isCoveredSpan =
                                !isPrimarySelected && coveredSelectedSlots.has(slot.time);
                              const isAvailable = slot.status === 'available';
                              const isBooked = slot.status === 'booked';
                              const isBreak = slot.status === 'break';
                              const isInsufficient = slot.status === 'insufficient';

                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!isAvailable}
                                  onClick={() => updateDraft({ startTime: slot.time })}
                                  className={`relative flex min-h-[60px] flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center ${
                                    isPrimarySelected
                                      ? 'bg-[#A92616] text-white'
                                      : isCoveredSpan
                                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] ring-1 ring-[#A92616]/50'
                                      : isAvailable
                                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-white/10 hover:ring-[var(--text-muted)]'
                                      : isBreak
                                      ? 'slot-break-pattern cursor-not-allowed text-[var(--text-muted)] opacity-80'
                                      : isInsufficient
                                      ? 'cursor-not-allowed border border-dashed border-amber-500/45 bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-80'
                                      : 'cursor-not-allowed bg-[var(--bg-page)] text-[var(--text-muted)] opacity-55'
                                  }`}
                                >
                                  <span
                                    className={`text-xs font-bold tabular-nums sm:text-[13px] ${
                                      isBooked ? 'line-through' : ''
                                    }`}
                                  >
                                    {formatTimeDisplay(slot.time, language)}
                                  </span>

                                  {isBooked && (
                                    <span className="mt-1 rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold">
                                      {UI_TEXT.booking.bookedBadge[language]}
                                    </span>
                                  )}
                                  {isBreak && (
                                    <span className="mt-1 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold">
                                      {UI_TEXT.booking.breakBadge[language]}
                                    </span>
                                  )}
                                  {isInsufficient && (
                                    <span
                                      className="mt-1 text-[10px] font-semibold"
                                      style={{ color: 'var(--status-warn-text)' }}
                                    >
                                      {UI_TEXT.booking.insufficientBadge[language]}
                                    </span>
                                  )}
                                  {isCoveredSpan && (
                                    <span className="mt-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
                                      {language === 'ar' ? 'ضمن المدة' : 'Included'}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {bookingDraft.barberId === 'any' && assignedBarberForSlot && bookingDraft.startTime && (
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
                      width={72}
                      height={72}
                      containerClassName="h-9 w-9 rounded-full shrink-0"
                      className="object-cover object-top"
                    />
                    <div>
                      <span>{UI_TEXT.booking.autoAssignedNote[language]} </span>
                      <strong>{assignedBarberForSlot.name[language]}</strong>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--bg-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90"
                  >
                    <BackIcon className="h-4 w-4" strokeWidth={1.6} />
                    {UI_TEXT.booking.back[language]}
                  </button>
                  <button
                    type="button"
                    disabled={!canProceedFromStep(3)}
                    onClick={() => goToStep(4)}
                    className="cta-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold disabled:opacity-40 sm:flex-initial"
                  >
                    {getNextStepCtaLabel(3)}
                    <NextIcon className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4 */}
            {bookingDraft.step === 4 && (
              <motion.form
                id="booking-details-form"
                key="step-4"
                onSubmit={handleConfirm}
                noValidate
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
                    {UI_TEXT.booking.step4Title[language]}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {UI_TEXT.booking.step4Desc[language]}
                  </p>
                </div>

                <div aria-hidden="true" className="hidden">
                  <label htmlFor="groomer-website-field">Website</label>
                  <input
                    id="groomer-website-field"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {formError && (
                  <motion.div
                    key={`form-err-${shakeSeq}`}
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0, x: [0, -10, 10, -6, 6, -3, 0] }}
                    transition={{ duration: 0.36 }}
                    className="flex items-center gap-2.5 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-xs font-medium text-[var(--accent-text)]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                    <span>{formError}</span>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <motion.div
                    key={`field-name-${shakeSeq}`}
                    animate={
                      fieldErrors.customerName ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }
                    }
                    transition={{ duration: 0.36 }}
                  >
                    <label
                      htmlFor="booking-name"
                      className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {UI_TEXT.header.fullName[language]} *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      value={bookingDraft.customerName}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      aria-invalid={Boolean(fieldErrors.customerName)}
                      aria-describedby={fieldErrors.customerName ? 'err-name' : undefined}
                      onChange={(e) => {
                        updateDraft({ customerName: e.target.value });
                        if (fieldErrors.customerName) {
                          setFieldErrors((p) => ({ ...p, customerName: undefined }));
                        }
                      }}
                      placeholder={UI_TEXT.booking.namePlaceholder[language]}
                      className={`h-12 w-full rounded-2xl bg-[var(--bg-input)] px-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-sm ${
                        fieldErrors.customerName
                          ? 'ring-2 ring-[#C42E1B]'
                          : 'focus:ring-1 focus:ring-[#A92616]'
                      }`}
                    />
                    {fieldErrors.customerName && (
                      <p id="err-name" role="alert" className="mt-1.5 text-xs text-[var(--accent-text)]">
                        {fieldErrors.customerName}
                      </p>
                    )}
                  </motion.div>

                  <motion.div
                    key={`field-phone-${shakeSeq}`}
                    animate={
                      fieldErrors.customerPhone ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }
                    }
                    transition={{ duration: 0.36 }}
                  >
                    <label
                      htmlFor="booking-phone"
                      className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {UI_TEXT.header.phone[language]} *
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      dir="ltr"
                      value={bookingDraft.customerPhone}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      aria-invalid={Boolean(fieldErrors.customerPhone)}
                      aria-describedby={fieldErrors.customerPhone ? 'err-phone' : undefined}
                      onChange={(e) => {
                        updateDraft({ customerPhone: e.target.value });
                        if (fieldErrors.customerPhone) {
                          setFieldErrors((p) => ({ ...p, customerPhone: undefined }));
                        }
                      }}
                      placeholder={UI_TEXT.booking.phonePlaceholder[language]}
                      className={`h-12 w-full rounded-2xl bg-[var(--bg-input)] px-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-sm ${
                        fieldErrors.customerPhone
                          ? 'ring-2 ring-[#C42E1B]'
                          : 'focus:ring-1 focus:ring-[#A92616]'
                      }`}
                    />
                    {fieldErrors.customerPhone && (
                      <p id="err-phone" role="alert" className="mt-1.5 text-xs text-[var(--accent-text)]">
                        {fieldErrors.customerPhone}
                      </p>
                    )}
                  </motion.div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    {UI_TEXT.booking.notesLabel[language]}
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={400}
                    value={bookingDraft.notes}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    onChange={(e) => updateDraft({ notes: e.target.value })}
                    placeholder={UI_TEXT.booking.notesPlaceholder[language]}
                    className="w-full rounded-2xl bg-[var(--bg-input)] p-4 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#A92616] sm:text-sm"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {UI_TEXT.booking.quickNotes.map((chip, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          updateDraft({
                            notes: bookingDraft.notes
                              ? `${bookingDraft.notes}، ${chip[language]}`
                              : chip[language],
                          })
                        }
                        className="min-h-[40px] rounded-full bg-[var(--bg-subtle)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      >
                        + {chip[language]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
                    {UI_TEXT.booking.paymentLabel[language]}
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: 'shop' as const,
                          icon: Wallet,
                          title: UI_TEXT.booking.payAtShop[language],
                          desc: UI_TEXT.booking.payAtShopDesc[language],
                        },
                        {
                          id: 'online_preview' as const,
                          icon: CreditCard,
                          title: UI_TEXT.booking.payOnline[language],
                          desc: UI_TEXT.booking.payOnlineDesc[language],
                        },
                      ] as const
                    ).map((opt) => {
                      const active = bookingDraft.paymentMethod === opt.id;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateDraft({ paymentMethod: opt.id })}
                          className={`flex items-start gap-3 rounded-2xl p-4 text-start ${
                            active
                              ? 'bg-[var(--accent-soft)] ring-1 ring-[#A92616]'
                              : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              active ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                            }`}
                            strokeWidth={1.6}
                          />
                          <div>
                            <p className="text-sm font-bold text-[var(--text-primary)]">
                              {opt.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--bg-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90"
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
                      : UI_TEXT.booking.confirmCta[language]}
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

      {/* Single Unified Grounded Mobile Checkout Bar (hides cleanly while typing) */}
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
                <span className="flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                  <span>
                    {draftTotalPrice} {UI_TEXT.currency[language]}
                  </span>
                  <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.8} />
                </span>
                <span className="truncate text-[11px] text-[var(--text-secondary)]">
                  {draftServices.length > 0
                    ? `${draftTotalDuration} ${UI_TEXT.minUnit[language]}${
                        bookingDraft.startTime
                          ? ` • ${formatTimeDisplay(bookingDraft.startTime, language)}`
                          : ''
                      }`
                    : UI_TEXT.booking.summaryTitle[language]}
                </span>
              </button>

              {bookingDraft.step < 4 ? (
                <button
                  type="button"
                  disabled={!canProceedFromStep(bookingDraft.step)}
                  onClick={() => goToStep((bookingDraft.step + 1) as 1 | 2 | 3 | 4)}
                  className="cta-primary inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold disabled:opacity-40 sm:px-6 sm:text-sm"
                >
                  <span>{getNextStepCtaLabel(bookingDraft.step as 1 | 2 | 3)}</span>
                  <NextIcon className="h-4 w-4" strokeWidth={1.8} />
                </button>
              ) : (
                <button
                  type="submit"
                  form="booking-details-form"
                  className="cta-primary inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold"
                >
                  <Scissors className="h-4 w-4" strokeWidth={1.7} />
                  <span>
                    {bookingDraft.reschedulingBookingId
                      ? UI_TEXT.booking.confirmRescheduleCta[language]
                      : UI_TEXT.booking.confirmCta[language]}
                  </span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* True Opaque Full-Backdrop Mobile Summary Bottom Sheet */}
      <AnimatePresence>
        {mobileSummaryOpen && (
          <div className="fixed inset-0 z-[85] flex items-end lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileSummaryOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              style={{ y: sheetY }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 320 }}
              dragElastic={{ top: 0.05, bottom: 0.45 }}
              onDragEnd={handleSheetDragEnd}
              className="relative z-10 flex max-h-[84vh] w-full flex-col rounded-t-3xl bg-[var(--bg-surface)] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl"
            >
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex shrink-0 cursor-grab touch-none justify-center pt-3 pb-2"
              >
                <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
                {renderSummaryBody()}
              </div>

              <div
                className="shrink-0 bg-[var(--bg-surface)] px-5 pt-3 pb-2"
                style={{ borderTop: '1px solid var(--divider)' }}
              >
                <button
                  type="button"
                  onClick={() => setMobileSummaryOpen(false)}
                  className="cta-primary min-h-[46px] w-full rounded-full text-sm font-bold"
                >
                  {language === 'ar' ? 'إغلاق الملخص' : 'Close Summary'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
