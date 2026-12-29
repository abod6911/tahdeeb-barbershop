import {
  AvailabilityLevel,
  Barber,
  Booking,
  Language,
  ManualSlotBlock,
  SlotPeriod,
  TimeSlot,
} from '../types/booking';
import { DAY_NAMES_FULL, DAY_NAMES_SHORT } from '../data/translations';

/** All 30-minute shop startable time slots from 10:00 AM to 10:30 PM (closing 11:00 PM) */
export const SHOP_SLOTS: string[] = [
  '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30',
  '22:00', '22:30',
];

export const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseLocalDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const addDays = (dateStr: string, offset: number): string => {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + offset);
  return formatLocalDate(date);
};

export const getTodayLocal = (): string => formatLocalDate(new Date());

export interface CalendarDayOption {
  date: string;
  dayOfWeek: number;
  dayNumber: number;
  monthShort: string;
  dayLabel: string;
  isToday: boolean;
  isTomorrow: boolean;
}

const ARABIC_MONTHS_SHORT = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const ENGLISH_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const getNextNDays = (count: number, lang: Language): CalendarDayOption[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const result: CalendarDayOption[] = [];

  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay();
    const isToday = i === 0;
    const isTomorrow = i === 1;
    const dayLabel = isToday
      ? lang === 'ar' ? 'اليوم' : 'Today'
      : isTomorrow
      ? lang === 'ar' ? 'غداً' : 'Tmrw'
      : DAY_NAMES_SHORT[dayOfWeek][lang];

    result.push({
      date: formatLocalDate(d),
      dayOfWeek,
      dayNumber: d.getDate(),
      monthShort: lang === 'ar' ? ARABIC_MONTHS_SHORT[d.getMonth()] : ENGLISH_MONTHS_SHORT[d.getMonth()],
      dayLabel,
      isToday,
      isTomorrow,
    });
  }
  return result;
};

export const formatDisplayDate = (dateStr: string, lang: Language): string => {
  const today = getTodayLocal();
  const tomorrow = addDays(today, 1);
  const d = parseLocalDate(dateStr);
  const dayName = DAY_NAMES_FULL[d.getDay()][lang];
  const month = lang === 'ar' ? ARABIC_MONTHS_SHORT[d.getMonth()] : ENGLISH_MONTHS_SHORT[d.getMonth()];
  const base = `${dayName}، ${d.getDate()} ${month}`;
  const baseEn = `${dayName}, ${month} ${d.getDate()}`;

  if (dateStr === today) {
    return lang === 'ar' ? `اليوم • ${base}` : `Today • ${baseEn}`;
  }
  if (dateStr === tomorrow) {
    return lang === 'ar' ? `غداً • ${base}` : `Tomorrow • ${baseEn}`;
  }
  return lang === 'ar' ? base : baseEn;
};

