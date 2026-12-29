import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TahdeebShearsSVG } from './TahdeebShearsSVG';

interface CinematicLogoIntroProps {
  onComplete: () => void;
}

const INTRO_STORAGE_KEY = 'tahdeeb_intro_seen';

export const shouldPlayIntro = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('replayIntro') === '1') return true;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
};

interface FlightDelta {
  dx: number;
  dy: number;
  scale: number;
}

/**
 * TAHDEEB Barber & Craft — Precision Kinetic Logo Intro (~3.40s)
 * Pure matte obsidian canvas (#050505), zero neon flares, zero background clutter.
 *
 * Timeline:
 *  0.00s → 0.45s  Hairline brass contour trace rising from pivot
 *  0.45s → 0.90s  12° weighted harmonic snip + burnished gold bloom
 *  0.90s → 1.65s  Strictly clipped razor-edge specular glint across blades & screw
 *  1.15s → 1.85s  TAHDEEB serif + تَهْذِيب Arabic calligraphy reveal
 *  1.50s → 1.90s  • BARBER & CRAFT • micro-subtitle fade
 *  1.95s → 2.20s  Dignified hero hold
 *  2.20s → 2.40s  Wordmark dissolves upward leaving pure shears
 *  2.40s → 3.40s  Unhurried royal flight into [data-intro-logo-target] (1000ms)
 *                 Backdrop stays solid for 450ms, then fades over final 550ms
 */
export const CinematicLogoIntro: React.FC<CinematicLogoIntroProps> = ({ onComplete }) => {
  const flyingMarkRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const [phase, setPhase] = useState<'hero' | 'textExit' | 'flight'>('hero');
  const [flight, setFlight] = useState<FlightDelta>({ dx: 0, dy: 0, scale: 1 });
  const [backdropFading, setBackdropFading] = useState(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    document.documentElement.classList.remove('tahdeeb-intro-lock');
    onComplete();
  };

  useLayoutEffect(() => {
    document.documentElement.classList.add('tahdeeb-intro-lock');
    return () => {
      document.documentElement.classList.remove('tahdeeb-intro-lock');
    };
  }, []);

  useEffect(() => {
    const timers: number[] = [];

    // Hard fail-safe timer: never trap the user (5000ms max)
    timers.push(window.setTimeout(finishIntro, 5000));

    // Phase 3b: Wordmark dissolves softly (2.20s)
    timers.push(
      window.setTimeout(() => {
        setPhase('textExit');
      }, 2200)
    );

    // Phase 4: Measure resting header target and initiate royal flight (2.40s)
    timers.push(
      window.setTimeout(() => {
        const targetEl = document.querySelector('[data-intro-logo-target="true"]') as HTMLElement | null;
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
        setPhase('flight');
      }, 2400)
    );

    // Delayed backdrop dissolve: opaque for first 450ms of flight, fades over final 550ms
    timers.push(
      window.setTimeout(() => {
        setBackdropFading(true);
      }, 2850)
    );

    // Phase 5: Pixel-locked landing & instant active handoff (~3.40s)
    timers.push(window.setTimeout(finishIntro, 3420));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden select-none"
      role="presentation"
      aria-label="TAHDEEB Barber & Craft intro animation"
    >
      {/* Pure matte obsidian backdrop (#050505) — ZERO flares, ZERO neon glows */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-[#050505]"
        initial={{ opacity: 1 }}
        animate={{ opacity: backdropFading ? 0 : 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Centered Composition */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Flying Shears Mark (exact same inline SVG geometry as header target) */}
        <motion.div
          ref={flyingMarkRef}
          style={{ willChange: 'transform', transformOrigin: 'center center' }}
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={
            phase === 'flight'
              ? { x: flight.dx, y: flight.dy, scale: flight.scale }
              : { x: 0, y: 0, scale: 1 }
          }
          transition={
            phase === 'flight'
              ? { duration: 1.0, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
          className="flex h-[138px] w-[120px] items-center justify-center sm:h-[161px] sm:w-[140px]"
        >
          <TahdeebShearsSVG mode="intro" className="h-full w-full" />
        </motion.div>

        {/* Typography Stack — exits smoothly at 2.20s leaving only the pure shears */}
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          animate={
            phase === 'textExit' || phase === 'flight'
              ? { opacity: 0, y: -5 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="mt-5 flex flex-col items-center text-center"
        >
          {/* Primary Serif Wordmark inside overflow:hidden mask */}
          <div className="overflow-hidden py-0.5">
            <motion.p
              dir="ltr"
              className="font-tahdeeb-serif text-[26px] font-semibold text-[#E2CE9F] sm:text-[34px]"
              initial={{ y: 12, opacity: 0, letterSpacing: '0.44em' }}
              animate={{ y: 0, opacity: 1, letterSpacing: '0.28em' }}
              transition={{
                duration: 0.7,
                delay: 1.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ paddingInlineStart: '0.28em' }}
            >
              TAHDEEB
            </motion.p>
          </div>

          {/* Arabic Calligraphy تَهْذِيب */}
          <motion.p
            dir="rtl"
            className="font-tahdeeb-arabic mt-1.5 text-[30px] font-bold leading-none text-[#DFC793] sm:text-[38px]"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.65,
              delay: 1.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            تَهْذِيب
          </motion.p>

          {/* Micro-subtitle with flanking brass dots */}
          <motion.div
            dir="ltr"
            className="mt-3.5 flex items-center gap-2.5 text-[10px] font-medium tracking-[0.26em] text-[#B89A5D] sm:text-[11px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.88 }}
            transition={{
              duration: 0.4,
              delay: 1.5,
              ease: 'easeOut',
            }}
          >
            <span className="h-[3px] w-[3px] rounded-full bg-[#C5A059]" />
            <span>BARBER &amp; CRAFT</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#C5A059]" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
