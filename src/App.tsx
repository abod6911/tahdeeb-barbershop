import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { BookingProvider, useBooking } from './context/BookingContext';
import { TooltipProvider } from './components/Tooltip';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { SwipeBackHandler } from './components/SwipeBackHandler';
import {
  CinematicLogoIntro,
  prefersReducedMotion,
  shouldPlayIntro,
} from './components/common/CinematicLogoIntro';
import { LanguageTransitionOverlay } from './components/common/LanguageTransitionOverlay';
import { HomePage } from './pages/HomePage';
import { usePageMeta } from './hooks/usePageMeta';

const BarbersPage = lazy(() =>
  import('./pages/BarbersPage').then((m) => ({ default: m.BarbersPage }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const MyBookingsPage = lazy(() =>
  import('./pages/MyBookingsPage').then((m) => ({ default: m.MyBookingsPage }))
);
const BookingPassPage = lazy(() =>
  import('./pages/BookingPassPage').then((m) => ({ default: m.BookingPassPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const PageFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8">
    <div className="h-10 w-56 rounded-full bg-[var(--bg-surface)]" />
    <div className="mt-4 h-5 w-96 max-w-full rounded-full bg-[var(--bg-surface)]/70" />
    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-80 rounded-3xl bg-[var(--bg-surface)]" />
      ))}
    </div>
  </div>
);

const AppShell: React.FC = () => {
  const { activeTab, lastConfirmedBooking, language, langTransition, toastMessage } = useBooking();
  // Synchronous check avoids any flash of main UI before #060504 intro mounts
  const [introActive, setIntroActive] = useState<boolean>(() => shouldPlayIntro());
  const [headerMarkHidden, setHeaderMarkHidden] = useState<boolean>(() => shouldPlayIntro());
  const [introRevealStage, setIntroRevealStage] = useState<'covered' | 'settling' | 'idle'>(() =>
    shouldPlayIntro() && !prefersReducedMotion() ? 'covered' : 'idle'
  );
  const [overlayLocked, setOverlayLocked] = useState(false);
  const bgWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bgWrapperRef.current;
    if (!el) return;
    el.inert = overlayLocked;
  }, [overlayLocked]);

  const handleIntroMarkReveal = useCallback(() => {
    setHeaderMarkHidden(false);
  }, []);

  const handleIntroRevealStart = useCallback(() => {
    setIntroRevealStage((prev) => (prev === 'idle' ? 'idle' : 'settling'));
  }, []);

  const handleIntroComplete = useCallback(() => {
    setHeaderMarkHidden(false);
    setIntroActive(false);
    setIntroRevealStage('idle');
  }, []);

  const mainRevealStyle: React.CSSProperties | undefined = (() => {
    if (introRevealStage === 'covered') {
      return {
        transform: 'scale(1.03)',
        transformOrigin: '50% 24vh',
        willChange: 'transform',
      };
    }
    if (introRevealStage === 'settling') {
      return {
        transform: 'scale(1)',
        transformOrigin: '50% 24vh',
        willChange: 'transform',
        transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
      };
    }
    if (langTransition.phase === 'leaving') {
      return {
        opacity: 0.25,
        transform: `translate3d(${langTransition.direction * -14}px, 0, 0) scale(0.992)`,
        transition: 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1), opacity 220ms ease',
        willChange: 'transform, opacity',
      };
    }
    if (langTransition.phase === 'swapped') {
      return {
        opacity: 0,
        transform: `translate3d(${langTransition.direction * 16}px, 0, 0) scale(0.992)`,
        transition: 'none',
        willChange: 'transform, opacity',
      };
    }
    if (langTransition.phase === 'entering') {
      return {
        opacity: 1,
        transform: 'translate3d(0, 0, 0) scale(1)',
        transition: 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
        willChange: 'transform, opacity',
      };
    }
    return undefined;
  })();

  usePageMeta(activeTab, language);

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return <BookingPage />;
      case 'barbers':
        return <BarbersPage />;
      case 'book':
        return <BookingPage />;
      case 'bookings':
        return <MyBookingsPage />;
      case 'pass':
        return <BookingPassPage />;
      case 'admin':
        return <AdminPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      default:
        return <NotFoundPage />;
    }
  };

  const hideFooterOnMobileCheckout = activeTab === 'book' && !lastConfirmedBooking;

  return (
    <div className="app-atmosphere flex min-h-screen w-full flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {introActive && (
        <CinematicLogoIntro
          onMarkReveal={handleIntroMarkReveal}
          onRevealStart={handleIntroRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      <Navbar hideBrandMark={headerMarkHidden} onOverlayLockChange={setOverlayLocked} />

      <LanguageTransitionOverlay />

      <div
        ref={bgWrapperRef}
        aria-hidden={overlayLocked ? 'true' : undefined}
        className={`flex flex-1 flex-col ${overlayLocked ? 'pointer-events-none select-none' : ''}`}
      >
        <SwipeBackHandler />

        <main data-swipe-back-surface="true" className="w-full flex-1" style={mainRevealStyle}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
            className="w-full"
          >
            <Suspense fallback={<PageFallback />}>{renderPage()}</Suspense>
          </motion.div>
        </main>

        <div className={hideFooterOnMobileCheckout ? 'hidden lg:block' : ''}>
          <Footer />
        </div>

        <MobileBottomNav />
        {!introActive && <CookieConsentBanner />}
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -28 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="toast-surface fixed top-20 inset-x-4 z-[95] mx-auto flex w-fit max-w-md items-center gap-2.5 rounded-full px-5 py-3 text-xs font-semibold sm:text-sm"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" strokeWidth={1.8} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <BookingProvider>
          <AppShell />
        </BookingProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}
