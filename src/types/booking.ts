export type Language = 'ar' | 'en';

export type ThemeMode = 'dark' | 'light';

export interface LocalizedText {
  ar: string;
  en: string;
}

export type AppTab =
  | 'home'
  | 'explore'
  | 'barbers'
  | 'book'
  | 'bookings'
  | 'pass'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'not-found';

export type ServiceCategory =
  | 'all'
  | 'haircuts'
  | 'beard'
  | 'skin-fade'
  | 'vip'
  | 'kids'
  | 'skincare';

export interface WorkingHoursDay {
  dayIndex: number; // 0 = Sunday ... 6 = Saturday
  open: string; // "10:00"
  close: string; // "23:00"
  closed?: boolean;
}

export interface Branch {
  id: string;
  name: LocalizedText;
  city: LocalizedText;
  address: LocalizedText;
  phone: string;
  whatsapp: string;
  mapUrl: string;
  rating: number;
  reviewCount: number;
  coordinatesLabel: string;
  hoursSummary: LocalizedText;
  weeklyHours: WorkingHoursDay[];
}

export interface StyleItem {
  id: string;
  name: LocalizedText;
  category: Exclude<ServiceCategory, 'all'>;
  image: string;
  shortDesc: LocalizedText;
  fullDesc: LocalizedText;
  faceShapes: LocalizedText[];
  linkedServiceId: string;
  durationMinutes: number;
  price: number;
  trending?: boolean;
  tags: LocalizedText[];
}

export interface ServiceItem {
  id: string;
  name: LocalizedText;
  category: Exclude<ServiceCategory, 'all'>;
  image: string;
  shortDesc: LocalizedText;
  fullDesc: LocalizedText;
  durationMinutes: number;
  price: number;
  popular?: boolean;
  includes?: LocalizedText[];
}

export interface BarberReview {
  id: string;
  author: LocalizedText;
  rating: number;
  date: string; // YYYY-MM-DD
  comment: LocalizedText;
  serviceName: LocalizedText;
}

export interface Barber {
  id: string;
  name: LocalizedText;
  title: LocalizedText;
  specialty: LocalizedText;
  specialtyTag: Exclude<ServiceCategory, 'all'>;
  branchIds: string[];
  avatar: string;
  bio: LocalizedText;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  languages: LocalizedText[];
  workingDays: number[]; // 0=Sun..6=Sat
  shiftStart: string; // "10:00"
  shiftEnd: string; // "23:00"
  breakSlots: string[];
  portfolio: string[];
  reviews: BarberReview[];
  featured?: boolean;
}

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';

export type SlotStatus = 'available' | 'booked' | 'break' | 'insufficient';

export interface TimeSlot {
  time: string;
  period: SlotPeriod;
  status: SlotStatus;
  assignedBarberId?: string;
  bookingRef?: string;
  bookingCustomerName?: string;
  manualBlockReason?: 'break' | 'blocked';
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  refCode: string;
  branchId: string;
  barberId: string;
  serviceIds: string[];
  styleId?: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  notes?: string;
  paymentMethod: 'shop' | 'online_preview';
  status: BookingStatus;
  isSeedSystemBooking?: boolean;
  createdAt: string;
}

export interface ManualSlotBlock {
  id: string;
  barberId: string;
  date: string;
  time: string;
  type: 'break' | 'blocked';
  note?: string;
}

export interface AppNotification {
  id: string;
  title: LocalizedText;
  message: LocalizedText;
  timestamp: string;
  read: boolean;
  type: 'booking' | 'reminder' | 'system' | 'admin';
  targetTab?: AppTab;
}

export interface UserProfile {
  name: string;
  phone: string;
  memberTier: LocalizedText;
  visitsCount: number;
}

export interface FAQItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ShopReview {
  id: string;
  author: LocalizedText;
  rating: number;
  date: string;
  branchId: string;
  comment: LocalizedText;
  barberName: LocalizedText;
}

export interface BookingDraft {
  step: 1 | 2 | 3 | 4;
  serviceIds: string[];
  styleId?: string;
  barberId: string | 'any';
  date: string;
  startTime: string | null;
  customerName: string;
  customerPhone: string;
  notes: string;
  paymentMethod: 'shop' | 'online_preview';
  reschedulingBookingId?: string | null;
}

export type AvailabilityLevel = 'plenty' | 'limited' | 'full';
