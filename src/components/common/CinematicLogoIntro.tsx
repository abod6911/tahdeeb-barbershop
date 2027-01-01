import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TahdeebShearsSVG } from './TahdeebShearsSVG';

interface CinematicLogoIntroProps {
  onComplete: () => void;
  onRevealStart?: () => void;
}

const INTRO_STORAGE_KEY = 'tahdeeb_intro_seen';
const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const shouldPlayIntro = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('replayIntro') === '1') return true;
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
};

export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

interface FlightDelta {
  dx: number;
  dy: number;
  scale: number;
}

/**
 * TAHDEEB Barber & Craft — Luxury Kinetic Logo Intro (~2.55s)
 * Deep warm obsidian canvas (#080706) with breathing champagne ambient glow,
 * subtle vignette, and fine static film grain (<= 3% opacity).
 *
 * Timeline:
 *  0.00s → 0.65s  Precision stroke trace with soft golden glow trail (zero blank pause)
 *  0.55s → 1.15s  Brushed gold fill, 5° blade micro-close, 45° specular sheen & pivot glint
 *  0.85s → 1.70s  TAHDEEB tracking contraction + sheen, تَهْذِيب reveal, 1px hairline & subtitle
 *  1.80s → 2.50s  Simultaneous exit: text dissolves (1.80s), shears glide to header target (1.84s),
 *                 backdrop fades + main settles from scale(1.025) -> 1 (1.92s)
 *  Single tap anywhere after 500ms triggers Phase 4 early (no visible Skip button).
 *  prefers-reduced-motion: reduce runs a clean 300ms opacity cross-fade directly into the app.
 */
