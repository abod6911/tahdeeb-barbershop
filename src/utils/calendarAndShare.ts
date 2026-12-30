import { Barber, Booking, Branch, Language, ServiceItem } from '../types/booking';
import { formatDisplayDate, formatTimeDisplay, minutesToTime, timeToMinutes } from './slotEngine';

export const generateBookingRef = (): string => {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `#THB-${num}`;
};

const pad2 = (n: number): string => String(n).padStart(2, '0');

const toICSDateTime = (dateStr: string, timeStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return `${y}${pad2(m)}${pad2(d)}T${pad2(hh)}${pad2(mm)}00`;
};

const escapeICS = (text: string): string =>
  text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');

export const downloadICSFile = (
  booking: Booking,
  barber: Barber | undefined,
  services: ServiceItem[],
  branch: Branch | undefined,
  lang: Language
): void => {
  const start = toICSDateTime(booking.date, booking.startTime);
  const endTime = minutesToTime(timeToMinutes(booking.startTime) + booking.durationMinutes);
  const end = toICSDateTime(booking.date, endTime);
  const serviceList = services.map((s) => s.name[lang]).join(' + ');
  const summary = `${lang === 'ar' ? 'تَهْذِيب' : 'TAHDEEB'}: ${serviceList || (lang === 'ar' ? 'موعد حلاقة' : 'Grooming Session')}`;
  const location = branch ? `${branch.name[lang]} — ${branch.address[lang]}` : 'TAHDEEB Barber & Craft';
  const desc = [
    `${lang === 'ar' ? 'رقم الحجز' : 'Ref'}: ${booking.refCode}`,
    `${lang === 'ar' ? 'الحلاق' : 'Barber'}: ${barber ? barber.name[lang] : ''}`,
    `${lang === 'ar' ? 'الخدمات' : 'Services'}: ${serviceList}`,
    `${lang === 'ar' ? 'الإجمالي' : 'Total'}: ${booking.totalPrice} SAR`,
    booking.notes ? `${lang === 'ar' ? 'ملاحظات' : 'Notes'}: ${booking.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TAHDEEB Barber & Craft//Booking Engine//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@tahdeeb.sa`,
    `DTSTAMP:${toICSDateTime(booking.date, booking.startTime)}Z`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeICS(summary)}`,
    `DESCRIPTION:${escapeICS(desc)}`,
    `LOCATION:${escapeICS(location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `TAHDEEB-${booking.refCode.replace('#', '')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const buildWhatsAppShareUrl = (
  booking: Booking,
  barber: Barber | undefined,
  services: ServiceItem[],
  branch: Branch | undefined,
  lang: Language
): string => {
  const serviceList = services.map((s) => s.name[lang]).join('، ');
  const dateLabel = formatDisplayDate(booking.date, lang);
  const timeLabel = formatTimeDisplay(booking.startTime, lang);
  const message =
    lang === 'ar'
      ? [
          `تأكيد موعد حلاقة — تَهْذِيب`,
          `رقم الحجز: ${booking.refCode}`,
          `الفرع: ${branch?.name.ar ?? ''}`,
          `الحلاق: ${barber?.name.ar ?? ''}`,
          `الخدمات: ${serviceList}`,
          `التاريخ: ${dateLabel}`,
          `الوقت: ${timeLabel} (${booking.durationMinutes} دقيقة)`,
          `الإجمالي: ${booking.totalPrice} ر.س`,
        ].join('\n')
      : [
          `Appointment Confirmed — TAHDEEB`,
          `Booking Ref: ${booking.refCode}`,
          `Branch: ${branch?.name.en ?? ''}`,
          `Barber: ${barber?.name.en ?? ''}`,
          `Services: ${serviceList}`,
          `Date: ${dateLabel}`,
          `Time: ${timeLabel} (${booking.durationMinutes} min)`,
          `Total: ${booking.totalPrice} SAR`,
        ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
};
