import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  MapPin,
  Ticket,
  User,
  XCircle,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { parseBookingPassParams } from '../utils/bookingPass';
import {
  formatDisplayDate,
  formatTimeDisplay,
  minutesToTime,
  timeToMinutes,
} from '../utils/slotEngine';
import { downloadICSFile } from '../utils/calendarAndShare';
import { QRCodeSVG } from '../components/QRCodeSVG';
import { LuxuryImage } from '../components/LuxuryImage';
import { TahdeebShearsSVG } from '../components/common/TahdeebShearsSVG';
import { Booking } from '../types/booking';

export const BookingPassPage: React.FC = () => {
  const { language, barbers, branches, services, bookings, navigateTo } = useBooking();

  const pass = useMemo(() => parseBookingPassParams(window.location.search), []);

  const matchedBooking = useMemo(() => {
    if (!pass) return null;
    return bookings.find((b) => b.refCode.toUpperCase() === pass.refCode.toUpperCase()) ?? null;
  }, [bookings, pass]);

  const barber = useMemo(
    () =>
      barbers.find((b) => b.id === (matchedBooking?.barberId || pass?.barberId)) ?? undefined,
    [barbers, matchedBooking, pass]
  );

  const branch = useMemo(
    () =>
      branches.find((b) => b.id === (matchedBooking?.branchId || pass?.branchId)) ?? branches[0],
    [branches, matchedBooking, pass]
  );

  const selectedServices = useMemo(() => {
    const ids = matchedBooking?.serviceIds ?? pass?.serviceIds ?? [];
    return ids
      .map((id) => services.find((s) => s.id === id))
      .filter((s): s is (typeof services)[number] => Boolean(s));
  }, [services, matchedBooking, pass]);

  if (!pass) {
    return (
      <div className="mx-auto max-w-lg px-5 pb-32 pt-16 text-center sm:px-6 lg:pt-24">
        <div className="surface-card rounded-[32px] p-8 sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C5A059]/12 text-[#C5A059]">
            <Ticket className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[var(--text-primary)]">
            {language === 'ar' ? 'تعذّر قراءة بيانات التذكرة' : 'Invalid Booking Pass Link'}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {language === 'ar'
              ? 'تأكد من مسح رمز QR الصحيح الصادر عند تأكيد موعدك.'
              : 'Please scan a valid QR pass issued after booking confirmation.'}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => navigateTo('bookings')}
              className="cta-primary min-h-[46px] rounded-full px-7 text-sm font-bold"
            >
              {UI_TEXT.nav.bookings[language]}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('book')}
              className="min-h-[46px] rounded-full bg-[var(--bg-elevated)] px-7 text-sm font-semibold text-[var(--text-primary)] hover:opacity-90"
            >
              {UI_TEXT.nav.book[language]}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const refCode = matchedBooking?.refCode || pass.refCode;
  const date = matchedBooking?.date || pass.date;
  const startTime = matchedBooking?.startTime || pass.startTime;
  const durationMinutes = matchedBooking?.durationMinutes || pass.durationMinutes;
  const totalPrice = matchedBooking?.totalPrice ?? pass.totalPrice;
  const customerName = matchedBooking?.customerName || pass.customerName;
  const endTime = minutesToTime(timeToMinutes(startTime) + durationMinutes);
  const status = matchedBooking?.status ?? 'upcoming';

  const statusConfig =
    status === 'cancelled'
      ? {
          label: language === 'ar' ? 'حجز ملغى' : 'Cancelled',
          bg: 'rgba(185, 28, 28, 0.14)',
          color: '#FCA5A5',
          Icon: XCircle,
        }
      : status === 'completed'
      ? {
          label: language === 'ar' ? 'تمت الزيارة' : 'Completed',
          bg: 'rgba(197, 160, 89, 0.14)',
          color: '#E5C98B',
          Icon: CheckCircle2,
        }
      : {
          label: language === 'ar' ? 'تذكرة حجز مؤكدة' : 'Confirmed Check-In Pass',
          bg: 'rgba(16, 185, 129, 0.14)',
          color: '#6EE7B7',
          Icon: CheckCircle2,
        };

  const syntheticBooking: Booking = matchedBooking ?? {
    id: `pass-${refCode.replace('#', '')}`,
    refCode,
    branchId: branch.id,
    barberId: barber?.id || pass.barberId,
    serviceIds: pass.serviceIds,
    date,
    startTime,
    durationMinutes,
    totalPrice,
    customerName: customerName || (language === 'ar' ? 'عميل تَهْذِيب' : 'TAHDEEB Guest'),
    customerPhone: '',
    paymentMethod: 'shop',
    status: 'upcoming',
    createdAt: new Date().toISOString(),
  };

  const StatusIcon = statusConfig.Icon;

  return (
    <div className="mx-auto max-w-xl px-5 pb-36 pt-10 sm:px-6 lg:pb-24 lg:pt-14">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
        className="overflow-hidden rounded-[32px] bg-[#111114] shadow-[0_28px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.08]"
      >
        {/* Top brass hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C5A059]/70 to-transparent" />

        {/* Pass Header */}
        <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center sm:px-8">
          <div className="flex items-center gap-3">
            <TahdeebShearsSVG className="h-9 w-auto" />
            <div className="text-start">
              <p className="font-display text-lg font-extrabold tracking-wide text-white">
                {language === 'ar' ? 'تَهْذِيب' : 'TAHDEEB'}
              </p>
              <p className="text-[10px] tracking-[0.22em] text-[#C5A059] uppercase">
                Barber &amp; Craft
              </p>
            </div>
          </div>

          <span
            className="mt-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold"
            style={{ backgroundColor: statusConfig.bg, color: statusConfig.color }}
          >
            <StatusIcon className="h-4 w-4" strokeWidth={1.8} />
            {statusConfig.label}
          </span>

          <p className="mt-5 text-[11px] font-medium text-[#A1A1AA]">
            {UI_TEXT.booking.refCodeLabel[language]}
          </p>
          <p
            dir="ltr"
            className="mt-1 font-display text-3xl font-extrabold tracking-wider tabular-nums text-white"
          >
            {refCode}
          </p>
        </div>

        {/* Perforation Divider */}
        <div className="relative flex items-center px-4">
          <span className="absolute -start-3 h-6 w-6 rounded-full bg-[var(--bg-page)]" />
          <div className="w-full border-t border-dashed border-white/[0.12]" />
          <span className="absolute -end-3 h-6 w-6 rounded-full bg-[var(--bg-page)]" />
        </div>

        {/* Pass Details */}
        <div className="space-y-5 px-6 py-6 sm:px-8">
          {customerName && (
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/[0.03] px-4 py-3">
              <span className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                <User className="h-4 w-4 text-[#C5A059]" strokeWidth={1.6} />
                {UI_TEXT.header.fullName[language]}
              </span>
              <span className="text-sm font-bold text-white">{customerName}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Barber */}
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <p className="text-[11px] text-[#A1A1AA]">{UI_TEXT.booking.barberLabel[language]}</p>
              <div className="mt-2.5 flex items-center gap-3">
                {barber && (
                  <LuxuryImage
                    src={barber.avatar}
                    alt={barber.name[language]}
                    width={80}
                    height={80}
                    containerClassName="h-10 w-10 shrink-0 rounded-full ring-1 ring-white/15"
                    className="object-cover object-top"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {barber ? barber.name[language] : language === 'ar' ? 'حلاق تَهْذِيب' : 'TAHDEEB Barber'}
                  </p>
                  {barber && (
                    <p className="truncate text-[11px] text-[#C5A059]">
                      {barber.specialty[language]}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <p className="text-[11px] text-[#A1A1AA]">
                {UI_TEXT.booking.dateTimeLabel[language]}
              </p>
              <p className="mt-2 text-sm font-bold text-white">
                {formatDisplayDate(date, language)}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#E5C98B]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                {formatTimeDisplay(startTime, language)} – {formatTimeDisplay(endTime, language)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                {durationMinutes} {UI_TEXT.minUnit[language]}
              </p>
            </div>
          </div>

          {/* Services & Total */}
          <div className="rounded-2xl bg-white/[0.03] p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] text-[#A1A1AA]">{UI_TEXT.booking.step1[language]}</p>
                <p className="mt-1 text-sm font-medium text-white">
                  {selectedServices.length > 0
                    ? selectedServices.map((s) => s.name[language]).join(' + ')
                    : language === 'ar'
                    ? 'جلسة عناية وحلاقة'
                    : 'Grooming Session'}
                </p>
              </div>
              <div className="shrink-0 text-end">
                <p className="text-[11px] text-[#A1A1AA]">
                  {UI_TEXT.booking.totalPrice[language]}
                </p>
                <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums text-white">
                  {totalPrice} {UI_TEXT.currency[language]}
                </p>
              </div>
            </div>
          </div>

          {/* Branch */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] px-4 py-3.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" strokeWidth={1.6} />
                {branch.name[language]}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                {branch.address[language]}
              </p>
            </div>
            <a
              href={branch.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/[0.08] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.14]"
            >
              {language === 'ar' ? 'الخريطة' : 'Map'}
              <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
            </a>
          </div>

          {/* Scannable QR Preview */}
          <div className="flex flex-col items-center pt-2">
            <QRCodeSVG value={window.location.href} size={148} />
            <p className="mt-3 text-xs text-[#A1A1AA]">{UI_TEXT.booking.scanHint[language]}</p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                downloadICSFile(syntheticBooking, barber, selectedServices, branch, language)
              }
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white/[0.08] px-4 text-xs font-semibold text-white hover:bg-white/[0.14]"
            >
              <CalendarPlus className="h-4 w-4" strokeWidth={1.6} />
              {UI_TEXT.booking.addToCalendar[language]}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#A92616] px-4 text-xs font-bold text-white hover:bg-[#C42E1B]"
            >
              <Home className="h-4 w-4" strokeWidth={1.6} />
              {language === 'ar' ? 'الصفحة الرئيسية' : 'Home'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
