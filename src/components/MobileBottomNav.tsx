import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Compass, Home, Scissors, Users } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { UI_TEXT } from '../data/translations';
import { AppTab } from '../types/booking';

const DOCK_ITEMS: {
  id: Exclude<AppTab, 'privacy' | 'terms' | 'not-found'>;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  labelKey: keyof typeof UI_TEXT.nav;
  isPrimary?: boolean;
}[] = [
  { id: 'home', icon: Home, labelKey: 'home' },
  { id: 'explore', icon: Compass, labelKey: 'exploreShort' },
  { id: 'book', icon: Scissors, labelKey: 'bookShort', isPrimary: true },
  { id: 'barbers', icon: Users, labelKey: 'barbers' },
  { id: 'bookings', icon: CalendarCheck, labelKey: 'bookingsShort' },
];

export const MobileBottomNav: React.FC = () => {
  const { activeTab, lastConfirmedBooking, navigateTo, language, upcomingUserCount } =
    useBooking();

  // Hide dock during active checkout steps so only ONE clean checkout bar sits at bottom
  if (activeTab === 'book' && !lastConfirmedBooking) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 lg:hidden pb-[env(safe-area-inset-bottom)]">
      <nav
        aria-label={language === 'ar' ? 'التنقل السفلي' : 'Bottom navigation'}
        className="glass-dock pointer-events-auto flex w-full max-w-md items-center justify-between rounded-full px-2 py-1.5"
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.isPrimary) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className="relative flex flex-col items-center justify-center rounded-full px-2.5 py-1"
                aria-label={UI_TEXT.nav[item.labelKey][language]}
              >
                <span className="cta-primary flex h-11 w-11 items-center justify-center rounded-full">
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
              aria-label={UI_TEXT.nav[item.labelKey][language]}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileDockActive"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0.5 inset-y-0.5 rounded-full bg-[var(--bg-elevated)]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="h-[19px] w-[19px]" strokeWidth={1.6} />
                {item.id === 'bookings' && upcomingUserCount > 0 && (
                  <span className="absolute -top-1 -end-2 h-2 w-2 rounded-full bg-[#A92616]" />
                )}
              </span>
              <span className="relative z-10 max-w-[72px] whitespace-nowrap leading-tight">
                {UI_TEXT.nav[item.labelKey][language]}
              </span>
              {isActive && (
                <span className="relative z-10 h-1 w-1 rounded-full bg-[#A92616]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
