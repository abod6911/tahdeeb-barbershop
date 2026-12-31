import { Booking } from '../types/booking';
import { withBasePath } from '../hooks/usePageMeta';

export interface ParsedBookingPass {
  refCode: string;
  barberId: string;
  branchId: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  totalPrice: number;
  serviceIds: string[];
  customerName: string;
}

/**
 * Builds a compact, real verification URL encoded inside the booking QR code.
 * Scanning with any iOS/Android camera opens the live Digital Check-In Pass page.
 */
export function buildBookingPassUrl(booking: Booking): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://tahdeeb-barbershop.pages.dev';

  const params = new URLSearchParams();
  params.set('r', booking.refCode.replace(/^#/, ''));
  params.set('b', booking.barberId);
  params.set('br', booking.branchId);
  params.set('d', booking.date);
  params.set('t', booking.startTime);
  params.set('m', String(booking.durationMinutes));
  if (booking.totalPrice > 0) {
    params.set('p', String(booking.totalPrice));
  }
  if (booking.serviceIds.length > 0) {
    params.set('s', booking.serviceIds.join(','));
  }
  if (booking.customerName) {
    params.set('n', booking.customerName.trim().slice(0, 40));
  }

  return `${origin}${withBasePath('/pass')}?${params.toString()}`;
}

export function buildBookingPassRelativePath(booking: Booking): string {
  const full = buildBookingPassUrl(booking);
  try {
    const parsed = new URL(full);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return withBasePath('/pass');
  }
}

export function parseBookingPassParams(search: string): ParsedBookingPass | null {
  try {
    const params = new URLSearchParams(search);
    const rawRef = params.get('r')?.trim();
    const date = params.get('d')?.trim();
    const startTime = params.get('t')?.trim();

    if (!rawRef || !date || !startTime) {
      return null;
    }

    const refCode = rawRef.startsWith('#') ? rawRef : `#${rawRef}`;
    const barberId = params.get('b')?.trim() || '';
    const branchId = params.get('br')?.trim() || '';
    const durationMinutes = Number(params.get('m')) || 30;
    const totalPrice = Number(params.get('p')) || 0;
    const serviceIds = (params.get('s') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const customerName = params.get('n')?.trim() || '';

    return {
      refCode,
      barberId,
      branchId,
      date,
      startTime,
      durationMinutes,
      totalPrice,
      serviceIds,
      customerName,
    };
  } catch {
    return null;
  }
}
