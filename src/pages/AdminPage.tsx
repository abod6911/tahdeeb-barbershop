import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  DollarSign,
  Lock,
  RotateCcw,
  TrendingUp,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import {
  formatTimeDisplay,
  getBarberDaySlots,
  getNextNDays,
  getTodayLocal,
  minutesToTime,
  timeToMinutes,
} from '../utils/slotEngine';
import { LuxuryImage } from '../components/LuxuryImage';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CountUpNumber } from '../components/CountUpNumber';

export const AdminPage: React.FC = () => {
  const {
    language,
    barbers,
    services,
    bookings,
    manualBlocks,
    toggleAdminSlotBlock,
    updateBookingStatus,
    resetDemoData,
    showToast,
  } = useBooking();

  const prefersReduced = useReducedMotion();
  const [selectedBarberId, setSelectedBarberId] = useState<string>(barbers[0].id);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayLocal());
  const [blockMode, setBlockMode] = useState<'blocked' | 'break'>('blocked');
  const [resetOpen, setResetOpen] = useState(false);

  const calendarDays = useMemo(() => getNextNDays(14, language), [language]);
  const activeBarber = useMemo(
    () => barbers.find((b) => b.id === selectedBarberId) ?? barbers[0],
    [barbers, selectedBarberId]
  );

  const dayBookingsAll = useMemo(
    () => bookings.filter((b) => b.date === selectedDate && b.status !== 'cancelled'),
    [bookings, selectedDate]
  );

  const projectedRevenue = useMemo(
    () => dayBookingsAll.reduce((sum, b) => sum + b.totalPrice, 0),
    [dayBookingsAll]
  );

  const dayManualBlocksCount = useMemo(
    () => manualBlocks.filter((mb) => mb.date === selectedDate).length,
    [manualBlocks, selectedDate]
  );

  const barberSlots = useMemo(
    () =>
      getBarberDaySlots({
        barber: activeBarber,
        date: selectedDate,
        durationMinutes: 30,
        bookings,
        manualBlocks,
      }),
    [activeBarber, selectedDate, bookings, manualBlocks]
  );

  const occupancyPct = useMemo(() => {
    if (barberSlots.length === 0) return 0;
    const occupied = barberSlots.filter((s) => s.status === 'booked').length;
    return Math.round((occupied / barberSlots.length) * 100);
  }, [barberSlots]);

  const barberAppointments = useMemo(
    () =>
      bookings
        .filter((b) => b.barberId === activeBarber.id && b.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [bookings, activeBarber.id, selectedDate]
  );

  const handleSlotToggle = (
    time: string,
    isManuallyBlocked: boolean,
    isSystemBooked: boolean,
    isDefaultBreak: boolean
  ) => {
    if (isSystemBooked) {
      showToast(
        language === 'ar'
          ? 'هذا الوقت مرتبط بحجز عميل — يمكنك إلغاء الحجز من القائمة بالأسفل'
          : 'Slot has an active booking — cancel it from the timeline below to free it'
      );
      return;
    }
    if (isDefaultBreak && !isManuallyBlocked) {
      showToast(
        language === 'ar'
          ? 'هذه استراحة ثابتة في جدول الحلاق الافتراضي'
          : 'This is a recurring default break slot for this barber'
      );
      return;
    }
    toggleAdminSlotBlock(activeBarber.id, selectedDate, time, blockMode);
    showToast(
      isManuallyBlocked
        ? language === 'ar'
          ? `تم فتح الموعد ${formatTimeDisplay(time, language)}`
          : `Reopened slot ${formatTimeDisplay(time, language)}`
        : language === 'ar'
        ? `تم قفل الموعد ${formatTimeDisplay(time, language)} مباشرة`
        : `Blocked slot ${formatTimeDisplay(time, language)} live`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {UI_TEXT.admin.title[language]}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            {UI_TEXT.admin.subtitle[language]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
          {UI_TEXT.header.resetDemo[language]}
        </button>
      </div>

      {/* Animated KPI Metrics */}
      <div className="mb-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {UI_TEXT.admin.kpiBookings[language]}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Users className="h-4 w-4" strokeWidth={1.6} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            <CountUpNumber value={dayBookingsAll.length} />
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {UI_TEXT.admin.kpiRevenue[language]}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <DollarSign className="h-4 w-4" strokeWidth={1.6} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            <CountUpNumber value={projectedRevenue} suffix={` ${UI_TEXT.currency[language]}`} />
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {UI_TEXT.admin.kpiOccupancy[language]}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <TrendingUp className="h-4 w-4" strokeWidth={1.6} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            <CountUpNumber value={occupancyPct} suffix="%" />
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <motion.div
              animate={{ width: `${occupancyPct}%` }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
              className="h-full rounded-full bg-[#A92616]"
            />
          </div>
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {UI_TEXT.admin.kpiBlocked[language]}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Lock className="h-4 w-4" strokeWidth={1.6} />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            <CountUpNumber value={dayManualBlocksCount} />
          </p>
        </div>
      </div>

      {/* Barber + Date Picker */}
      <div className="surface-card mb-7 grid grid-cols-1 gap-6 rounded-3xl p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="mb-3 text-xs font-semibold text-[var(--text-muted)]">
            {UI_TEXT.admin.selectBarber[language]}
          </p>
          <div className="flex flex-wrap gap-2">
            {barbers.map((barber) => {
              const active = barber.id === activeBarber.id;
              return (
                <button
                  key={barber.id}
                  type="button"
                  onClick={() => setSelectedBarberId(barber.id)}
                  className={`flex min-h-[42px] items-center gap-2 rounded-full py-1 ps-1 pe-3.5 text-xs font-semibold ${
                    active
                      ? 'bg-[#A92616] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <LuxuryImage
                    src={barber.avatar}
                    alt={barber.name[language]}
                    width={56}
                    height={56}
                    containerClassName="h-7 w-7 rounded-full shrink-0"
                    className="object-cover object-top"
                  />
                  {barber.name[language].split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="mb-3 text-xs font-semibold text-[var(--text-muted)]">
            {UI_TEXT.admin.selectDate[language]}
          </p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {calendarDays.slice(0, 10).map((d) => {
              const active = selectedDate === d.date;
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setSelectedDate(d.date)}
                  className={`flex w-14 shrink-0 flex-col items-center rounded-2xl py-2 text-xs ${
                    active
                      ? 'bg-[#A92616] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="text-[10px]">{d.dayLabel}</span>
                  <span className="font-display text-base font-bold">{d.dayNumber}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Control Grid */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="surface-card rounded-3xl p-6 sm:p-7 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {UI_TEXT.admin.slotGridTitle[language]}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {UI_TEXT.admin.slotGridHint[language]}
          </p>

          <div className="my-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] p-3">
            <span className="text-xs text-[var(--text-secondary)]">
              {UI_TEXT.admin.clickModeLabel[language]}
            </span>
            <button
              type="button"
              onClick={() => setBlockMode('blocked')}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
                blockMode === 'blocked'
                  ? 'bg-[#A92616] text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Ban className="h-3.5 w-3.5" strokeWidth={1.6} />
              {UI_TEXT.admin.modeBlock[language]}
            </button>
            <button
              type="button"
              onClick={() => setBlockMode('break')}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
                blockMode === 'break'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Coffee className="h-3.5 w-3.5" strokeWidth={1.6} />
              {UI_TEXT.admin.modeBreak[language]}
            </button>
          </div>

          {barberSlots.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-subtle)] py-12 text-center text-sm text-[var(--text-secondary)]">
              <Calendar className="mx-auto mb-2 h-8 w-8 text-[var(--text-muted)]" strokeWidth={1.5} />
              {UI_TEXT.booking.barberOffMessage[language]}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {barberSlots.map((slot) => {
                const isManual = Boolean(slot.manualBlockReason);
                const isSystemBooked = slot.status === 'booked' && !isManual;
                const isDefaultBreak = slot.status === 'break' && !isManual;

                return (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() =>
                      handleSlotToggle(slot.time, isManual, isSystemBooked, isDefaultBreak)
                    }
                    className={`flex min-h-[68px] flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center ${
                      isManual && slot.manualBlockReason === 'blocked'
                        ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] ring-1 ring-[#A92616]'
                        : isManual && slot.manualBlockReason === 'break'
                        ? 'slot-break-pattern text-[var(--text-primary)] ring-1 ring-amber-500/50'
                        : isSystemBooked
                        ? 'bg-[var(--bg-page)] text-[var(--text-muted)] opacity-60'
                        : isDefaultBreak
                        ? 'slot-break-pattern text-[var(--text-muted)] opacity-80'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:ring-1 hover:ring-[#A92616]'
                    }`}
                  >
                    <span className="text-xs font-bold tabular-nums">
                      {formatTimeDisplay(slot.time, language)}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px]">
                      {isManual ? (
                        <>
                          <Unlock className="h-3 w-3" strokeWidth={1.6} />
                          {slot.manualBlockReason === 'break'
                            ? UI_TEXT.booking.breakBadge[language]
                            : UI_TEXT.admin.blockedTag[language]}{' '}
                          • {UI_TEXT.admin.manualTag[language]}
                        </>
                      ) : isSystemBooked ? (
                        <span dir="ltr">{slot.bookingRef}</span>
                      ) : isDefaultBreak ? (
                        UI_TEXT.admin.defaultBreakTag[language]
                      ) : (
                        <span style={{ color: 'var(--status-open-text)' }}>
                          {UI_TEXT.admin.openTag[language]}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="surface-card rounded-3xl p-6 sm:p-7 lg:col-span-5">
          <h2 className="mb-5 font-display text-xl font-bold text-[var(--text-primary)]">
            {UI_TEXT.admin.appointmentsTitle[language]}
          </h2>

          {barberAppointments.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-subtle)] px-4 py-12 text-center text-xs text-[var(--text-muted)]">
              {UI_TEXT.admin.noAppointments[language]}
            </div>
          ) : (
            <div className="space-y-3">
              {barberAppointments.map((bk) => {
                const bkServices = bk.serviceIds
                  .map((id) => services.find((s) => s.id === id)?.name[language])
                  .filter(Boolean)
                  .join(' + ');
                const endTime = minutesToTime(
                  timeToMinutes(bk.startTime) + bk.durationMinutes
                );

                return (
                  <div
                    key={bk.id}
                    className={`rounded-2xl bg-[var(--bg-subtle)] p-4 ${
                      bk.status === 'cancelled' ? 'opacity-55' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span dir="ltr" className="text-xs font-bold text-[var(--text-primary)]">
                            {bk.refCode}
                          </span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={
                              bk.status === 'upcoming'
                                ? {
                                    backgroundColor: 'var(--status-open-bg)',
                                    color: 'var(--status-open-text)',
                                  }
                                : bk.status === 'completed'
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
                            {bk.status === 'upcoming'
                              ? UI_TEXT.admin.statusUpcoming[language]
                              : bk.status === 'completed'
                              ? UI_TEXT.admin.statusCompleted[language]
                              : UI_TEXT.admin.statusCancelled[language]}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                          {bk.customerName}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">{bkServices}</p>
                      </div>
                      <span className="text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                        {bk.totalPrice} {UI_TEXT.currency[language]}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--accent-text)]">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>
                        {formatTimeDisplay(bk.startTime, language)} –{' '}
                        {formatTimeDisplay(endTime, language)} ({bk.durationMinutes}{' '}
                        {UI_TEXT.minUnit[language]})
                      </span>
                    </div>

                    {bk.status === 'upcoming' && (
                      <div
                        className="mt-3 flex items-center gap-2 pt-3"
                        style={{ borderTop: '1px solid var(--divider)' }}
                      >
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(bk.id, 'completed')}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-semibold hover:opacity-90"
                          style={{
                            backgroundColor: 'var(--status-open-bg)',
                            color: 'var(--status-open-text)',
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {UI_TEXT.admin.markCompleted[language]}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(bk.id, 'cancelled')}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-text)] hover:bg-[#A92616] hover:text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {UI_TEXT.admin.markCancelled[language]}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title={UI_TEXT.admin.resetDemoTitle[language]}
        description={UI_TEXT.admin.resetDemoDesc[language]}
        confirmLabel={UI_TEXT.header.resetDemo[language]}
        cancelLabel={UI_TEXT.booking.back[language]}
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
