import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  AppNotification,
  AppTab,
  Barber,
  Booking,
  BookingDraft,
  BookingStatus,
  Branch,
  Language,
  ManualSlotBlock,
  ServiceItem,
  StyleItem,
  ThemeMode,
  UserProfile,
} from '../types/booking';
import {
  BARBERS,
  BRANCHES,
  DEFAULT_USER_PROFILE,
  generateInitialSeedBookings,
  INITIAL_NOTIFICATIONS,
  SERVICES,
  STYLES,
} from '../data/seedData';
import {
  getBarberDaySlots,
  getMergedAnyBarberSlots,
  getTodayLocal,
} from '../utils/slotEngine';
import { generateBookingRef } from '../utils/calendarAndShare';
import { pathToTab, TAB_PATHS, withBasePath } from '../hooks/usePageMeta';
import { initAnalyticsIfConfigured, trackEvent, trackPageView } from '../utils/analytics';
import {
  FieldErrors,
  recordSubmissionTimestamp,
  validateBookingForm,
} from '../utils/validation';

const STORAGE_KEY = 'groomer_app_state_v1';

interface PersistedState {
  language: Language;
  theme: ThemeMode;
  selectedBranchId: string;
  bookings: Booking[];
  manualBlocks: ManualSlotBlock[];
  userProfile: UserProfile;
  notifications: AppNotification[];
}

const createInitialDraft = (profile: UserProfile): BookingDraft => ({
  step: 1,
  serviceIds: [],
  styleId: undefined,
  barberId: 'any',
  date: getTodayLocal(),
  startTime: null,
  customerName: profile.name,
  customerPhone: profile.phone,
  notes: '',
  paymentMethod: 'shop',
  reschedulingBookingId: null,
});

const loadPersistedState = (): PersistedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.bookings && Array.isArray(parsed.bookings)) {
        return {
          language: parsed.language === 'en' ? 'en' : 'ar',
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          selectedBranchId:
            parsed.selectedBranchId && BRANCHES.some((b) => b.id === parsed.selectedBranchId)
              ? parsed.selectedBranchId
              : BRANCHES[0].id,
          bookings: parsed.bookings,
          manualBlocks: Array.isArray(parsed.manualBlocks) ? parsed.manualBlocks : [],
          userProfile: parsed.userProfile ?? DEFAULT_USER_PROFILE,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    language: 'ar',
    theme: 'dark',
    selectedBranchId: BRANCHES[0].id,
    bookings: generateInitialSeedBookings(),
    manualBlocks: [],
    userProfile: DEFAULT_USER_PROFILE,
    notifications: INITIAL_NOTIFICATIONS,
  };
};

export interface ConfirmResult {
  ok: boolean;
  error?:
    | 'missing_services'
    | 'missing_slot'
    | 'slot_unavailable'
    | 'invalid_name'
    | 'invalid_phone'
    | 'rate_limit'
    | 'spam_blocked';
  fieldErrors?: FieldErrors;
  booking?: Booking;
}

export interface LanguageTransitionState {
  phase: 'idle' | 'leaving' | 'swapped' | 'entering';
  targetLang: Language;
  direction: 1 | -1;
}