export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const minutesToTime = (totalMins: number): string => {
  const clamped = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const formatTimeDisplay = (time: string, lang: Language): string => {
  const [h, m] = time.split(':').map(Number);
  const isPM = h >= 12;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(m).padStart(2, '0');
  const suffix = lang === 'ar' ? (isPM ? 'م' : 'ص') : isPM ? 'PM' : 'AM';
  return `${hour12}:${mm} ${suffix}`;
};

export const getSlotPeriod = (time: string): SlotPeriod => {
  const hour = Number(time.split(':')[0]);
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

/** Returns all 30-minute contiguous slot strings covered by a booking starting at startTime */
export const getCoveredSlots = (startTime: string, durationMinutes: number): string[] => {
  const count = Math.max(1, Math.ceil(durationMinutes / 30));
  const startMins = timeToMinutes(startTime);
  const slots: string[] = [];
  for (let i = 0; i < count; i++) {
    slots.push(minutesToTime(startMins + i * 30));
  }
  return slots;
};

export const isBarberWorkingOnDate = (barber: Barber, dateStr: string): boolean => {
  const day = parseLocalDate(dateStr).getDay();
  return barber.workingDays.includes(day);
};

interface BarberDayParams {
  barber: Barber;
  date: string;
  durationMinutes: number;
  bookings: Booking[];
  manualBlocks: ManualSlotBlock[];
  excludeBookingId?: string | null;
}

export const getBarberDaySlots = ({
  barber,
  date,
  durationMinutes,
  bookings,
  manualBlocks,
  excludeBookingId,
}: BarberDayParams): TimeSlot[] => {
  if (!isBarberWorkingOnDate(barber, date)) {
    return [];
  }

  const shiftStartMins = timeToMinutes(barber.shiftStart);
  const shiftEndMins = timeToMinutes(barber.shiftEnd);

  // Filter active bookings for this barber & date (cancelled releases slots immediately!)
  const activeBookings = bookings.filter(
    (b) =>
      b.barberId === barber.id &&
      b.date === date &&
      b.status !== 'cancelled' &&
      b.id !== excludeBookingId
  );

  // Map occupied slots from bookings
  const bookedMap = new Map<string, { refCode: string; customerName: string }>();
  for (const booking of activeBookings) {
    const covered = getCoveredSlots(booking.startTime, booking.durationMinutes);
    for (const s of covered) {
      bookedMap.set(s, {
        refCode: booking.refCode,
        customerName: booking.customerName,
      });
    }
  }

  // Map manual admin blocks
  const blockMap = new Map<string, ManualSlotBlock>();
  for (const block of manualBlocks) {
    if (block.barberId === barber.id && block.date === date) {
      blockMap.set(block.time, block);
    }
  }

  // First pass: evaluate raw 30-min slot status within barber shift
  const shiftSlots = SHOP_SLOTS.filter((t) => {
    const mins = timeToMinutes(t);
    return mins >= shiftStartMins && mins < shiftEndMins;
  });

  const rawSlots: TimeSlot[] = shiftSlots.map((time) => {
    const period = getSlotPeriod(time);
    const bookedInfo = bookedMap.get(time);
    if (bookedInfo) {
      return {
        time,
        period,
        status: 'booked',
        assignedBarberId: barber.id,
        bookingRef: bookedInfo.refCode,
        bookingCustomerName: bookedInfo.customerName,
      };
    }

    const manualBlock = blockMap.get(time);
    if (manualBlock) {
      return {
        time,
        period,
        status: manualBlock.type === 'break' ? 'break' : 'booked',
        assignedBarberId: barber.id,
        manualBlockReason: manualBlock.type,
      };
    }

    if (barber.breakSlots.includes(time)) {
      return {
        time,
        period,
        status: 'break',
        assignedBarberId: barber.id,
      };
    }

    return {
      time,
      period,
      status: 'available',
      assignedBarberId: barber.id,
    };
  });

  // Second pass: duration-aware validation (ensure continuous block is free)
  const slotsNeeded = Math.max(1, Math.ceil(durationMinutes / 30));
  if (slotsNeeded <= 1) return rawSlots;

  const rawStatusMap = new Map<string, TimeSlot['status']>();
  for (const slot of rawSlots) {
    rawStatusMap.set(slot.time, slot.status);
  }

  return rawSlots.map((slot) => {
    if (slot.status !== 'available') return slot;
    const needed = getCoveredSlots(slot.time, durationMinutes);
    const allFree = needed.every((t) => rawStatusMap.get(t) === 'available');
    if (!allFree) {
      return { ...slot, status: 'insufficient' };
    }
    return slot;
  });
};

interface MergedAnyParams {
  barbers: Barber[];
  date: string;
  durationMinutes: number;
  bookings: Booking[];
  manualBlocks: ManualSlotBlock[];
  excludeBookingId?: string | null;
}

export const getMergedAnyBarberSlots = ({
  barbers,
  date,
  durationMinutes,
  bookings,
  manualBlocks,
  excludeBookingId,
}: MergedAnyParams): TimeSlot[] => {
  const workingBarbers = barbers
    .filter((b) => isBarberWorkingOnDate(b, date))
    .sort((a, b) => b.rating - a.rating);

  if (workingBarbers.length === 0) return [];

  const barberSlotMaps = workingBarbers.map((barber) => ({
    barberId: barber.id,
    slots: new Map(
      getBarberDaySlots({
        barber,
        date,
        durationMinutes,
        bookings,
        manualBlocks,
        excludeBookingId,
      }).map((s) => [s.time, s])
    ),
  }));

  const merged: TimeSlot[] = [];

  for (const time of SHOP_SLOTS) {
    const statusesForTime = barberSlotMaps
      .map((entry) => entry.slots.get(time))
      .filter((s): s is TimeSlot => Boolean(s));

    if (statusesForTime.length === 0) continue;

    const availableEntry = statusesForTime.find((s) => s.status === 'available');
    if (availableEntry) {
      merged.push({
        time,
        period: getSlotPeriod(time),
        status: 'available',
        assignedBarberId: availableEntry.assignedBarberId,
      });
      continue;
    }

    const insufficientEntry = statusesForTime.find((s) => s.status === 'insufficient');
    if (insufficientEntry) {
      merged.push({
        time,
        period: getSlotPeriod(time),
        status: 'insufficient',
      });
      continue;
    }

    const allBreak = statusesForTime.every((s) => s.status === 'break');
    merged.push({
      time,
      period: getSlotPeriod(time),
      status: allBreak ? 'break' : 'booked',
    });
  }

  return merged;
};

export interface NextAvailableResult {
  date: string;
  time: string;
  isToday: boolean;
  isTomorrow: boolean;
  barberId: string;
}

export const getNextAvailableSlot = (
  barber: Barber,
  bookings: Booking[],
  manualBlocks: ManualSlotBlock[],
  durationMinutes = 30
): NextAvailableResult | null => {
  const today = getTodayLocal();
  const tomorrow = addDays(today, 1);

  for (let offset = 0; offset < 14; offset++) {
    const date = addDays(today, offset);
    const slots = getBarberDaySlots({
      barber,
      date,
      durationMinutes,
      bookings,
      manualBlocks,
    });
    const firstOpen = slots.find((s) => s.status === 'available');
    if (firstOpen) {
      return {
        date,
        time: firstOpen.time,
        isToday: date === today,
        isTomorrow: date === tomorrow,
        barberId: barber.id,
      };
    }
  }
  return null;
};

export const getDateAvailabilityLevel = (
  barbers: Barber[],
  selectedBarberId: string | 'any',
  date: string,
  durationMinutes: number,
  bookings: Booking[],
  manualBlocks: ManualSlotBlock[],
  excludeBookingId?: string | null
): { level: AvailabilityLevel; openCount: number } => {
  const slots =
    selectedBarberId === 'any'
      ? getMergedAnyBarberSlots({
          barbers,
          date,
          durationMinutes,
          bookings,
          manualBlocks,
          excludeBookingId,
        })
      : (() => {
          const found = barbers.find((b) => b.id === selectedBarberId);
          return found
            ? getBarberDaySlots({
                barber: found,
                date,
                durationMinutes,
                bookings,
                manualBlocks,
                excludeBookingId,
              })
            : [];
        })();

  const openCount = slots.filter((s) => s.status === 'available').length;
  if (openCount === 0) return { level: 'full', openCount: 0 };
  if (openCount <= 6) return { level: 'limited', openCount };
  return { level: 'plenty', openCount };
};
