import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBooking } from '../../context/BookingContext';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const LanguageTransitionOverlay: React.FC = () => {
  const { langTransition, theme } = useBooking();
  const { phase, targetLang } = langTransition;
  const isActive = phase !== 'idle';
  const isEntering = phase === 'entering';
  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          key="lang-transition-veil"
          aria-hidden="true"
          className={`fixed inset-0 z-[190] flex items-center justify-center ${
            isEntering ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: isEntering ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: isEntering ? 0.3 : 0.24,
            ease: LUXURY_EASE,
          }}
          style={{
            backgroundColor: isDark
              ? 'rgba(8, 7, 6, 0.80)'
              : 'rgba(246, 244, 240, 0.86)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          {/* Subtle centered ambient glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 50% 48%, rgba(200, 168, 118, 0.11) 0%, rgba(200, 168, 118, 0.03) 34%, transparent 66%)'
                : 'radial-gradient(circle at 50% 48%, rgba(154, 116, 50, 0.10) 0%, rgba(154, 116, 50, 0.03) 34%, transparent 66%)',
            }}
          />

          {/* Editorial Target-Language Reveal */}
          <motion.div
            key={targetLang}
            className="relative z-10 flex flex-col items-center text-center select-none"
            initial={{ opacity: 0, y: 10, scale: 0.96, filter: 'blur(0px)' }}
            animate={
              isEntering
                ? { opacity: 0, y: -8, scale: 0.99, filter: 'blur(3px)' }
                : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
            }
            transition={{
              duration: isEntering ? 0.22 : 0.24,
              ease: LUXURY_EASE,
            }}
          >
            {targetLang === 'ar' ? (
              <>
                <p
                  dir="rtl"
                  className="font-tahdeeb-arabic py-1 text-3xl font-bold leading-[1.6] sm:text-4xl"
                  style={{ color: isDark ? '#EAD6AA' : '#6E4F18' }}
                >
                  العربية
                </p>
                <motion.div
                  className="mt-1.5 h-px w-[48px]"
                  style={{
                    transformOrigin: 'center center',
                    background: isDark
                      ? 'linear-gradient(90deg, transparent 0%, #C8A876 50%, transparent 100%)'
                      : 'linear-gradient(90deg, transparent 0%, #9A7432 50%, transparent 100%)',
                  }}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 0.85 }}
                  transition={{ duration: 0.26, delay: 0.06, ease: LUXURY_EASE }}
                />
                <span
                  dir="rtl"
                  className="font-tahdeeb-arabic mt-2 text-xs font-medium tracking-normal opacity-80"
                  style={{ color: isDark ? '#C5A059' : '#7D5D22' }}
                >
                  تَهْذِيب
                </span>
              </>
            ) : (
              <>
                <p
                  dir="ltr"
                  className="font-tahdeeb-serif text-2xl font-semibold tracking-[0.22em] sm:text-3xl"
                  style={{
                    paddingInlineStart: '0.22em',
                    color: isDark ? '#EAD6AA' : '#6E4F18',
                  }}
                >
                  English
                </p>
                <motion.div
                  className="mt-2.5 h-px w-[48px]"
                  style={{
                    transformOrigin: 'center center',
                    background: isDark
                      ? 'linear-gradient(90deg, transparent 0%, #C8A876 50%, transparent 100%)'
                      : 'linear-gradient(90deg, transparent 0%, #9A7432 50%, transparent 100%)',
                  }}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 0.85 }}
                  transition={{ duration: 0.26, delay: 0.06, ease: LUXURY_EASE }}
                />
                <span
                  dir="ltr"
                  className="font-tahdeeb-serif mt-2 text-[10px] font-medium tracking-[0.28em] opacity-80"
                  style={{
                    paddingInlineStart: '0.28em',
                    color: isDark ? '#C5A059' : '#7D5D22',
                  }}
                >
                  TAHDEEB
                </span>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
