import React from 'react';
import { MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { BrandLogo } from './BrandLogo';
import { withBasePath } from '../hooks/usePageMeta';

export const Footer: React.FC = () => {
  const { language, branches, navigateTo, setCookieSettingsOpen } = useBooking();

  return (
    <footer
      className="relative mt-20 bg-[var(--bg-subtle)] pb-36 pt-16 lg:mt-24 lg:pb-14"
      style={{ borderTop: '1px solid var(--divider)' }}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo lang={language} onClick={() => navigateTo('home')} />
            <p className="max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
              {UI_TEXT.footer.about[language]}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/${branches[0].whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-500" strokeWidth={1.6} />
                {language === 'ar' ? 'واتساب' : 'WhatsApp'}
              </a>
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
                {UI_TEXT.nav.admin[language]}
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-3 font-display text-sm font-bold text-[var(--text-primary)]">
              {UI_TEXT.footer.linksTitle[language]}
            </h4>
            <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
              {(['home', 'explore', 'barbers', 'book', 'bookings'] as const).map((tab) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => navigateTo(tab)}
                    className="inline-flex min-h-[38px] items-center transition hover:text-[var(--text-primary)]"
                  >
                    {UI_TEXT.nav[tab][language]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Branches */}
          <div>
            <h4 className="mb-4 font-display text-sm font-bold text-[var(--text-primary)]">
              {UI_TEXT.footer.branchesTitle[language]}
            </h4>
            <div className="space-y-5">
              {branches.map((branch) => (
                <div key={branch.id} className="space-y-1 text-sm">
                  <p className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={1.6} />
                    {branch.name[language]}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {branch.address[language]}
                  </p>
                  <a
                    href={`tel:${branch.phone.replace(/\s/g, '')}`}
                    dir="ltr"
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <Phone className="h-3.5 w-3.5" strokeWidth={1.6} />
                    {branch.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Working Hours & Legal */}
          <div>
            <h4 className="mb-4 font-display text-sm font-bold text-[var(--text-primary)]">
              {UI_TEXT.footer.hoursTitle[language]}
            </h4>
            <div className="space-y-2.5 rounded-2xl bg-[var(--bg-surface)] p-4 text-xs">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>{language === 'ar' ? 'السبت – الخميس' : 'Sat – Thu'}</span>
                <span className="font-semibold text-[var(--text-primary)]" dir="ltr">
                  10:00 AM – 11:00 PM
                </span>
              </div>
              <div
                className="flex items-center justify-between pt-2.5 text-[var(--text-secondary)]"
                style={{ borderTop: '1px solid var(--divider)' }}
              >
                <span>{language === 'ar' ? 'الجمعة' : 'Friday'}</span>
                <span className="font-semibold text-[var(--text-primary)]" dir="ltr">
                  1:00 PM – 11:00 PM
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--text-muted)]">
              <a
                href={withBasePath('/privacy')}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('privacy');
                }}
                className="inline-flex min-h-[36px] items-center hover:text-[var(--text-primary)]"
              >
                {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
              </a>
              <a
                href={withBasePath('/terms')}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('terms');
                }}
                className="inline-flex min-h-[36px] items-center hover:text-[var(--text-primary)]"
              >
                {language === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
              </a>
              <button
                type="button"
                onClick={() => setCookieSettingsOpen(true)}
                className="inline-flex min-h-[36px] items-center hover:text-[var(--text-primary)]"
              >
                {language === 'ar' ? 'إعدادات ملفات الارتباط' : 'Cookie Settings'}
              </button>
            </div>
          </div>
        </div>

        <div
          className="mt-12 flex flex-col items-center justify-between gap-2 pt-6 text-xs text-[var(--text-muted)] sm:flex-row"
          style={{ borderTop: '1px solid var(--divider)' }}
        >
          <p>{UI_TEXT.footer.rights[language]}</p>
          <p>
            {language === 'ar'
              ? 'الرياض، المملكة العربية السعودية'
              : 'Riyadh, Saudi Arabia'}
          </p>
        </div>
      </div>
    </footer>
  );
};
