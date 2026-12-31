import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, PanInfo, useDragControls, useMotionValue } from 'framer-motion';
import {
  Bell,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Moon,
  RotateCcw,
  Scissors,
  ShieldCheck,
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
  { id: 'explore', labelKey: 'explore' },
  { id: 'bookings', labelKey: 'bookings' },
];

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
    toggleTheme,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    userProfile,
    updateUserProfile,
    upcomingUserCount,
    resetDemoData,
  } = useBooking();

  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editPhone, setEditPhone] = useState(userProfile.phone);
  const [profileErr, setProfileErr] = useState<{ name?: string; phone?: string }>({});
  const [shakeKey, setShakeKey] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const notifY = useMotionValue(0);
  const notifDrag = useDragControls();
  const accountY = useMotionValue(0);
  const accountDrag = useDragControls();

  // Register back handlers for open sheets/popovers
  useEffect(() => {
    if (!notifOpen) return;
    return registerBackHandler('navbar-notif-sheet', () => {
      setNotifOpen(false);
      return true;
    });
  }, [notifOpen, registerBackHandler]);

  useEffect(() => {
    if (!accountOpen) return;
    return registerBackHandler('navbar-account-sheet', () => {
      setAccountOpen(false);
      return true;
    });
  }, [accountOpen, registerBackHandler]);

  const handleSheetDragEnd = (
    mv: typeof notifY,
    close: () => void,
    info: PanInfo
  ) => {
    const velocity = mv.getVelocity();
    if (info.offset.y > 110 || velocity > 460) {
      animate(mv, 560, { type: 'spring', duration: 0.4, bounce: 0, velocity });
      window.setTimeout(() => {
        mv.set(0);
        close();
      }, 150);
    } else {
      animate(mv, 0, { type: 'spring', stiffness: 360, damping: 32, velocity });
    }
  };

  useEffect(() => {
    setEditName(userProfile.name);
    setEditPhone(userProfile.phone);
  }, [userProfile]);

  // Close desktop popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (window.innerWidth < 640) return;
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lock body scroll on mobile while a bottom sheet is open
  useEffect(() => {
    const isMobile = window.innerWidth < 640;
    if (isMobile && (notifOpen || accountOpen)) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [notifOpen, accountOpen]);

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

  const renderNotificationsContent = () => (
    <>
      <div
        className="flex shrink-0 items-center justify-between px-5 pb-3.5 pt-2 sm:px-4 sm:pt-0"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <span className="font-display text-base font-bold text-[var(--text-primary)] sm:text-sm">
          {UI_TEXT.header.notifications[language]}
        </span>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)]"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
              {UI_TEXT.header.markAllRead[language]}
            </button>
          )}
          <button
            type="button"
            onClick={() => setNotifOpen(false)}
            aria-label={language === 'ar' ? 'إغلاق الإشعارات' : 'Close notifications'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] sm:hidden"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-4 sm:max-h-72 sm:p-3">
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
              className={`min-h-[56px] w-full rounded-2xl p-3.5 text-start ${
                n.read
                  ? 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)]'
                  : 'bg-[var(--accent-soft)] hover:opacity-90'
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
      </div>
    </>
  );

  const renderAccountContent = () => (
    <>
      <div
        className="flex shrink-0 items-center justify-between gap-3 px-5 pb-4 pt-2 sm:px-0 sm:pt-0"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <User className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
              {userProfile.name}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{userProfile.memberTier[language]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAccountOpen(false)}
          aria-label={language === 'ar' ? 'إغلاق الحساب' : 'Close account menu'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] sm:hidden"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:max-h-[75vh] sm:p-0 sm:pt-4">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-3 text-center">
            <p className="text-lg font-bold tabular-nums text-[var(--text-primary)]">
              {userProfile.visitsCount}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {UI_TEXT.header.totalVisits[language]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('bookings');
            }}
            className="rounded-2xl bg-[var(--bg-subtle)] p-3 text-center hover:bg-[var(--bg-elevated)]"
          >
            <p className="text-lg font-bold tabular-nums text-[var(--accent-text)]">
              {upcomingUserCount}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {UI_TEXT.header.upcomingCount[language]}
            </p>
          </button>
        </div>

        {/* Theme Switcher inside mobile menu */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-subtle)] p-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => {
              if (theme !== 'dark') toggleTheme();
            }}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
              theme === 'dark'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Moon className="h-4 w-4" strokeWidth={1.6} />
            {language === 'ar' ? 'داكن' : 'Dark'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (theme !== 'light') toggleTheme();
            }}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
              theme === 'light'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Sun className="h-4 w-4" strokeWidth={1.6} />
            {language === 'ar' ? 'فاتح' : 'Light'}
          </button>
        </div>

        <form onSubmit={handleSaveProfile} noValidate className="space-y-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {UI_TEXT.header.savedProfile[language]}
          </p>
          <motion.div
            key={`name-${shakeKey}`}
            animate={profileErr.name ? { x: [0, -10, 10, -6, 6, -3, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
          >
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
              className={`min-h-[44px] w-full rounded-xl bg-[var(--bg-input)] px-3.5 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-xs ${
                profileErr.name
                  ? 'ring-1 ring-[#C42E1B]'
                  : 'focus:ring-1 focus:ring-[#A92616]'
              }`}
            />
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
              className={`min-h-[44px] w-full rounded-xl bg-[var(--bg-input)] px-3.5 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none sm:text-xs ${
                profileErr.phone
                  ? 'ring-1 ring-[#C42E1B]'
                  : 'focus:ring-1 focus:ring-[#A92616]'
              }`}
            />
            {profileErr.phone && (
              <p role="alert" className="mt-1 text-[11px] text-[var(--accent-text)]">
                {profileErr.phone}
              </p>
            )}
          </motion.div>

          <button
            type="submit"
            className="cta-primary min-h-[44px] w-full rounded-full text-sm font-semibold sm:text-xs"
          >
            {UI_TEXT.header.saveProfile[language]}
          </button>
        </form>

        <div
          className="space-y-1.5 pt-3"
          style={{ borderTop: '1px solid var(--divider)' }}
        >
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('bookings');
            }}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)]">
              <CalendarCheck className="h-4 w-4" strokeWidth={1.6} />
            </span>
            {UI_TEXT.nav.bookings[language]}
          </button>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('admin');
            }}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[#E5C98B]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
            </span>
            {UI_TEXT.header.openAdmin[language]}
          </button>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              navigateTo('privacy');
            }}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:hidden"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <FileText className="h-4 w-4" strokeWidth={1.6} />
            </span>
            {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              setResetConfirmOpen(true);
            }}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-2.5 text-sm font-medium text-[var(--accent-text)] hover:bg-[var(--accent-soft)] sm:min-h-[42px] sm:text-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
            </span>
            {UI_TEXT.header.resetDemo[language]}
          </button>
        </div>
      </div>
    </>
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

          {/* Simplified Desktop Navigation (4 clean tabs + standalone Book CTA) */}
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

          {/* Controls: Standalone Primary Book CTA (desktop) + refined glass controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('book')}
              className="cta-primary hidden items-center gap-2 rounded-full px-5 py-2 text-xs font-bold whitespace-nowrap lg:inline-flex"
            >
              <Scissors className="h-3.5 w-3.5" strokeWidth={1.8} />
              {UI_TEXT.nav.book[language]}
            </button>
            {/* Desktop-only Theme Toggle (mobile users access it in the Account/Menu sheet) */}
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
                  onClick={toggleTheme}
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

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <Tooltip label={UI_TEXT.header.notifications[language]}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setAccountOpen(false);
                  }}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:h-10 lg:w-10"
                  aria-label={UI_TEXT.header.notifications[language]}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2.5 end-2.5 h-2 w-2 rounded-full bg-[#A92616] ring-2 ring-[var(--bg-surface)]" />
                  )}
                </button>
              </Tooltip>

              {/* Desktop Popover */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: 4 }}
                    transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                    className="surface-card hidden sm:flex sm:flex-col sm:absolute sm:top-12 sm:end-0 sm:z-50 sm:w-80 sm:rounded-3xl sm:p-4"
                  >
                    {renderNotificationsContent()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Account / Menu */}
            <div ref={accountRef} className="relative">
              <Tooltip label={UI_TEXT.header.account[language]}>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] lg:h-10 lg:w-auto lg:gap-2 lg:ps-1.5 lg:pe-3"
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

              {/* Desktop Popover */}
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: 4 }}
                    transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                    className="surface-card hidden sm:block sm:absolute sm:top-12 sm:end-0 sm:z-50 sm:w-80 sm:rounded-3xl sm:p-5"
                  >
                    {renderAccountContent()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Opaque Bottom Sheet — Notifications */}
      <AnimatePresence>
        {notifOpen && (
          <div className="fixed inset-0 z-[85] flex items-end sm:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setNotifOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              style={{ y: notifY }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={notifDrag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 320 }}
              dragElastic={{ top: 0.04, bottom: 0.45 }}
              onDragEnd={(_, info) =>
                handleSheetDragEnd(notifY, () => setNotifOpen(false), info)
              }
              className="relative z-10 flex max-h-[82vh] w-full flex-col rounded-t-3xl bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)] shadow-2xl"
            >
              <div
                onPointerDown={(e) => notifDrag.start(e)}
                className="flex cursor-grab touch-none justify-center pt-3 pb-2"
              >
                <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
              </div>
              {renderNotificationsContent()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Opaque Bottom Sheet — Account, Theme & Menu */}
      <AnimatePresence>
        {accountOpen && (
          <div className="fixed inset-0 z-[85] flex items-end sm:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setAccountOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              style={{ y: accountY }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={accountDrag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 320 }}
              dragElastic={{ top: 0.04, bottom: 0.45 }}
              onDragEnd={(_, info) =>
                handleSheetDragEnd(accountY, () => setAccountOpen(false), info)
              }
              className="relative z-10 flex max-h-[88vh] w-full flex-col rounded-t-3xl bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)] shadow-2xl"
            >
              <div
                onPointerDown={(e) => accountDrag.start(e)}
                className="flex cursor-grab touch-none justify-center pt-3 pb-2"
              >
                <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
              </div>
              {renderAccountContent()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
