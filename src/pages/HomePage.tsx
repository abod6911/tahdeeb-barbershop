import React, { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  Star,
  Users,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { FAQS, HERO_IMAGE, SHOP_REVIEWS, SPOTLIGHT_IMAGE } from '../data/seedData';
import { DAY_NAMES_FULL, UI_TEXT } from '../data/translations';
import { StyleItem } from '../types/booking';
import {
  formatTimeDisplay,
  getMergedAnyBarberSlots,
  getNextAvailableSlot,
  getTodayLocal,
} from '../utils/slotEngine';
import { LuxuryImage } from '../components/LuxuryImage';
import { DetailModal } from '../components/DetailModal';
import { BarberProfileModal } from '../components/BarberProfileModal';
import { CountUpNumber } from '../components/CountUpNumber';
import { RubberBandCarousel } from '../components/RubberBandCarousel';
import { Tooltip } from '../components/Tooltip';

export const HomePage: React.FC = () => {
  const {
    language,
    dir,
    branches,
    selectedBranch,
    setBranch,
    barbers,
    styles,
    bookings,
    manualBlocks,
    userProfile,
    navigateTo,
    startBookingWithStyle,
    startBookingWithBarber,
  } = useBooking();

  const prefersReduced = useReducedMotion();
  const [selectedStyle, setSelectedStyle] = useState<StyleItem | null>(null);
  const [selectedBarberId, setSelectedBarberId] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQS[0]?.id ?? null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Cursor-reactive 3D parallax values for Hero preview (respects reduced motion)
  const heroRef = useRef<HTMLElement>(null);
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 120, damping: 24, mass: 0.5 });
  const mouseY = useSpring(rawMouseY, { stiffness: 120, damping: 24, mass: 0.5 });

  const bgShiftX = useTransform(mouseX, [-1, 1], prefersReduced ? [0, 0] : [10, -10]);
  const bgShiftY = useTransform(mouseY, [-1, 1], prefersReduced ? [0, 0] : [7, -7]);
  const cardRotateY = useTransform(mouseX, [-1, 1], prefersReduced ? [0, 0] : [-4.5, 4.5]);
  const cardRotateX = useTransform(mouseY, [-1, 1], prefersReduced ? [0, 0] : [3.5, -3.5]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawMouseX.set(nx);
    rawMouseY.set(ny);
  };

  const handleHeroMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  const todayStr = getTodayLocal();
  const todayIdx = new Date().getDay();
  const todayHours = selectedBranch.weeklyHours.find((h) => h.dayIndex === todayIdx);
  const currentHour = new Date().getHours();
  const openHour = todayHours ? Number(todayHours.open.split(':')[0]) : 10;
  const closeHour = todayHours ? Number(todayHours.close.split(':')[0]) : 23;
  const isOpenNow = Boolean(
    todayHours && !todayHours.closed && currentHour >= openHour && currentHour < closeHour
  );

  const trendingStyles = useMemo(() => styles.filter((s) => s.trending), [styles]);
  const featuredBarbers = useMemo(() => barbers.slice(0, 4), [barbers]);
  const activeBarberModal = useMemo(
    () => barbers.find((b) => b.id === selectedBarberId) ?? null,
    [barbers, selectedBarberId]
  );

  // Live product metrics computed from actual schedule state
  const liveMetrics = useMemo(() => {
    const mergedToday = getMergedAnyBarberSlots({
      barbers,
      date: todayStr,
      durationMinutes: 30,
      bookings,
      manualBlocks,
    });
    const openToday = mergedToday.filter((s) => s.status === 'available').length;
    const onDutyBarbers = barbers
      .filter((b) => b.workingDays.includes(todayIdx))
      .slice(0, 3)
      .map((barber) => ({
        barber,
        nextSlot: getNextAvailableSlot(barber, bookings, manualBlocks, 30),
      }));

    // 7 two-hour availability windows using real open slots
    const windows = [
      { hour: 10, labelAr: '10ص', labelEn: '10a' },
      { hour: 12, labelAr: '12م', labelEn: '12p' },
      { hour: 14, labelAr: '2م', labelEn: '2p' },
      { hour: 16, labelAr: '4م', labelEn: '4p' },
      { hour: 18, labelAr: '6م', labelEn: '6p' },
      { hour: 20, labelAr: '8م', labelEn: '8p' },
      { hour: 22, labelAr: '10م', labelEn: '10p' },
    ];
    const rawCounts = windows.map((w) => {
      const openCount = mergedToday.filter((slot) => {
        if (slot.status !== 'available') return false;
        const h = Number(slot.time.split(':')[0]);
        return h >= w.hour && h < w.hour + 2;
      }).length;
      const totalCount = mergedToday.filter((slot) => {
        const h = Number(slot.time.split(':')[0]);
        return h >= w.hour && h < w.hour + 2;
      }).length;
      return { ...w, openCount, totalCount };
    });
    const maxOpen = Math.max(1, ...rawCounts.map((b) => b.openCount));
    const hourlyBars = rawCounts.map((b) => ({
      ...b,
      pct: b.openCount === 0 ? 10 : Math.max(22, Math.round((b.openCount / maxOpen) * 100)),
    }));

    return { openToday, onDutyBarbers, hourlyBars };
  }, [barbers, bookings, manualBlocks, todayStr, todayIdx]);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    if (!carouselRef.current) return;
    const step = 320;
    const sign = dir === 'rtl' ? (direction === 'next' ? -1 : 1) : direction === 'next' ? 1 : -1;
    carouselRef.current.scrollBy({ left: sign * step, behavior: 'smooth' });
  };

  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="w-full">
      {/* A. Full-Bleed Editorial Hero (No eyebrow, single dominant CTA, headline stall, 3D cursor parallax + grain) */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="grain-overlay relative min-h-[82vh] w-full overflow-hidden bg-[#0B0B0D] lg:min-h-[88vh]"
      >
        {/* Parallax Background Photography */}
        <motion.div
          style={{ x: bgShiftX, y: bgShiftY }}
          initial={prefersReduced ? { opacity: 1 } : { scale: 1.07, opacity: 0.72 }}
          animate={{ scale: 1.04, opacity: 1 }}
          transition={{ duration: 1.15, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-[-16px]"
        >
          <LuxuryImage
            src={HERO_IMAGE}
            alt={
              language === 'ar'
                ? 'تصميم داخلي فاخر لصالون تَهْذِيب بإضاءة هادئة ومقعد حلاقة أسود'
                : 'Moody dark luxury interior of TAHDEEB barbershop lounge with black leather chair'
            }
            width={1600}
            height={900}
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center"
            priority
          />
        </motion.div>

        {/* Refined Atmospheric Gradients (no harsh neon glows) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1]"
          style={{
            background:
              dir === 'rtl'
                ? 'linear-gradient(to left, rgba(11,11,13,0.93) 0%, rgba(11,11,13,0.72) 52%, rgba(11,11,13,0.34) 100%)'
                : 'linear-gradient(to right, rgba(11,11,13,0.93) 0%, rgba(11,11,13,0.72) 52%, rgba(11,11,13,0.34) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-t from-[var(--bg-page)] via-transparent to-[#0B0B0D]/40"
        />

        <div className="relative z-10 mx-auto grid min-h-[80vh] max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-28 pt-20 sm:px-6 lg:min-h-[88vh] lg:grid-cols-12 lg:px-8 lg:pb-24 lg:pt-24">
          {/* Headline & One Primary CTA (Staggered with deliberate headline stall) */}
          <div className="lg:col-span-7">
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.32, 0.72, 0, 1] }}
              className="whitespace-pre-line font-display text-4xl font-extrabold leading-[1.22] text-white sm:text-5xl lg:text-[60px]"
            >
              {UI_TEXT.hero.headline[language]}
            </motion.h1>

            {/* Deliberate brief pause (~350ms after headline settles) before supporting content */}
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.78, ease: [0.32, 0.72, 0, 1] }}
              className="mt-7 max-w-xl text-base leading-[1.8] text-[#D0D0D8] sm:text-lg"
            >
              {UI_TEXT.hero.subtitle[language]}
            </motion.p>

            {/* Single Dominant Primary CTA + Quiet Secondary Link */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.94, ease: [0.32, 0.72, 0, 1] }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <button
                type="button"
                onClick={() => navigateTo('book')}
                className="cta-primary inline-flex items-center justify-center gap-3 rounded-full px-10 py-4 text-base font-bold"
              >
                <Scissors className="h-5 w-5" strokeWidth={1.7} />
                {UI_TEXT.hero.primaryCta[language]}
              </button>

              <button
                type="button"
                onClick={() => navigateTo('barbers')}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#D4D4DC] underline-offset-4 transition hover:text-white hover:underline"
              >
                {UI_TEXT.hero.secondaryCta[language]}
                <ForwardIcon className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </motion.div>
          </div>

          {/* Live Animated Hero Schedule Preview (3D Cursor-Reactive Parallax) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 1.08, ease: [0.32, 0.72, 0, 1] }}
            className="hidden lg:col-span-5 lg:block"
            style={{ perspective: 1100 }}
          >
            <motion.div
              style={{
                rotateX: cardRotateX,
                rotateY: cardRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative overflow-hidden rounded-[28px] bg-[#111114]/92 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.07] backdrop-blur-2xl"
            >
              {/* Delicate top brass hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059]/45 to-transparent"
              />

              <div className="relative z-10 space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-[#C5A059]">
                      {selectedBranch.name[language]}
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-white">
                      {language === 'ar' ? 'مواعيد اليوم' : 'Today’s Chairs'}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-[#D4D4DC]">
                    {isOpenNow && todayHours
                      ? language === 'ar'
                        ? `مفتوح حتى ${formatTimeDisplay(todayHours.close, 'ar')}`
                        : `Open until ${formatTimeDisplay(todayHours.close, 'en')}`
                      : UI_TEXT.hero.closedNow[language]}
                  </span>
                </div>

                {/* Interactive On-Duty Barbers List */}
                <div className="space-y-2.5">
                  {liveMetrics.onDutyBarbers.map(({ barber, nextSlot }) => (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => startBookingWithBarber(barber.id)}
                      className="group flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] px-3.5 py-2.5 text-start transition hover:bg-white/[0.07]"
                    >
                      <LuxuryImage
                        src={barber.avatar}
                        alt={barber.name[language]}
                        width={80}
                        height={80}
                        containerClassName="h-10 w-10 shrink-0 rounded-full ring-1 ring-white/10"
                        className="object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">
                          {barber.name[language]}
                        </p>
                        <p className="truncate text-[11px] text-[#A1A1AA]">
                          {barber.specialty[language]}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="rounded-full bg-[#C5A059]/12 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#E5C98B]">
                          {nextSlot
                            ? formatTimeDisplay(nextSlot.time, language)
                            : UI_TEXT.home.fullyBookedToday[language]}
                        </span>
                        {dir === 'rtl' ? (
                          <ChevronLeft
                            className="h-3.5 w-3.5 text-[#71717A] transition group-hover:-translate-x-0.5 group-hover:text-white"
                            strokeWidth={1.8}
                          />
                        ) : (
                          <ChevronRight
                            className="h-3.5 w-3.5 text-[#71717A] transition group-hover:translate-x-0.5 group-hover:text-white"
                            strokeWidth={1.8}
                          />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Architectural Hourly Availability Bars */}
                <div className="rounded-2xl bg-white/[0.025] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#A1A1AA]">
                      {language === 'ar' ? 'التوافر حسب الساعة' : 'Hourly Availability'}
                    </span>
                    <span className="font-semibold tabular-nums text-white">
                      <CountUpNumber value={liveMetrics.openToday} delayMs={1150} />{' '}
                      <span className="font-normal text-[#A1A1AA]">
                        {language === 'ar' ? 'موعد متاح' : 'open'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-7 items-end gap-2">
                    {liveMetrics.hourlyBars.map((bar, idx) => (
                      <div key={bar.hour} className="flex flex-col items-center gap-2">
                        <div className="flex h-16 w-full items-end overflow-hidden rounded-full bg-white/[0.05]">
                          <motion.div
                            initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{
                              duration: 0.55,
                              delay: 1.15 + idx * 0.06,
                              ease: [0.32, 0.72, 0, 1],
                            }}
                            style={{
                              height: `${bar.pct}%`,
                              transformOrigin: 'bottom',
                              background:
                                bar.openCount === 0
                                  ? 'rgba(255,255,255,0.1)'
                                  : 'linear-gradient(to top, #A92616 0%, #C5A059 100%)',
                            }}
                            className="w-full rounded-full"
                          />
                        </div>
                        <span className="text-[10px] tabular-nums text-[#8F8F99]">
                          {language === 'ar' ? bar.labelAr : bar.labelEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Refined Footer Strip */}
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs">
                  <div className="flex items-center gap-1.5 text-[#D4D4DC]">
                    <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" strokeWidth={1.6} />
                    <span className="font-bold tabular-nums text-white">
                      {selectedBranch.rating.toFixed(1)}
                    </span>
                    <span className="text-[#8F8F99]">
                      ({selectedBranch.reviewCount} {UI_TEXT.hero.reviewsWord[language]})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('book')}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#E5C98B] transition hover:text-white"
                  >
                    {UI_TEXT.home.qaQuickBook[language]}
                    <ForwardIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Quick Shop Info Bar (borderless tonal surface, no pulsing green dot) */}
      <section className="relative z-20 mx-auto -mt-10 max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="surface-card grid grid-cols-1 gap-5 rounded-3xl p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-2 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--accent-text)]" strokeWidth={1.6} />
              <div className="flex flex-wrap gap-1.5">
                {branches.map((branch) => {
                  const active = branch.id === selectedBranch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setBranch(branch.id)}
                      className={`min-h-[40px] rounded-full px-4 text-xs font-semibold ${
                        active
                          ? 'bg-[#A92616] text-white'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {branch.name[language]}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {selectedBranch.address[language]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-center">
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold"
              style={
                isOpenNow
                  ? { backgroundColor: 'var(--status-open-bg)', color: 'var(--status-open-text)' }
                  : {
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {isOpenNow ? UI_TEXT.hero.openNow[language] : UI_TEXT.hero.closedNow[language]}
            </span>

            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
              {todayHours
                ? `${formatTimeDisplay(todayHours.open, language)} – ${formatTimeDisplay(
                    todayHours.close,
                    language
                  )}`
                : UI_TEXT.home.closedDay[language]}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-4 lg:justify-end">
            <div className="flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-3.5 py-1.5">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.6} />
              <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">
                {selectedBranch.rating}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                ({selectedBranch.reviewCount})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Tooltip label={UI_TEXT.hero.callUs[language]}>
                <a
                  href={`tel:${selectedBranch.phone.replace(/\s/g, '')}`}
                  className="btn-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:opacity-90"
                >
                  <Phone className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {UI_TEXT.hero.callUs[language]}
                </a>
              </Tooltip>
              <Tooltip label={UI_TEXT.hero.whatsapp[language]}>
                <a
                  href={`https://wa.me/${selectedBranch.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--status-open-bg)',
                    color: 'var(--status-open-text)',
                  }}
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {UI_TEXT.hero.whatsapp[language]}
                </a>
              </Tooltip>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content — Generous Breathing Room & Whitespace */}
      <div className="mx-auto max-w-7xl space-y-24 px-5 pt-20 sm:px-6 lg:space-y-32 lg:px-8 lg:pt-24">
        {/* Personalized Welcome (no redundant branch eyebrow) */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              {userProfile.name
                ? `${UI_TEXT.home.greeting[language]} ${userProfile.name.split(' ')[0]}`
                : UI_TEXT.home.greetingGuest[language]}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
              {UI_TEXT.home.greetingSub[language]}
            </p>
          </div>
          <span className="w-fit rounded-full bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
            {userProfile.memberTier[language]}
          </span>
        </section>

        {/* Featured Spotlight Banner (no redundant eyebrow pill, atmospheric gradient + grain) */}
        <section>
          <div className="grain-overlay editorial-gradient-card group overflow-hidden rounded-[32px]">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6 lg:p-14">
                <h2 className="font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
                  {UI_TEXT.home.spotlightTitle[language]}
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-[1.8] text-[var(--text-secondary)] sm:text-base">
                  {UI_TEXT.home.spotlightDesc[language]}
                </p>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => navigateTo('explore')}
                    className="cta-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold"
                  >
                    <Compass className="h-4 w-4" strokeWidth={1.6} />
                    {UI_TEXT.home.spotlightCta[language]}
                  </button>
                </div>
              </div>

              <div className="relative min-h-[280px] lg:col-span-6 lg:min-h-[380px]">
                <LuxuryImage
                  src={SPOTLIGHT_IMAGE}
                  alt={
                    language === 'ar'
                      ? 'حلاق محترف ينفذ قصة فيد دقيقة في إضاءة داكنة'
                      : 'Master barber executing a precision fade haircut in moody lighting'
                  }
                  width={1600}
                  height={900}
                  containerClassName="h-full w-full"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      dir === 'rtl'
                        ? 'linear-gradient(to left, var(--bg-surface) 0%, transparent 55%)'
                        : 'linear-gradient(to right, var(--bg-surface) 0%, transparent 55%)',
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4 Circular Quick Actions */}
        <section>
          <h3 className="mb-7 font-display text-sm font-semibold text-[var(--text-muted)]">
            {UI_TEXT.home.quickActionsTitle[language]}
          </h3>
          <div className="grid grid-cols-4 gap-4 sm:gap-8 lg:max-w-2xl">
            {[
              {
                label: UI_TEXT.home.qaQuickBook[language],
                icon: Scissors,
                action: () => navigateTo('book'),
                accent: true,
              },
              {
                label: UI_TEXT.home.qaFindBarber[language],
                icon: Users,
                action: () => navigateTo('barbers'),
              },
              {
                label: UI_TEXT.home.qaExploreStyles[language],
                icon: Compass,
                action: () => navigateTo('explore'),
              },
              {
                label: UI_TEXT.home.qaMyBookings[language],
                icon: CalendarCheck,
                action: () => navigateTo('bookings'),
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={item.action}
                  className="group flex flex-col items-center gap-3.5 text-center"
                >
                  <span
                    className={`flex h-16 w-16 items-center justify-center rounded-full transition-transform duration-300 group-hover:-translate-y-1 sm:h-20 sm:w-20 ${
                      item.accent
                        ? 'cta-primary'
                        : 'surface-card text-[var(--text-primary)] group-hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.6} />
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)] transition group-hover:text-[var(--text-primary)] sm:text-sm">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Trending Hairstyles Carousel (Rubber-band overscroll resistance) */}
        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                {UI_TEXT.home.trendingTitle[language]}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {UI_TEXT.home.trendingSub[language]}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tooltip label={language === 'ar' ? 'السابق' : 'Previous'}>
                <button
                  type="button"
                  onClick={() => scrollCarousel('prev')}
                  aria-label={language === 'ar' ? 'القصة السابقة' : 'Previous style'}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  {dir === 'rtl' ? (
                    <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </Tooltip>
              <Tooltip label={language === 'ar' ? 'التالي' : 'Next'}>
                <button
                  type="button"
                  onClick={() => scrollCarousel('next')}
                  aria-label={language === 'ar' ? 'القصة التالية' : 'Next style'}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  {dir === 'rtl' ? (
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </Tooltip>
              <button
                type="button"
                onClick={() => navigateTo('explore')}
                className="ms-1 min-h-[42px] rounded-full bg-[var(--bg-elevated)] px-5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
              >
                {UI_TEXT.home.viewAll[language]}
              </button>
            </div>
          </div>

          <RubberBandCarousel scrollRef={carouselRef}>
            {trendingStyles.map((style) => (
              <div
                key={style.id}
                className="group relative w-[270px] shrink-0 snap-start overflow-hidden rounded-3xl bg-[var(--bg-surface)] sm:w-[292px]"
              >
                <div
                  onClick={() => setSelectedStyle(style)}
                  className="relative aspect-[3/4] w-full cursor-pointer"
                >
                  <LuxuryImage
                    src={style.image}
                    alt={`${style.name[language]} — ${style.shortDesc[language]}`}
                    width={600}
                    height={800}
                    containerClassName="h-full w-full"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(11,11,13,0.95) 8%, rgba(11,11,13,0.42) 45%, transparent 78%)',
                    }}
                  />

                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                      <Clock className="h-3 w-3" strokeWidth={1.6} />
                      {style.durationMinutes} {UI_TEXT.minUnit[language]}
                    </span>
                    <span className="rounded-full bg-[#A92616] px-2.5 py-1 text-[11px] font-bold text-white">
                      {style.price} {UI_TEXT.currency[language]}
                    </span>
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <h3 className="font-display text-xl font-bold text-white">
                      {style.name[language]}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#D0D0D8]">
                      {style.shortDesc[language]}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startBookingWithStyle(style.id);
                      }}
                      className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-white/16 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#A92616]"
                    >
                      <Scissors className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {UI_TEXT.home.bookThisStyle[language]}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </RubberBandCarousel>
        </section>

        {/* Top Barbers Preview Row */}
        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                {UI_TEXT.home.topBarbersTitle[language]}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {UI_TEXT.home.topBarbersSub[language]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('barbers')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
            >
              {UI_TEXT.home.viewAll[language]}
              <ForwardIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredBarbers.map((barber) => {
              const nextSlot = getNextAvailableSlot(barber, bookings, manualBlocks, 30);
              return (
                <div
                  key={barber.id}
                  className="group flex flex-col overflow-hidden rounded-[26px] bg-[var(--bg-surface)] ring-1 ring-white/[0.06] transition-all duration-300 hover:-translate-y-1 hover:ring-[#C5A059]/35"
                >
                  {/* Unobstructed Portrait */}
                  <div
                    onClick={() => setSelectedBarberId(barber.id)}
                    className="relative aspect-[4/3.6] w-full cursor-pointer overflow-hidden"
                  >
                    <LuxuryImage
                      src={barber.avatar}
                      alt={`${barber.name[language]} — ${barber.title[language]}`}
                      width={600}
                      height={540}
                      containerClassName="h-full w-full"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                      style={{
                        background:
                          'linear-gradient(to top, var(--bg-surface) 0%, transparent 100%)',
                      }}
                    />

                    <div className="absolute top-3.5 end-3.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                      <Star className="h-3 w-3 fill-[#C5A059] text-[#C5A059]" strokeWidth={1.6} />
                      <span className="tabular-nums">{barber.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Structured Craft Body */}
                  <div className="flex flex-1 flex-col p-5 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBarberId(barber.id)}
                      className="text-start"
                    >
                      <p className="text-[11px] font-medium text-[#C5A059]">
                        {barber.title[language]} • {barber.experienceYears}{' '}
                        {UI_TEXT.barbers.yearsExp[language]}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                        {barber.name[language]}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {barber.specialty[language]}
                      </p>
                    </button>

                    <div
                      className="mt-auto flex items-center justify-between gap-3 pt-4"
                      style={{ marginTop: '1rem', borderTop: '1px solid var(--divider)' }}
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[var(--text-muted)]">
                          {language === 'ar' ? 'أقرب موعد' : 'Next slot'}
                        </p>
                        <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-[var(--text-primary)]">
                          {nextSlot
                            ? nextSlot.isToday
                              ? formatTimeDisplay(nextSlot.time, language)
                              : `${
                                  nextSlot.isTomorrow
                                    ? language === 'ar'
                                      ? 'غداً'
                                      : 'Tmrw'
                                    : nextSlot.date.slice(5)
                                } ${formatTimeDisplay(nextSlot.time, language)}`
                            : UI_TEXT.home.fullyBookedToday[language]}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => startBookingWithBarber(barber.id)}
                        className="cta-primary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-5 text-xs font-bold"
                      >
                        <Scissors className="h-3.5 w-3.5" strokeWidth={1.7} />
                        {language === 'ar' ? 'احجز' : 'Book'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Branch Details, Map, Hours, Reviews & Native Smooth Accordion FAQ */}
        <section className="space-y-12 pt-4">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Branch Map Card */}
            <div className="surface-card overflow-hidden rounded-3xl lg:col-span-7">
              <div className="grain-overlay relative flex h-64 flex-col justify-between overflow-hidden bg-[#101014] p-7 sm:h-72">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="rounded-full bg-black/55 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                    {selectedBranch.coordinatesLabel}
                  </span>
                  <span className="rounded-full bg-black/45 px-3 py-1 text-xs text-[#D0D0D8]">
                    {selectedBranch.city[language]}
                  </span>
                </div>

                <div className="relative z-10 flex flex-1 items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#A92616] text-white shadow-xl">
                    <MapPin className="h-6 w-6" strokeWidth={1.8} />
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {selectedBranch.name[language]}
                    </h3>
                    <p className="text-xs text-[#D0D0D8]">{selectedBranch.address[language]}</p>
                  </div>
                  <a
                    href={selectedBranch.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#0B0B0D] hover:bg-[#ececec]"
                  >
                    {UI_TEXT.home.openInMaps[language]}
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-7 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {UI_TEXT.home.phoneLabel[language]}
                  </p>
                  <a
                    href={`tel:${selectedBranch.phone.replace(/\s/g, '')}`}
                    dir="ltr"
                    className="mt-1 inline-block text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                  >
                    {selectedBranch.phone}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {UI_TEXT.hero.todayHoursLabel[language]}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {selectedBranch.hoursSummary[language]}
                  </p>
                </div>
              </div>
            </div>

            {/* Weekly Working Hours */}
            <div className="surface-card rounded-3xl p-7 lg:col-span-5">
              <h3 className="mb-5 flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
                <Clock className="h-4 w-4 text-[var(--accent-text)]" strokeWidth={1.6} />
                {UI_TEXT.home.weeklyHours[language]}
              </h3>
              <div className="space-y-2">
                {selectedBranch.weeklyHours.map((wh) => {
                  const isToday = wh.dayIndex === todayIdx;
                  return (
                    <div
                      key={wh.dayIndex}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm ${
                        isToday
                          ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="font-medium">{DAY_NAMES_FULL[wh.dayIndex][language]}</span>
                      <span className="text-xs font-semibold tabular-nums">
                        {wh.closed
                          ? UI_TEXT.home.closedDay[language]
                          : `${formatTimeDisplay(wh.open, language)} – ${formatTimeDisplay(
                              wh.close,
                              language
                            )}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Client Reviews & Smooth height: auto FAQ Accordion */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="surface-card rounded-3xl p-7 lg:col-span-7">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {UI_TEXT.home.reviewsTitle[language]}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {selectedBranch.reviewCount} {UI_TEXT.hero.reviewsWord[language]}
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5">
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    <CountUpNumber value={4.9} decimals={1} />
                  </span>
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          strokeWidth={1.6}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)]">Google Verified</p>
                  </div>
                </div>
              </div>

              {/* Animated Star Breakdown Bars */}
              <div className="mb-7 space-y-2.5">
                {[
                  { stars: 5, pct: 91 },
                  { stars: 4, pct: 7 },
                  { stars: 3, pct: 2 },
                ].map((row) => (
                  <div key={row.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-7 text-[var(--text-secondary)]">{row.stars} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <motion.div
                        initial={prefersReduced ? { width: `${row.pct}%` } : { width: 0 }}
                        whileInView={{ width: `${row.pct}%` }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
                        className="h-full rounded-full bg-[#A92616]"
                      />
                    </div>
                    <span className="w-9 text-end tabular-nums text-[var(--text-secondary)]">
                      {row.pct}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {SHOP_REVIEWS.map((rev) => (
                  <div key={rev.id} className="rounded-2xl bg-[var(--bg-subtle)] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        {rev.author[language]}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" strokeWidth={1.6} />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {rev.comment[language]}
                    </p>
                    <p className="mt-3 text-[11px] font-medium text-[var(--text-muted)]">
                      {UI_TEXT.booking.barberLabel[language]}: {rev.barberName[language]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Accordion using native interpolate-size height: auto CSS transition */}
            <div className="surface-card rounded-3xl p-7 lg:col-span-5">
              <h3 className="mb-6 font-display text-2xl font-bold text-[var(--text-primary)]">
                {UI_TEXT.home.faqTitle[language]}
              </h3>
              <div className="space-y-3">
                {FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="overflow-hidden rounded-2xl bg-[var(--bg-subtle)]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      >
                        <span>{faq.question[language]}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[var(--accent-text)]' : ''
                          }`}
                          strokeWidth={1.6}
                        />
                      </button>
                      <div className="accordion-content" data-open={isOpen}>
                        <p className="px-5 pb-4 pt-1 text-xs leading-[1.8] text-[var(--text-secondary)]">
                          {faq.answer[language]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      <DetailModal styleItem={selectedStyle} onClose={() => setSelectedStyle(null)} />
      <BarberProfileModal barber={activeBarberModal} onClose={() => setSelectedBarberId(null)} />
    </div>
  );
};