interface BookingContextValue {
  language: Language;
  langTransition: LanguageTransitionState;
  dir: 'rtl' | 'ltr';
  theme: ThemeMode;
  activeTab: AppTab;
  selectedBranchId: string;
  selectedBranch: Branch;
  branches: Branch[];
  barbers: Barber[];
  services: ServiceItem[];
  styles: StyleItem[];
  bookings: Booking[];
  userBookings: Booking[];
  upcomingUserCount: number;
  manualBlocks: ManualSlotBlock[];
  userProfile: UserProfile;
  notifications: AppNotification[];
  unreadCount: number;
  bookingDraft: BookingDraft;
  lastConfirmedBooking: Booking | null;
  draftTotalDuration: number;
  draftTotalPrice: number;
  draftServices: ServiceItem[];
  toastMessage: string | null;
  cookieSettingsOpen: boolean;
  canGoBack: boolean;

  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setTheme: (next: ThemeMode, origin?: { x: number; y: number }) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  setBranch: (branchId: string) => void;
  navigateTo: (tab: Exclude<AppTab, 'not-found'>) => void;
  goBack: () => boolean;
  registerBackHandler: (id: string, handler: () => boolean) => () => void;
  setCookieSettingsOpen: (open: boolean) => void;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  toggleDraftService: (serviceId: string) => void;
  startBookingWithStyle: (styleId: string) => void;
  startBookingWithService: (serviceId: string) => void;
  startBookingWithBarber: (barberId: string) => void;
  startBookAgain: (booking: Booking) => void;
  startReschedule: (bookingId: string) => void;
  cancelReschedule: () => void;
  clearLastConfirmed: () => void;
  confirmBooking: (honeypot?: string) => ConfirmResult;
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  toggleAdminSlotBlock: (
    barberId: string,
    date: string,
    time: string,
    type: 'blocked' | 'break'
  ) => void;
  markAllNotificationsRead: () => void;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'name' | 'phone'>>) => void;
  resetDemoData: () => void;
  showToast: (msg: string) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initial] = useState<PersistedState>(() => loadPersistedState());
  const [language, setLanguageState] = useState<Language>(initial.language);
  const [langTransition, setLangTransition] = useState<LanguageTransitionState>({
    phase: 'idle',
    targetLang: initial.language,
    direction: 1,
  });
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(initial.selectedBranchId);
  const [bookings, setBookings] = useState<Booking[]>(initial.bookings);
  const [manualBlocks, setManualBlocks] = useState<ManualSlotBlock[]>(initial.manualBlocks);
  const [userProfile, setUserProfile] = useState<UserProfile>(initial.userProfile);
  const [notifications, setNotifications] = useState<AppNotification[]>(initial.notifications);

  const [activeTab, setActiveTab] = useState<AppTab>(() => pathToTab(window.location.pathname));
  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(() =>
    createInitialDraft(initial.userProfile)
  );
  const [lastConfirmedBooking, setLastConfirmedBooking] = useState<Booking | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

  // Unified LIFO back-navigation stack (Lightbox -> Modals/Sheets -> Booking steps -> Prev tab -> Home)
  const historyStackRef = useRef<Exclude<AppTab, 'not-found'>[]>([]);
  const backHandlersRef = useRef<Array<{ id: string; handler: () => boolean }>>([]);
  const [handlerCount, setHandlerCount] = useState(0);
  const activeTabRef = useRef<AppTab>(activeTab);
  activeTabRef.current = activeTab;
  const activeThemeTransitionRef = useRef<{ skipTransition?: () => void } | null>(null);
  const fallbackOverlayRef = useRef<HTMLDivElement | null>(null);
  const themeSeqRef = useRef(0);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;
  const langTransitionRef = useRef<LanguageTransitionState>(langTransition);
  langTransitionRef.current = langTransition;
  const langSeqRef = useRef(0);
  const langTimersRef = useRef<number[]>([]);
  const canGoBack = activeTab !== 'home' || handlerCount > 0;

  useEffect(() => {
    return () => {
      langTimersRef.current.forEach((id) => window.clearTimeout(id));
      langTimersRef.current = [];
    };
  }, []);

  const dir: 'rtl' | 'ltr' = language === 'ar' ? 'rtl' : 'ltr';

  // Sync HTML dir/lang attributes
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  // Apply initial theme attribute and theme-color meta
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (meta) {
      meta.content = theme === 'dark' ? '#0B0B0D' : '#F6F4F0';
    }
  }, [theme]);

  // Initialize consent-gated analytics if previously accepted
  useEffect(() => {
    initAnalyticsIfConfigured();
  }, []);

  // Listen to browser Back/Forward navigation
  useEffect(() => {
    const handlePop = () => {
      const nextTab = pathToTab(window.location.pathname);
      setActiveTab(nextTab);
      if (nextTab !== 'book') setLastConfirmedBooking(null);
      trackPageView(window.location.pathname);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    const payload: PersistedState = {
      language,
      theme,
      selectedBranchId,
      bookings,
      manualBlocks,
      userProfile,
      notifications,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [language, theme, selectedBranchId, bookings, manualBlocks, userProfile, notifications]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const selectedBranch = useMemo(
    () => BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0],
    [selectedBranchId]
  );

  const userBookings = useMemo(
    () =>
      bookings
        .filter((b) => !b.isSeedSystemBooking)
        .sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`)),
    [bookings]
  );

  const upcomingUserCount = useMemo(
    () => userBookings.filter((b) => b.status === 'upcoming').length,
    [userBookings]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const draftServices = useMemo(
    () =>
      bookingDraft.serviceIds
        .map((id) => SERVICES.find((s) => s.id === id))
        .filter((s): s is ServiceItem => Boolean(s)),
    [bookingDraft.serviceIds]
  );

  const draftTotalDuration = useMemo(() => {
    if (draftServices.length === 0) return 0;
    return draftServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  }, [draftServices]);

  const draftTotalPrice = useMemo(
    () => draftServices.reduce((sum, s) => sum + s.price, 0),
    [draftServices]
  );

  const setLanguage = useCallback((next: Language) => {
    const currentPhase = langTransitionRef.current.phase;
    if (currentPhase === 'idle' && next === languageRef.current) return;
    if (currentPhase !== 'idle' && next === langTransitionRef.current.targetLang) return;

    langTimersRef.current.forEach((id) => window.clearTimeout(id));
    langTimersRef.current = [];
    const seq = ++langSeqRef.current;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      document.documentElement.lang = next;
      document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
      setLanguageState(next);
      setLangTransition({ phase: 'idle', targetLang: next, direction: 1 });
      return;
    }

    const direction: 1 | -1 = next === 'en' ? 1 : -1;
    setLangTransition({ phase: 'leaving', targetLang: next, direction });

    langTimersRef.current.push(
      window.setTimeout(() => {
        if (langSeqRef.current !== seq) return;
        document.documentElement.lang = next;
        document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
        setLanguageState(next);
        setLangTransition({ phase: 'swapped', targetLang: next, direction });
      }, 250)
    );

    langTimersRef.current.push(
      window.setTimeout(() => {
        if (langSeqRef.current !== seq) return;
        setLangTransition({ phase: 'entering', targetLang: next, direction });
      }, 420)
    );

    langTimersRef.current.push(
      window.setTimeout(() => {
        if (langSeqRef.current !== seq) return;
        setLangTransition({ phase: 'idle', targetLang: next, direction: 1 });
        langTimersRef.current = [];
      }, 790)
    );
  }, []);

  const toggleLanguage = useCallback(() => {
    const baseLang =
      langTransitionRef.current.phase !== 'idle'
        ? langTransitionRef.current.targetLang
        : languageRef.current;
    setLanguage(baseLang === 'ar' ? 'en' : 'ar');
  }, [setLanguage]);

  // Silky unhurried 720ms radial circular theme wave expanding directly from the pressed point
  const setTheme = useCallback((next: ThemeMode, origin?: { x: number; y: number }) => {
    const root = document.documentElement;
    if (root.dataset.theme === next) return;

    const seq = ++themeSeqRef.current;

    // Cleanly cancel/replace any active transition on rapid double-tap
    if (activeThemeTransitionRef.current) {
      try {
        activeThemeTransitionRef.current.skipTransition?.();
      } catch {
        // Ignore if already finished
      }
      activeThemeTransitionRef.current = null;
    }
    if (fallbackOverlayRef.current) {
      fallbackOverlayRef.current.remove();
      fallbackOverlayRef.current = null;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      root.classList.add('theme-switching');
      root.dataset.theme = next;
      setThemeState(next);
      void root.offsetHeight;
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          root.classList.remove('theme-switching');
        });
      });
      return;
    }

    const x = origin ? origin.x : window.innerWidth / 2;
    const y = origin ? origin.y : window.innerHeight / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const docAny = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
        skipTransition?: () => void;
      };
    };

    if (typeof docAny.startViewTransition === 'function') {
      root.classList.add('theme-transitioning');
      try {
        const transition = docAny.startViewTransition(() => {
          flushSync(() => {
            root.dataset.theme = next;
            setThemeState(next);
          });
        });
        activeThemeTransitionRef.current = transition;

        transition.ready
          .then(() => {
            if (themeSeqRef.current !== seq) return;
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 720,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Safe fallback if view transition is interrupted
          });

        transition.finished.finally(() => {
          if (themeSeqRef.current === seq) {
            root.classList.remove('theme-transitioning');
            activeThemeTransitionRef.current = null;
          }
        });
        return;
      } catch {
        if (themeSeqRef.current === seq) {
          root.classList.remove('theme-transitioning');
          activeThemeTransitionRef.current = null;
        }
      }
    }

    // Fallback circular clip-path wave overlay for browsers without View Transitions API
    root.classList.add('theme-transitioning');
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.zIndex = '9999';
    overlay.style.pointerEvents = 'none';
    overlay.style.backgroundColor = next === 'dark' ? '#0B0B0D' : '#F6F4F0';
    overlay.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    document.body.appendChild(overlay);
    fallbackOverlayRef.current = overlay;

    const expand = overlay.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)` },
      ],
      { duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );

    expand.onfinish = () => {
      if (themeSeqRef.current !== seq) return;
      root.dataset.theme = next;
      setThemeState(next);
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 240,
        easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
        fill: 'forwards',
      });
      fade.onfinish = () => {
        overlay.remove();
        if (themeSeqRef.current === seq) {
          fallbackOverlayRef.current = null;
          root.classList.remove('theme-transitioning');
        }
      };
    };
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      setTheme(next, origin);
    },
    [setTheme]
  );

  const setBranch = useCallback((branchId: string) => {
    if (BRANCHES.some((b) => b.id === branchId)) {
      setSelectedBranchId(branchId);
    }
  }, []);

  const navigateTo = useCallback((tab: Exclude<AppTab, 'not-found'>) => {
    const prevTab = activeTabRef.current;
    if (tab === 'home') {
      historyStackRef.current = [];
    } else if (prevTab !== tab && prevTab !== 'not-found') {
      const stack = historyStackRef.current;
      if (stack[stack.length - 1] !== prevTab) {
        stack.push(prevTab);
        if (stack.length > 20) stack.shift();
      }
    }

    const targetPath = withBasePath(TAB_PATHS[tab]);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveTab(tab);
    if (tab !== 'book') {
      setLastConfirmedBooking(null);
    }
    trackPageView(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const registerBackHandler = useCallback((id: string, handler: () => boolean) => {
    backHandlersRef.current = [
      ...backHandlersRef.current.filter((entry) => entry.id !== id),
      { id, handler },
    ];
    setHandlerCount(backHandlersRef.current.length);
    return () => {
      backHandlersRef.current = backHandlersRef.current.filter((entry) => entry.id !== id);
      setHandlerCount(backHandlersRef.current.length);
    };
  }, []);

  const goBack = useCallback((): boolean => {
    // 1. Give topmost registered modal / lightbox / bottom sheet / stepper first crack
    const handlers = backHandlersRef.current;
    for (let i = handlers.length - 1; i >= 0; i--) {
      if (handlers[i].handler()) {
        return true;
      }
    }

    // 2. Otherwise pop previous tab from history stack (or return home)
    const current = activeTabRef.current;
    if (current === 'home') return false;

    const stack = historyStackRef.current;
    let nextTab: Exclude<AppTab, 'not-found'> = 'home';
    while (stack.length > 0) {
      const popped = stack.pop()!;
      if (popped !== current) {
        nextTab = popped;
        break;
      }
    }

    const targetPath = withBasePath(TAB_PATHS[nextTab]);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveTab(nextTab);
    if (nextTab !== 'book') {
      setLastConfirmedBooking(null);
    }
    trackPageView(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }, []);

  const updateDraft = useCallback((patch: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleDraftService = useCallback((serviceId: string) => {
    setBookingDraft((prev) => {
      const exists = prev.serviceIds.includes(serviceId);
      const serviceIds = exists
        ? prev.serviceIds.filter((id) => id !== serviceId)
        : [...prev.serviceIds, serviceId];
      return { ...prev, serviceIds, startTime: null };
    });
  }, []);

  const startBookingWithStyle = useCallback(
    (styleId: string) => {
      const style = STYLES.find((s) => s.id === styleId);
      if (!style) return;
      setLastConfirmedBooking(null);
      setBookingDraft((prev) => ({
        ...prev,
        step: 2,
        styleId: style.id,
        serviceIds: [style.linkedServiceId],
        startTime: null,
        reschedulingBookingId: null,
      }));
      navigateTo('book');
    },
    [navigateTo]
  );

  const startBookingWithService = useCallback(
    (serviceId: string) => {
      setLastConfirmedBooking(null);
      setBookingDraft((prev) => ({
        ...prev,
        step: 2,
        serviceIds: prev.serviceIds.includes(serviceId)
          ? prev.serviceIds
          : [...prev.serviceIds, serviceId],
        startTime: null,
        reschedulingBookingId: null,
      }));
      navigateTo('book');
    },
    [navigateTo]
  );

  const startBookingWithBarber = useCallback(
    (barberId: string) => {
      setLastConfirmedBooking(null);
      setBookingDraft((prev) => ({
        ...prev,
        barberId,
        step: 2,
        serviceIds: [],
        styleId: undefined,
        startTime: null,
        reschedulingBookingId: null,
      }));
      navigateTo('book');
    },
    [navigateTo]
  );

  const startBookAgain = useCallback(
    (booking: Booking) => {
      setLastConfirmedBooking(null);
      setBookingDraft({
        step: 2,
        serviceIds: [],
        styleId: undefined,
        barberId: booking.barberId,
        date: getTodayLocal(),
        startTime: null,
        customerName: booking.customerName || userProfile.name,
        customerPhone: booking.customerPhone || userProfile.phone,
        notes: booking.notes || '',
        paymentMethod: 'shop',
        reschedulingBookingId: null,
      });
      navigateTo('book');
    },
    [navigateTo, userProfile]
  );

  const startReschedule = useCallback(
    (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target) return;
      setLastConfirmedBooking(null);
      setBookingDraft({
        step: 2,
        serviceIds: [],
        styleId: undefined,
        barberId: target.barberId,
        date: target.date,
        startTime: null,
        customerName: target.customerName,
        customerPhone: target.customerPhone,
        notes: target.notes || '',
        paymentMethod: 'shop',
        reschedulingBookingId: target.id,
      });
      navigateTo('book');
    },
    [bookings, navigateTo]
  );

  const cancelReschedule = useCallback(() => {
    setBookingDraft(createInitialDraft(userProfile));
  }, [userProfile]);

  const clearLastConfirmed = useCallback(() => {
    setLastConfirmedBooking(null);
    setBookingDraft(createInitialDraft(userProfile));
  }, [userProfile]);

  const confirmBooking = useCallback(
    (honeypot?: string): ConfirmResult => {
      const check = validateBookingForm(
        {
          customerName: bookingDraft.customerName,
          customerPhone: bookingDraft.customerPhone,
          notes: bookingDraft.notes,
          hasSlot: Boolean(bookingDraft.startTime),
          honeypot,
        },
        language
      );

      if (check.isBot) {
        return { ok: false, error: 'spam_blocked' };
      }

      if (!check.valid) {
        if (check.errors.rateLimit) {
          return { ok: false, error: 'rate_limit', fieldErrors: check.errors };
        }
        if (check.errors.slot) {
          return { ok: false, error: 'missing_slot', fieldErrors: check.errors };
        }
        if (check.errors.customerName) {
          return { ok: false, error: 'invalid_name', fieldErrors: check.errors };
        }
        if (check.errors.customerPhone) {
          return { ok: false, error: 'invalid_phone', fieldErrors: check.errors };
        }
        return { ok: false, error: 'invalid_name', fieldErrors: check.errors };
      }

      const existing = bookingDraft.reschedulingBookingId
        ? bookings.find((b) => b.id === bookingDraft.reschedulingBookingId)
        : undefined;
      const duration = existing?.durationMinutes || 30;
      const excludeId = bookingDraft.reschedulingBookingId || null;

      let resolvedBarberId = bookingDraft.barberId;
      if (bookingDraft.barberId === 'any') {
        const merged = getMergedAnyBarberSlots({
          barbers: BARBERS,
          date: bookingDraft.date,
          durationMinutes: duration,
          bookings,
          manualBlocks,
          excludeBookingId: excludeId,
        });
        const match = merged.find(
          (s) => s.time === bookingDraft.startTime && s.status === 'available'
        );
        if (!match || !match.assignedBarberId) {
          return { ok: false, error: 'slot_unavailable' };
        }
        resolvedBarberId = match.assignedBarberId;
      } else {
        const barber = BARBERS.find((b) => b.id === bookingDraft.barberId);
        if (!barber) return { ok: false, error: 'slot_unavailable' };
        const slots = getBarberDaySlots({
          barber,
          date: bookingDraft.date,
          durationMinutes: duration,
          bookings,
          manualBlocks,
          excludeBookingId: excludeId,
        });
        const match = slots.find(
          (s) => s.time === bookingDraft.startTime && s.status === 'available'
        );
        if (!match) {
          return { ok: false, error: 'slot_unavailable' };
        }
      }

      const barber = BARBERS.find((b) => b.id === resolvedBarberId);
      recordSubmissionTimestamp();

      if (bookingDraft.reschedulingBookingId) {
        let updatedBooking: Booking | undefined;
        setBookings((prev) =>
          prev.map((b) => {
            if (b.id !== bookingDraft.reschedulingBookingId) return b;
            updatedBooking = {
              ...b,
              barberId: resolvedBarberId,
              serviceIds: [],
              styleId: undefined,
              date: bookingDraft.date,
              startTime: bookingDraft.startTime!,
              durationMinutes: duration,
              totalPrice: 0,
              customerName: bookingDraft.customerName.trim(),
              customerPhone: bookingDraft.customerPhone.trim(),
              notes: bookingDraft.notes.trim(),
              paymentMethod: 'shop',
              status: 'upcoming',
            };
            return updatedBooking;
          })
        );

        if (updatedBooking) {
          setLastConfirmedBooking(updatedBooking);
          setNotifications((prev) => [
            {
              id: `notif-${Date.now()}`,
              title: { ar: 'تمت إعادة جدولة الحجز', en: 'Booking Rescheduled' },
              message: {
                ar: `تم نقل الحجز ${updatedBooking!.refCode} مع ${barber?.name.ar ?? ''} إلى ${updatedBooking!.date} الساعة ${updatedBooking!.startTime}.`,
                en: `Booking ${updatedBooking!.refCode} with ${barber?.name.en ?? ''} moved to ${updatedBooking!.date} at ${updatedBooking!.startTime}.`,
              },
              timestamp: new Date().toISOString(),
              read: false,
              type: 'booking',
              targetTab: 'bookings',
            },
            ...prev,
          ]);
          trackEvent('booking_rescheduled', { price: draftTotalPrice });
          showToast(
            language === 'ar'
              ? `تم تحديث موعدك ${updatedBooking.refCode}`
              : `Updated booking ${updatedBooking.refCode}`
          );
          return { ok: true, booking: updatedBooking };
        }
      }

      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        refCode: generateBookingRef(),
        branchId: selectedBranchId,
        barberId: resolvedBarberId,
        serviceIds: [],
        styleId: undefined,
        date: bookingDraft.date,
        startTime: bookingDraft.startTime!,
        durationMinutes: duration,
        totalPrice: 0,
        customerName: bookingDraft.customerName.trim(),
        customerPhone: bookingDraft.customerPhone.trim(),
        notes: bookingDraft.notes.trim(),
        paymentMethod: 'shop',
        status: 'upcoming',
        isSeedSystemBooking: false,
        createdAt: new Date().toISOString(),
      };

      setBookings((prev) => [newBooking, ...prev]);
      setLastConfirmedBooking(newBooking);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: { ar: 'تم تأكيد حجز جديد', en: 'New Booking Confirmed' },
          message: {
            ar: `رقم الحجز ${newBooking.refCode} مع ${barber?.name.ar ?? ''} في ${newBooking.date} الساعة ${newBooking.startTime}.`,
            en: `Booking ${newBooking.refCode} with ${barber?.name.en ?? ''} on ${newBooking.date} at ${newBooking.startTime}.`,
          },
          timestamp: new Date().toISOString(),
          read: false,
          type: 'booking',
          targetTab: 'bookings',
        },
        ...prev,
      ]);
      trackEvent('booking_confirmed', { price: draftTotalPrice, duration });
      showToast(
        language === 'ar'
          ? `تم تأكيد الحجز ${newBooking.refCode} وإقفال الوقت`
          : `Confirmed ${newBooking.refCode} & locked slot`
      );
      return { ok: true, booking: newBooking };
    },
    [
      bookingDraft,
      bookings,
      draftTotalDuration,
      draftTotalPrice,
      language,
      manualBlocks,
      selectedBranchId,
      showToast,
    ]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      if (target) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: { ar: 'تم إلغاء الحجز وتحرير الوقت', en: 'Booking Cancelled — Slot Released' },
            message: {
              ar: `أصبح الوقت ${target.startTime} بتاريخ ${target.date} متاحاً مجدداً.`,
              en: `Time slot ${target.startTime} on ${target.date} is now available again.`,
            },
            timestamp: new Date().toISOString(),
            read: false,
            type: 'booking',
            targetTab: 'book',
          },
          ...prev,
        ]);
        showToast(
          language === 'ar'
            ? `تم إلغاء ${target.refCode} وتحرير الموعد فوراً`
            : `Cancelled ${target.refCode} — slot is now Available`
        );
      }
    },
    [bookings, language, showToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      const target = bookings.find((b) => b.id === bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
      if (target) {
        showToast(
          language === 'ar'
            ? `تم تحديث حالة ${target.refCode}`
            : `Updated status for ${target.refCode}`
        );
      }
    },
    [bookings, language, showToast]
  );

  const toggleAdminSlotBlock = useCallback(
    (barberId: string, date: string, time: string, type: 'blocked' | 'break') => {
      setManualBlocks((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.barberId === barberId && item.date === date && item.time === time
        );
        if (existingIndex >= 0) {
          return prev.filter((_, idx) => idx !== existingIndex);
        }
        return [
          ...prev,
          {
            id: `blk-${barberId}-${date}-${time}-${Date.now()}`,
            barberId,
            date,
            time,
            type,
          },
        ];
      });
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'phone'>>) => {
      setUserProfile((prev) => ({ ...prev, ...patch }));
      setBookingDraft((prev) => ({
        ...prev,
        customerName: patch.name ?? prev.customerName,
        customerPhone: patch.phone ?? prev.customerPhone,
      }));
      showToast(language === 'ar' ? 'تم حفظ بيانات الحساب' : 'Profile saved');
    },
    [language, showToast]
  );

  const resetDemoData = useCallback(() => {
    const freshBookings = generateInitialSeedBookings();
    setBookings(freshBookings);
    setManualBlocks([]);
    setUserProfile(DEFAULT_USER_PROFILE);
    setNotifications(INITIAL_NOTIFICATIONS);
    setLastConfirmedBooking(null);
    setBookingDraft(createInitialDraft(DEFAULT_USER_PROFILE));
    showToast(
      language === 'ar'
        ? 'تمت إعادة ضبط البيانات التجريبية'
        : 'Demo data restored to default'
    );
  }, [language, showToast]);

  const value: BookingContextValue = {
    language,
    langTransition,
    dir,
    theme,
    activeTab,
    selectedBranchId,
    selectedBranch,
    branches: BRANCHES,
    barbers: BARBERS,
    services: SERVICES,
    styles: STYLES,
    bookings,
    userBookings,
    upcomingUserCount,
    manualBlocks,
    userProfile,
    notifications,
    unreadCount,
    bookingDraft,
    lastConfirmedBooking,
    draftTotalDuration,
    draftTotalPrice,
    draftServices,
    toastMessage,
    cookieSettingsOpen,
    canGoBack,
    setLanguage,
    toggleLanguage,
    setTheme,
    toggleTheme,
    setBranch,
    navigateTo,
    goBack,
    registerBackHandler,
    setCookieSettingsOpen,
    updateDraft,
    toggleDraftService,
    startBookingWithStyle,
    startBookingWithService,
    startBookingWithBarber,
    startBookAgain,
    startReschedule,
    cancelReschedule,
    clearLastConfirmed,
    confirmBooking,
    cancelBooking,
    updateBookingStatus,
    toggleAdminSlotBlock,
    markAllNotificationsRead,
    updateUserProfile,
    resetDemoData,
    showToast,
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};

export const useBooking = (): BookingContextValue => {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
};
