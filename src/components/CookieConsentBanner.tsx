import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { getCookieConsent, setCookieConsent } from '../utils/analytics';

export const CookieConsentBanner: React.FC = () => {
  const {
    language,
    activeTab,
    bookingDraft,
    navigateTo,
    cookieSettingsOpen,
    setCookieSettingsOpen,
  } = useBooking();
  const [visible, setVisible] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      const timer = window.setTimeout(() => setVisible(true), 1200);
      return () => window.clearTimeout(timer);
    }
    setAnalyticsEnabled(existing.analytics);
  }, []);

  useEffect(() => {
    if (cookieSettingsOpen) {
      const existing = getCookieConsent();
      setAnalyticsEnabled(existing?.analytics ?? false);
      setVisible(true);
    }
  }, [cookieSettingsOpen]);

  // Avoid colliding with fixed mobile booking/cart bars unless user explicitly opened settings
  const suppressForActiveBar =
    !cookieSettingsOpen &&
    (activeTab === 'book' || (activeTab === 'explore' && bookingDraft.serviceIds.length > 0));

  const handleClose = (analytics: boolean) => {
    setCookieConsent(analytics);
    setAnalyticsEnabled(analytics);
    setVisible(false);
    setCookieSettingsOpen(false);
  };

  return (
    <AnimatePresence>
      {visible && !suppressForActiveBar && (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label={language === 'ar' ? 'إعدادات ملفات الارتباط' : 'Cookie Preferences'}
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          className="fixed inset-x-4 bottom-24 z-[80] mx-auto max-w-xl rounded-3xl bg-[var(--bg-surface)] p-5 shadow-2xl lg:bottom-6 lg:end-6 lg:start-auto lg:mx-0"
          style={{ boxShadow: '0 24px 60px -18px rgba(0,0,0,0.65), 0 0 0 1px var(--divider)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
                <Cookie className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {language === 'ar' ? 'خصوصيتك وملفات الارتباط' : 'Your Privacy & Cookies'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {language === 'ar'
                    ? 'نستخدم التخزين الضروري لحفظ حجوزاتك وتفضيلات اللغة والمظهر. لا نفعّل التحليلات إلا بموافقتك.'
                    : 'We use essential storage to keep your bookings, language, and theme preferences. Analytics run only if you opt in.'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setVisible(false);
                      setCookieSettingsOpen(false);
                      navigateTo('privacy');
                    }}
                    className="font-semibold text-[var(--accent-text)] underline underline-offset-2"
                  >
                    {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
                  </button>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleClose(false)}
              aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>

          {cookieSettingsOpen && (
            <div className="mt-4 space-y-2 rounded-2xl bg-[var(--bg-subtle)] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.7} />
                  {language === 'ar' ? 'ملفات ضرورية (دائماً مفعّلة)' : 'Essential (always on)'}
                </span>
                <span className="text-[var(--text-muted)]">
                  {language === 'ar' ? 'الحجز والإعدادات' : 'Bookings & theme'}
                </span>
              </div>
              <label className="flex min-h-[40px] cursor-pointer items-center justify-between pt-1">
                <span className="font-medium text-[var(--text-secondary)]">
                  {language === 'ar' ? 'تحليلات الأداء الاختيارية' : 'Optional analytics'}
                </span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="h-5 w-5 accent-[#A92616]"
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleClose(true)}
              className="cta-primary min-h-[44px] flex-1 rounded-full px-4 text-xs font-bold"
            >
              {language === 'ar' ? 'قبول الكل' : 'Accept All'}
            </button>
            <button
              type="button"
              onClick={() => handleClose(false)}
              className="min-h-[44px] flex-1 rounded-full bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
            >
              {language === 'ar' ? 'الضروري فقط' : 'Essential Only'}
            </button>
            {cookieSettingsOpen && (
              <button
                type="button"
                onClick={() => handleClose(analyticsEnabled)}
                className="min-h-[44px] w-full rounded-full bg-[var(--bg-subtle)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
              >
                {language === 'ar' ? 'حفظ التفضيلات' : 'Save Preferences'}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