export const CinematicLogoIntro: React.FC<CinematicLogoIntroProps> = ({
  onComplete,
  onRevealStart,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const flyingMarkRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const phase4StartedRef = useRef(false);
  const mountTimeRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : Date.now()
  );
  const timersRef = useRef<number[]>([]);
  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  onCompleteRef.current = onComplete;
  onRevealStartRef.current = onRevealStart;

  const [isReduced] = useState<boolean>(() => prefersReducedMotion());
  const [textExiting, setTextExiting] = useState(false);
  const [flightActive, setFlightActive] = useState(false);
  const [fastLock, setFastLock] = useState(false);
  const [flight, setFlight] = useState<FlightDelta>({ dx: 0, dy: 0, scale: 1 });
  const [backdropFading, setBackdropFading] = useState(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    document.documentElement.classList.remove('tahdeeb-intro-lock');
    onCompleteRef.current();
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const startPhase4 = useCallback(
    (early = false) => {
      if (phase4StartedRef.current || completedRef.current) return;
      phase4StartedRef.current = true;

      if (early) {
        setFastLock(true);
      }

      // t0 + 0ms: Typography dissolves gently upward
      setTextExiting(true);

      // t0 + 40ms: Dynamically measure live header logo target & glide shears directly onto it
      scheduleTimer(() => {
        const targetEl = document.querySelector(
          '[data-intro-logo-target="true"]'
        ) as HTMLElement | null;
        const flyingEl = flyingMarkRef.current;
        if (targetEl && flyingEl) {
          const targetRect = targetEl.getBoundingClientRect();
          const startRect = flyingEl.getBoundingClientRect();
          if (targetRect.width > 0 && startRect.width > 0) {
            const startCenterX = startRect.left + startRect.width / 2;
            const startCenterY = startRect.top + startRect.height / 2;
            const targetCenterX = targetRect.left + targetRect.width / 2;
            const targetCenterY = targetRect.top + targetRect.height / 2;
            setFlight({
              dx: targetCenterX - startCenterX,
              dy: targetCenterY - startCenterY,
              scale: targetRect.width / startRect.width,
            });
          }
        }
        setFlightActive(true);
      }, 40);

      // t0 + 120ms: Overlapping obsidian backdrop fade + simultaneous main scale settle
      scheduleTimer(() => {
        setBackdropFading(true);
        onRevealStartRef.current?.();
      }, 120);

      // t0 + 690ms: Hard completion fallback aligned with 640ms flight end (+50ms buffer)
      scheduleTimer(finishIntro, 690);
    },
    [finishIntro, scheduleTimer]
  );

  useLayoutEffect(() => {
    document.documentElement.classList.add('tahdeeb-intro-lock');
    return () => {
      document.documentElement.classList.remove('tahdeeb-intro-lock');
    };
  }, []);

  // Non-passive touchmove prevention on the splash overlay (blocks iOS Safari scroll bleed)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const preventTouch = (e: TouchEvent) => {
      e.preventDefault();
    };
    el.addEventListener('touchmove', preventTouch, { passive: false });
    return () => {
      el.removeEventListener('touchmove', preventTouch);
    };
  }, []);

  useEffect(() => {
    mountTimeRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();

    if (isReduced) {
      // Reduced motion: clean 300ms opacity cross-fade directly into the app (no scale/flight)
      scheduleTimer(finishIntro, 320);
      return () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    }

    // Hard fail-safe timer: never trap the user (4200ms max)
    scheduleTimer(finishIntro, 4200);

    // Phase 4 automatic start at 1800ms
    scheduleTimer(() => {
      startPhase4(false);
    }, 1800);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [finishIntro, isReduced, scheduleTimer, startPhase4]);

  const handleEarlyTap = () => {
    if (isReduced || phase4StartedRef.current) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - mountTimeRef.current >= 500) {
      startPhase4(true);
    }
  };

  if (isReduced) {
    return (
      <motion.div
        ref={rootRef}
        className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#080706] select-none"
        role="presentation"
        aria-label="TAHDEEB Barber & Craft intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        onAnimationComplete={finishIntro}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, rgba(200, 168, 118, 0.10) 0%, rgba(200, 168, 118, 0.03) 34%, transparent 68%)',
          }}
        />
        <div aria-hidden="true" className="tahdeeb-intro-grain absolute inset-0" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-[138px] w-[120px] items-center justify-center sm:h-[161px] sm:w-[140px]">
            <TahdeebShearsSVG mode="static" className="h-full w-full" />
          </div>
          <p
            dir="ltr"
            className="font-tahdeeb-serif mt-5 text-[26px] font-semibold tracking-[0.24em] text-[#E2CE9F] sm:text-[34px]"
            style={{ paddingInlineStart: '0.24em' }}
          >
            TAHDEEB
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div
      ref={rootRef}
      onClick={handleEarlyTap}
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden select-none"
      role="presentation"
      aria-label="TAHDEEB Barber & Craft intro animation"
    >
      {/* Atmospheric warm obsidian backdrop (#080706) + ambient glow + vignette + film grain */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#080706]"
        initial={{ opacity: 1 }}
        animate={{ opacity: backdropFading ? 0 : 1 }}
        transition={{ duration: 0.52, ease: LUXURY_EASE }}
      >
        {/* Subtle breathing radial champagne ambient glow */}
        <motion.div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, rgba(200, 168, 118, 0.10) 0%, rgba(200, 168, 118, 0.03) 34%, transparent 68%)',
          }}
          initial={{ opacity: 0.35, scale: 0.94 }}
          animate={{ opacity: [0.35, 1, 0.92], scale: [0.94, 1.03, 1.0] }}
          transition={{ duration: 1.5, times: [0, 0.62, 1], ease: LUXURY_EASE }}
        />

        {/* Ultra-subtle radial edge vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 48%, rgba(4, 3, 2, 0.62) 100%)',
          }}
        />

        {/* Fine static low-opacity film grain texture (<= 3% opacity) */}
        <div className="tahdeeb-intro-grain absolute inset-0" />
      </motion.div>

      {/* Centered Composition */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Flying Shears Mark (exact same inline SVG geometry as header target) */}
        <motion.div
          ref={flyingMarkRef}
          style={{ willChange: 'transform', transformOrigin: 'center center' }}
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={
            flightActive
              ? { x: flight.dx, y: flight.dy, scale: flight.scale }
              : { x: 0, y: 0, scale: 1 }
          }
          transition={
            flightActive
              ? { duration: 0.64, ease: LUXURY_EASE }
              : { duration: 0 }
          }
          onAnimationComplete={() => {
            if (flightActive) {
              finishIntro();
            }
          }}
          className="flex h-[138px] w-[120px] items-center justify-center sm:h-[161px] sm:w-[140px]"
        >
          <TahdeebShearsSVG mode="intro" fastLock={fastLock} className="h-full w-full" />
        </motion.div>

        {/* Typography Stack — gently dissolves upward at 1.80s */}
        <motion.div
          initial={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          animate={
            textExiting
              ? { opacity: 0, y: -6, filter: 'blur(4px)' }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.26, ease: LUXURY_EASE }}
          className="mt-5 flex flex-col items-center text-center"
        >
          {/* Primary Serif Wordmark inside overflow:hidden baseline mask + synchronized light sheen */}
          <div className="overflow-hidden py-1">
            <motion.p
              dir="ltr"
              className="font-tahdeeb-serif tahdeeb-wordmark-sheen text-[26px] font-semibold sm:text-[34px]"
              initial={{ y: 10, opacity: 0, letterSpacing: '0.36em' }}
              animate={{ y: 0, opacity: 1, letterSpacing: '0.24em' }}
              transition={{
                duration: 0.55,
                delay: 0.85,
                ease: LUXURY_EASE,
              }}
              style={{ paddingInlineStart: '0.24em' }}
            >
              TAHDEEB
            </motion.p>
          </div>

          {/* Arabic Calligraphy تَهْذِيب — NO overflow-hidden & generous leading so diacritics never clip */}
          <motion.p
            dir="rtl"
            className="font-tahdeeb-arabic py-1.5 text-[30px] font-bold leading-[1.6] text-[#DFC793] sm:text-[38px]"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.48,
              delay: 0.97,
              ease: LUXURY_EASE,
            }}
          >
            تَهْذِيب
          </motion.p>

          {/* Razor-thin 1px centered gold gradient hairline (0 -> 48px) */}
          <motion.div
            aria-hidden="true"
            className="mt-2 h-px w-[48px] bg-gradient-to-r from-transparent via-[#C8A876] to-transparent"
            style={{ transformOrigin: 'center center' }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.85 }}
            transition={{
              duration: 0.32,
              delay: 1.22,
              ease: LUXURY_EASE,
            }}
          />

          {/* Micro-subtitle • BARBER & CRAFT • */}
          <motion.div
            dir="ltr"
            className="mt-2.5 flex items-center gap-2.5 text-[10px] font-medium tracking-[0.26em] text-[#B89A5D] sm:text-[11px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.88 }}
            transition={{
              duration: 0.32,
              delay: 1.36,
              ease: LUXURY_EASE,
            }}
          >
            <span className="h-[3px] w-[3px] rounded-full bg-[#C8A876]" />
            <span>BARBER &amp; CRAFT</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#C8A876]" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
