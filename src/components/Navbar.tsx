import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Moon,
  Phone,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { AppTab } from '../types/booking';
import { validateProfileForm } from '../utils/validation';
import { BrandLogo } from './BrandLogo';
import { ConfirmDialog } from './ConfirmDialog';
import { Tooltip } from './Tooltip';

const DESKTOP_NAV: {
  id: Exclude<AppTab, 'privacy' | 'terms' | 'not-found'>;
  labelKey: keyof typeof UI_TEXT.nav;
}[] = [
  { id: 'home', labelKey: 'home' },
  { id: 'barbers', labelKey: 'barbers' },
  { id: 'bookings', labelKey: 'bookings' },
];

interface PopoverAnchor {
  top: number;
  left: number;
  width: number;
  originX: number;
  maxHeight: number;
}

const DEFAULT_ANCHOR: PopoverAnchor = {
  top: 72,
  left: 16,
  width: 340,
  originX: 48,
  maxHeight: 600,
};

function getButtonCenter(el: HTMLElement): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export const Navbar: React.FC<{ hideBrandMark?: boolean }> = ({ hideBrandMark = false }) => {
  const {
    language,
    dir,
    theme,
    activeTab,
    canGoBack,
    goBack,
    registerBackHandler,
    navigateTo,
    toggleLanguage,
    setTheme,
    toggleTheme,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    userProfile,
    updateUserProfile,
    upcomingUserCount,
    resetDemoData,
  } = useBooking();

  const prefersReduced = useReducedMotion();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editPhone, setEditPhone] = useState(userProfile.phone);
  const [profileErr, setProfileErr] = useState<{ name?: string; phone?: string }>({});
  const [shakeKey, setShakeKey] = useState(0);

  const [accountAnchor, setAccountAnchor] = useState<PopoverAnchor>(DEFAULT_ANCHOR);
  const [notifAnchor, setNotifAnchor] = useState<PopoverAnchor>(DEFAULT_ANCHOR);

  const notifBtnRef = useRef<HTMLButtonElement>(null);
  const accountBtnRef = useRef<HTMLButtonElement>(null);

  const computeAnchor = useCallback(
    (btnEl: HTMLElement | null, desiredWidth: number): PopoverAnchor => {
      if (!btnEl || typeof window === 'undefined') return DEFAULT_ANCHOR;
      const rect = btnEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 12;
      const width = Math.min(desiredWidth, vw - margin * 2);

      const left =
        dir === 'rtl'
          ? Math.max(margin, Math.min(rect.left, vw - width - margin))
          : Math.max(margin, Math.min(rect.right - width, vw - width - margin));

      const top = Math.min(rect.bottom + 10, Math.max(margin, vh - 220));
      const btnCenterX = rect.left + rect.width / 2;
      const originX = Math.max(20, Math.min(width - 20, btnCenterX - left));
      const maxHeight = Math.max(260, vh - top - 14);

      return { top, left, width, originX, maxHeight };
    },
    [dir]
  );

  useEffect(() => {
    setEditName(userProfile.name);
    setEditPhone(userProfile.phone);
  }, [userProfile]);

  // Keep anchor locked on viewport resize
  useEffect(() => {
    if (!accountOpen && !notifOpen) return;
    const onResize = () => {
      if (accountOpen) setAccountAnchor(computeAnchor(accountBtnRef.current, 356));
      if (notifOpen) setNotifAnchor(computeAnchor(notifBtnRef.current, 344));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [accountOpen, notifOpen, computeAnchor]);

  // Escape key closes open popover cleanly
  useEffect(() => {
    if (!accountOpen && !notifOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [accountOpen, notifOpen]);

  // Register unified back handlers for swipe-back / header back button
  useEffect(() => {
    if (!notifOpen) return;
    return registerBackHandler('navbar-notif-popover', () => {
      setNotifOpen(false);
      return true;
    });
  }, [notifOpen, registerBackHandler]);

  useEffect(() => {
    if (!accountOpen) return;
    return registerBackHandler('navbar-account-popover', () => {
      setAccountOpen(false);
      return true;
    });
  }, [accountOpen, registerBackHandler]);

  const handleToggleNotif = () => {
    if (notifOpen) {
      setNotifOpen(false);
      return;
    }
    setNotifAnchor(computeAnchor(notifBtnRef.current, 344));
    setAccountOpen(false);
    setNotifOpen(true);
  };

  const handleToggleAccount = () => {
    if (accountOpen) {
      setAccountOpen(false);
      return;
    }
    setAccountAnchor(computeAnchor(accountBtnRef.current, 356));
    setNotifOpen(false);
    setAccountOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateProfileForm(editName, editPhone, language);
    if (!res.valid) {
      setProfileErr({ name: res.nameError, phone: res.phoneError });
      setShakeKey((k) => k + 1);
      return;
    }
    setProfileErr({});
    updateUserProfile({ name: editName.trim(), phone: editPhone.trim() });
    setAccountOpen(false);
  };

  const ForwardChevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const panelOpenTransition = prefersReduced
    ? { duration: 0.15 }
    : { duration: 0.52, ease: [0.22, 1, 0.36, 1] as const };

  const panelCloseTransition = prefersReduced
    ? { duration: 0.12 }
    : { duration: 0.44, ease: [0.32, 0.72, 0, 1] as const };

  const renderNotificationsPanel = () => (
    <div className="flex max-h-full flex-col overflow-hidden">
      {/* Delicate top burnished brass hairline */}
      <div
        aria-hidden="true"
        className="h-[1.5px] w-full shrink-0 bg-gradient-to-r from-transparent via-[#C5A059]/65 to-transparent"
      />

      <div
        className="flex shrink-0 items-center justify-between gap-2 px-5 pb-3.5 pt-4"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059]/20 to-[#A92616]/18 text-[#E5C98B] ring-1 ring-[#C5A059]/30">
            <Bell className="h-4 w-4" strokeWidth={1.7} />
          </span>
          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
            {UI_TEXT.header.notifications[language]}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="flex min-h-[34px] items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-soft)]"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.9} />
              {UI_TEXT.header.markAllRead[language]}
            </button>
          )}
          <button
            type="button"
            onClick={() => setNotifOpen(false)}
            aria-label={language === 'ar' ? 'إغلاق الإشعارات' : 'Close notifications'}
            className="btn-glass flex h-9 w-9 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.34, delay: 0.1 } }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-4"
      >
        {notifications.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--text-muted)]">
            {UI_TEXT.header.noNotifications[language]}
          </p>
        ) : (
          notifications.slice(0, 8).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                setNotifOpen(false);
                if (n.targetTab && n.targetTab !== 'not-found') {
                  navigateTo(n.targetTab);
                }
              }}
              className={`w-full rounded-2xl p-3.5 text-start transition ${
                n.read
                  ? 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)]'
                  : 'bg-[var(--accent-soft)] ring-1 ring-[#A92616]/25 hover:opacity-95'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {n.title[language]}
                </span>
                {!n.read && (
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A92616]" />
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {n.message[language]}
              </p>
            </button>
          ))
        )}
      </motion.div>
    </div>
  );

  const renderAccountPanel = () => (
    <div className="flex max-h-full flex-col overflow-hidden">
      {/* Delicate top burnished brass hairline */}
      <div
        aria-hidden="true"
        className="h-[1.5px] w-full shrink-0 bg-gradient-to-r from-transparent via-[#C5A059]/70 to-transparent"
      />

      {/* Profile Header */}
      <div
        className="flex shrink-0 items-center justify-between gap-3 px-5 pb-4 pt-4"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C5A059]/22 to-[#A92616]/22 text-[#E5C98B] shadow-inner ring-1 ring-[#C5A059]/35">
            <User className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold text-[var(--text-primary)]">
              {userProfile.name}
            </p>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#C5A059]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#C5A059] ring-1 ring-[#C5A059]/25">
              <Sparkles className="h-2.5 w-2.5" strokeWidth={1.8} />
              {userProfile.memberTier[language]}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAccountOpen(false)}
          aria-label={language === 'ar' ? 'إغلاق الحساب' : 'Close account menu'}
          className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>

      {/* Scrollable Inner Body with Staggered Luxury Reveal */}
      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
        {/* KPI Row */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.34, delay: 0.08 } }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-3.5 ring-1 ring-[var(--divider)]">
            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="text-[11px] font-medium">{UI_TEXT.header.totalVisits[language]}</span>
              <Scissors className="h-3.5 w-3.5 opacity-70" strokeWidth={1.6} />
            </div>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
              {userProfile.visitsCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('bookings');
            }}
            className="rounded-2xl bg-[var(--bg-subtle)] p-3.5 text-start ring-1 ring-[var(--divider)] transition hover:bg-[var(--bg-elevated)]"
          >
            <div className="flex items-center justify-between text-[var(--text-muted)]">
              <span className="text-[11px] font-medium">{UI_TEXT.header.upcomingCount[language]}</span>
              <CalendarCheck className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={1.6} />
            </div>
            <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[var(--accent-text)]">
              {upcomingUserCount}
            </p>
          </button>
        </motion.div>

        {/* Gliding Segmented Dark / Light Switcher with Radial Wave Origin */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.34, delay: 0.13 } }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
        >
          <p className="mb-2 text-[11px] font-semibold text-[var(--text-muted)]">
            {language === 'ar' ? 'المظهر' : 'Appearance'}
          </p>
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--bg-subtle)] p-1.5 ring-1 ring-[var(--divider)]">
            <button
              type="button"
              onClick={(e) => setTheme('dark', getButtonCenter(e.currentTarget))}
              className={`relative flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition-colors ${
                theme === 'dark' ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {theme === 'dark' && (
                <motion.span
                  layoutId="themeSegmentPill"
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#27272E] to-[#1A1A20] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Moon
                  className={`h-4 w-4 transition-transform duration-300 ${
                    theme === 'dark' ? 'scale-105 text-[#E5C98B]' : ''
                  }`}
                  strokeWidth={1.7}
                />
                {language === 'ar' ? 'داكن' : 'Dark'}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => setTheme('light', getButtonCenter(e.currentTarget))}
              className={`relative flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition-colors ${
                theme === 'light' ? 'text-[#141417]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {theme === 'light' && (
                <motion.span
                  layoutId="themeSegmentPill"
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-b from-white to-[#F2EFE9] shadow-[0_6px_16px_-6px_rgba(20,20,23,0.18),inset_0_1px_0_rgba(255,255,255,0.95)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Sun
                  className={`h-4 w-4 transition-transform duration-300 ${
                    theme === 'light' ? 'scale-105 text-amber-600' : ''
                  }`}
                  strokeWidth={1.7}
                />
                {language === 'ar' ? 'فاتح' : 'Light'}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Refined Profile Form */}
        <motion.form
          onSubmit={handleSaveProfile}
          noValidate
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.34, delay: 0.18 } }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          className="space-y-2.5"
        >
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">
            {UI_TEXT.header.savedProfile[language]}
          </p>
          <motion.div
            key={`name-${shakeKey}`}
            animate={profileErr.name ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
          >
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.6}
              />
              <input
                type="text"
                value={editName}
                onChange={(e) => {
                  setEditName(e.target.value);
                  if (profileErr.name) setProfileErr((p) => ({ ...p, name: undefined }));
                }}
                aria-invalid={Boolean(profileErr.name)}
                aria-label={UI_TEXT.header.fullName[language]}
                placeholder={UI_TEXT.header.fullName[language]}
                className={`min-h-[44px] w-full rounded-2xl bg-[var(--bg-input)] ps-10 pe-3.5 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] ring-1 transition focus:outline-none sm:text-xs ${
                  profileErr.name
                    ? 'ring-[#C42E1B]'
                    : 'ring-[var(--divider)] focus:ring-[#C5A059]/60'
                }`}
              />
            </div>
            {profileErr.name && (
              <p role="alert" className="mt-1 text-[11px] text-[var(--accent-text)]">
                {profileErr.name}
              </p>
            )}
          </motion.div>

          <motion.div
            key={`phone-${shakeKey}`}
            animate={profileErr.phone ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
          >
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.6}
              />
              <input
                type="tel"
                dir="ltr"
                value={editPhone}
                onChange={(e) => {
                  setEditPhone(e.target.value);
                  if (profileErr.phone) setProfileErr((p) => ({ ...p, phone: undefined }));
                }}
                aria-invalid={Boolean(profileErr.phone)}
                aria-label={UI_TEXT.header.phone[language]}
                placeholder={UI_TEXT.header.phone[language]}
                className={`min-h-[44px] w-full rounded-2xl bg-[var(--bg-input)] ps-10 pe-3.5 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] ring-1 transition focus:outline-none sm:text-xs ${
                  profileErr.phone
                    ? 'ring-[#C42E1B]'
                    : 'ring-[var(--divider)] focus:ring-[#C5A059]/60'
                }`}
              />
            </div>
            {profileErr.phone && (
              <p role="alert" className="mt-1 text-[11px] text-[var(--accent-text)]">
                {profileErr.phone}
              </p>
            )}
          </motion.div>

          <button
            type="submit"
            className="cta-primary mt-1 min-h-[44px] w-full rounded-full text-sm font-bold sm:text-xs"
          >
            {UI_TEXT.header.saveProfile[language]}
          </button>
        </motion.form>

        {/* Action Rows with Squircle Icon Badges & Chevrons */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.34, delay: 0.22 } }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          className="space-y-1 pt-3"
          style={{ borderTop: '1px solid var(--divider)' }}
        >
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('bookings');
            }}
            className="group flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] ring-1 ring-[var(--divider)]">
              <CalendarCheck className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="flex-1 text-start">{UI_TEXT.nav.bookings[language]}</span>
            <ForwardChevron
              className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:opacity-100"
              strokeWidth={1.6}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('admin');
            }}
            className="group flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#C5A059]/12 text-[#C5A059] ring-1 ring-[#C5A059]/25">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="flex-1 text-start">{UI_TEXT.header.openAdmin[language]}</span>
            <ForwardChevron
              className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:opacity-100"
              strokeWidth={1.6}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('privacy');
            }}
            className="group flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:hidden"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] ring-1 ring-[var(--divider)]">
              <FileText className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="flex-1 text-start">
              {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </span>
            <ForwardChevron className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              setResetConfirmOpen(true);
            }}
            className="group flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2 text-sm font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="flex-1 text-start">{UI_TEXT.header.resetDemo[language]}</span>
          </button>
        </motion.div>
      </div>
    </div>
  );

  return (
    <>
      <header
        className="glass-bar sticky top-0 z-50 w-full"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:h-[74px] lg:px-8">
          <div className="flex items-center gap-2">
            {canGoBack && activeTab !== 'home' && (
              <button
                type="button"
                onClick={() => goBack()}
                aria-label={language === 'ar' ? 'رجوع' : 'Go back'}
                className="btn-glass flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
              >
                {dir === 'rtl' ? (
                  <ChevronRight className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <ChevronLeft className="h-5 w-5" strokeWidth={2} />
                )}
              </button>
            )}
            <BrandLogo
              lang={language}
              isHeaderTarget
              hideMark={hideBrandMark}
              onClick={() => navigateTo('home')}
            />
          </div>

          {/* Simplified Desktop Navigation */}
          <nav
            aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
            className="hidden items-center gap-1 rounded-full bg-[var(--bg-surface)] p-1 ring-1 ring-white/[0.05] lg:flex"
          >
            {DESKTOP_NAV.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktopNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--bg-elevated)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{UI_TEXT.nav[item.labelKey][language]}</span>
                    {item.id === 'bookings' && upcomingUserCount > 0 && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A92616] px-1 text-[10px] font-bold text-white">
                        {upcomingUserCount}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('book')}
              className="cta-primary hidden items-center gap-2 rounded-full px-5 py-2 text-xs font-bold whitespace-nowrap lg:inline-flex"
            >
              <Scissors className="h-3.5 w-3.5" strokeWidth={1.8} />
              {UI_TEXT.nav.book[language]}
            </button>

            {/* Desktop Theme Toggle (with radial circular wave origin!) */}
            <div className="hidden lg:inline-flex">
              <Tooltip
                label={
                  theme === 'dark'
                    ? language === 'ar'
                      ? 'المظهر الفاتح'
                      : 'Light mode'
                    : language === 'ar'
                    ? 'المظهر الداكن'
                    : 'Dark mode'
                }
              >
                <button
                  type="button"
                  onClick={(e) => toggleTheme(getButtonCenter(e.currentTarget))}
                  aria-label={
                    theme === 'dark'
                      ? language === 'ar'
                        ? 'التبديل إلى المظهر الفاتح'
                        : 'Switch to light mode'
                      : language === 'ar'
                      ? 'التبديل إلى المظهر الداكن'
                      : 'Switch to dark mode'
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Moon className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </Tooltip>
            </div>

            {/* Language Switcher */}
            <Tooltip label={language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}>
              <button
                type="button"
                onClick={toggleLanguage}
                className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] lg:h-10"
                aria-label={
                  language === 'ar' ? 'التبديل إلى اللغة الإنجليزية' : 'Switch language to Arabic'
                }
              >
                <Globe className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.6} />
                <span dir="ltr">{language === 'ar' ? 'EN' : 'AR'}</span>
              </button>
            </Tooltip>

            {/* Notifications Trigger */}
            <Tooltip label={UI_TEXT.header.notifications[language]}>
              <button
                ref={notifBtnRef}
                type="button"
                onClick={handleToggleNotif}
                className={`relative flex h-11 w-11 items-center justify-center rounded-full transition lg:h-10 lg:w-10 ${
                  notifOpen
                    ? 'bg-[#C5A059]/12 text-[#E5C98B] ring-1 ring-[#C5A059]/60'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
                aria-label={UI_TEXT.header.notifications[language]}
                aria-expanded={notifOpen}
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 end-2.5 h-2 w-2 rounded-full bg-[#A92616] ring-2 ring-[var(--bg-surface)]" />
                )}
              </button>
            </Tooltip>

            {/* User Account Trigger */}
            <Tooltip label={UI_TEXT.header.account[language]}>
              <button
                ref={accountBtnRef}
                type="button"
                onClick={handleToggleAccount}
                className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-medium transition lg:h-10 lg:w-auto lg:gap-2 lg:ps-1.5 lg:pe-3 ${
                  accountOpen
                    ? 'bg-[#C5A059]/12 text-[#E5C98B] ring-1 ring-[#C5A059]/60'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                aria-label={UI_TEXT.header.account[language]}
                aria-expanded={accountOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-elevated)]">
                  <User className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <span className="hidden max-w-[100px] truncate lg:inline">
                  {userProfile.name.split(' ')[0]}
                </span>
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      {/* Apple-Style Trigger-Origin Morphing Portals (Mobile + Desktop Unified) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {notifOpen && (
              <div
                key="notif-portal"
                className="fixed inset-0 z-[105]"
                role="dialog"
                aria-modal="true"
                aria-label={UI_TEXT.header.notifications[language]}
                data-swipe-ignore="true"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
                  exit={{ opacity: 0, transition: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } }}
                  onClick={() => setNotifOpen(false)}
                  className="fixed inset-0 bg-black/45 backdrop-blur-[6px]"
                />
                <motion.div
                  style={{
                    top: notifAnchor.top,
                    left: notifAnchor.left,
                    width: notifAnchor.width,
                    maxHeight: notifAnchor.maxHeight,
                    transformOrigin: `${notifAnchor.originX}px -8px`,
                  }}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.28, y: -14, filter: 'blur(10px)' }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: panelOpenTransition,
                  }}
                  exit={
                    prefersReduced
                      ? { opacity: 0, transition: { duration: 0.12 } }
                      : {
                          opacity: 0,
                          scale: 0.24,
                          y: -14,
                          filter: 'blur(8px)',
                          transition: panelCloseTransition,
                        }
                  }
                  className="fixed z-[110] flex flex-col overflow-hidden rounded-[28px] bg-[var(--bg-surface)]/95 shadow-[0_32px_84px_-18px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.09)] ring-1 ring-white/[0.09] backdrop-blur-2xl"
                >
                  {renderNotificationsPanel()}
                </motion.div>
              </div>
            )}

            {accountOpen && (
              <div
                key="account-portal"
                className="fixed inset-0 z-[105]"
                role="dialog"
                aria-modal="true"
                aria-label={UI_TEXT.header.account[language]}
                data-swipe-ignore="true"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
                  exit={{ opacity: 0, transition: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } }}
                  onClick={() => setAccountOpen(false)}
                  className="fixed inset-0 bg-black/45 backdrop-blur-[6px]"
                />
                <motion.div
                  style={{
                    top: accountAnchor.top,
                    left: accountAnchor.left,
                    width: accountAnchor.width,
                    maxHeight: accountAnchor.maxHeight,
                    transformOrigin: `${accountAnchor.originX}px -8px`,
                  }}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.28, y: -14, filter: 'blur(10px)' }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: panelOpenTransition,
                  }}
                  exit={
                    prefersReduced
                      ? { opacity: 0, transition: { duration: 0.12 } }
                      : {
                          opacity: 0,
                          scale: 0.24,
                          y: -14,
                          filter: 'blur(8px)',
                          transition: panelCloseTransition,
                        }
                  }
                  className="fixed z-[110] flex flex-col overflow-hidden rounded-[28px] bg-[var(--bg-surface)]/95 shadow-[0_32px_84px_-18px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.09)] ring-1 ring-white/[0.09] backdrop-blur-2xl"
                >
                  {renderAccountPanel()}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <ConfirmDialog
        open={resetConfirmOpen}
        title={UI_TEXT.admin.resetDemoTitle[language]}
        description={UI_TEXT.admin.resetDemoDesc[language]}
        confirmLabel={UI_TEXT.header.resetDemo[language]}
        cancelLabel={UI_TEXT.booking.back[language]}
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </>
  );
};
