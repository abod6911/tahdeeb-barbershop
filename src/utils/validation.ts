import { Language } from '../types/booking';

export interface FieldErrors {
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  slot?: string;
  rateLimit?: string;
}

export interface ValidationInput {
  customerName: string;
  customerPhone: string;
  notes?: string;
  hasSlot: boolean;
  honeypot?: string;
}

export interface ValidationResult {
  valid: boolean;
  isBot?: boolean;
  errors: FieldErrors;
}

const RATE_LIMIT_KEY = 'groomer_submit_timestamps';
const MAX_SUBMISSIONS_WINDOW = 5; // max 5 bookings per 60 seconds
const WINDOW_MS = 60_000;

export const checkClientRateLimit = (): boolean => {
  try {
    const now = Date.now();
    const raw = sessionStorage.getItem(RATE_LIMIT_KEY);
    const list: number[] = raw ? JSON.parse(raw) : [];
    const recent = list.filter((ts) => now - ts < WINDOW_MS);
    if (recent.length >= MAX_SUBMISSIONS_WINDOW) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
};

export const recordSubmissionTimestamp = (): void => {
  try {
    const now = Date.now();
    const raw = sessionStorage.getItem(RATE_LIMIT_KEY);
    const list: number[] = raw ? JSON.parse(raw) : [];
    const recent = list.filter((ts) => now - ts < WINDOW_MS);
    recent.push(now);
    sessionStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // Ignore storage issues
  }
};

/**
 * Shared validation rules mirroring future Supabase Edge Function / server validation.
 */
export const validateBookingForm = (
  input: ValidationInput,
  lang: Language
): ValidationResult => {
  // Honeypot anti-spam trap (hidden field humans never fill)
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { valid: false, isBot: true, errors: {} };
  }

  const errors: FieldErrors = {};

  if (!checkClientRateLimit()) {
    errors.rateLimit =
      lang === 'ar'
        ? 'تم إرسال عدة طلبات بسرعة. انتظر لحظة ثم حاول مجدداً.'
        : 'Too many submissions in a short window. Please wait a moment and try again.';
  }

  const trimmedName = input.customerName.trim();
  if (trimmedName.length < 2) {
    errors.customerName =
      lang === 'ar'
        ? 'يرجى إدخال الاسم الكامل (حرفين على الأقل).'
        : 'Please enter your full name (at least 2 characters).';
  } else if (trimmedName.length > 80) {
    errors.customerName =
      lang === 'ar'
        ? 'الاسم طويل جداً (الحد الأقصى 80 حرفاً).'
        : 'Name is too long (80 characters max).';
  }

  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    errors.customerPhone =
      lang === 'ar'
        ? 'يرجى إدخال رقم جوال صحيح (8 إلى 15 رقماً).'
        : 'Please enter a valid mobile number (8–15 digits).';
  }

  if (input.notes && input.notes.length > 400) {
    errors.notes =
      lang === 'ar'
        ? 'الملاحظات تتجاوز الحد المسموح (400 حرف).'
        : 'Notes exceed the maximum length (400 characters).';
  }

  if (!input.hasSlot) {
    errors.slot =
      lang === 'ar'
        ? 'يرجى اختيار وقت متاح من الجدول.'
        : 'Please select an available time slot.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateProfileForm = (
  name: string,
  phone: string,
  lang: Language
): { valid: boolean; nameError?: string; phoneError?: string } => {
  const digits = phone.replace(/\D/g, '');
  const nameError =
    name.trim().length < 2
      ? lang === 'ar'
        ? 'أدخل اسماً من حرفين على الأقل.'
        : 'Enter at least 2 characters.'
      : undefined;
  const phoneError =
    digits.length < 8 || digits.length > 15
      ? lang === 'ar'
        ? 'أدخل رقم جوال صحيح.'
        : 'Enter a valid phone number.'
      : undefined;
  return { valid: !nameError && !phoneError, nameError, phoneError };
};
