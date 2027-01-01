import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TahdeebShearsSVG } from './TahdeebShearsSVG';

interface CinematicLogoIntroProps {
  onComplete: () => void;
  onRevealStart?: () => void;
  onMarkReveal?: () => void;
}

const INTRO_STORAGE_KEY = 'tahdeeb_intro_seen';
const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WORDMARK_LETTERS = ['T', 'A', 'H', 'D', 'E', 'E', 'B'];
const WORDMARK_CENTER = 3; // 'D'

// Deterministic subtle gold dust motes inside the overhead boutique spotlight zone
const DUST_MOTES: Array<{
  left: string;
  top: string;
  size: number;
  peakOpacity: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
}> = [
  { left: '22%', top: '18%', size: 2, peakOpacity: 0.3, driftX: 4, driftY: -22, duration: 3.0, delay: 0.1 },
  { left: '31%', top: '11%', size: 1.5, peakOpacity: 0.24, driftX: -3, driftY: -19, duration: 2.8, delay: 0.3 },
  { left: '41%', top: '24%', size: 2.5, peakOpacity: 0.38, driftX: 5, driftY: -28, duration: 3.2, delay: 0.0 },
  { left: '48%', top: '14%', size: 1.8, peakOpacity: 0.32, driftX: -4, driftY: -24, duration: 2.9, delay: 0.45 },
  { left: '56%', top: '21%', size: 3, peakOpacity: 0.42, driftX: 3, driftY: -31, duration: 3.3, delay: 0.15 },
  { left: '64%', top: '12%', size: 1.6, peakOpacity: 0.22, driftX: -5, driftY: -20, duration: 2.7, delay: 0.35 },
  { left: '74%', top: '19%', size: 2.2, peakOpacity: 0.34, driftX: 4, driftY: -26, duration: 3.1, delay: 0.2 },
  { left: '27%', top: '34%', size: 2.6, peakOpacity: 0.36, driftX: -4, driftY: -29, duration: 3.2, delay: 0.5 },
  { left: '37%', top: '42%', size: 1.8, peakOpacity: 0.26, driftX: 6, driftY: -21, duration: 2.8, delay: 0.1 },
  { left: '44%', top: '52%', size: 2.2, peakOpacity: 0.28, driftX: -3, driftY: -25, duration: 3.0, delay: 0.25 },
  { left: '54%', top: '47%', size: 2.8, peakOpacity: 0.44, driftX: 4, driftY: -34, duration: 3.4, delay: 0.05 },
  { left: '62%', top: '38%', size: 1.5, peakOpacity: 0.2, driftX: -5, driftY: -18, duration: 2.6, delay: 0.4 },
  { left: '70%', top: '33%', size: 2.4, peakOpacity: 0.32, driftX: 3, driftY: -27, duration: 3.1, delay: 0.15 },
  { left: '79%', top: '44%', size: 1.7, peakOpacity: 0.18, driftX: -4, driftY: -20, duration: 2.9, delay: 0.3 },
  { left: '19%', top: '48%', size: 1.8, peakOpacity: 0.22, driftX: 5, driftY: -22, duration: 3.0, delay: 0.2 },
];

// 24 delicate micro-ticks around calibration circle (r=106, centered at 120,120)
const MICRO_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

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
 * TAHDEEB Barber & Craft — Haute Horlogerie / Savile Row Bespoke Intro Reveal (~3.15s)
 *
 * Layer 1: Atmospheric vitrine stage (#060504, overhead spotlight, snip-synced core aura,
 *          4 safe-area architectural corner L-brackets, horological precision calibration ring,
 *          15 organic gold dust motes, subtle vignette + film grain).
 * Layer 2: Sculpted brushed-gold steel shears: ±14° open trace (0–700ms), weighted mechanical
 *          snip ±14° → ∓2° → 0° (880–1400ms), 4-point pivot star glint + 45° liquid-light sheen.
 * Layer 3: Editorial typography: center-outward masked TAHDEEB + liquid-gold sheen (1150–2120ms),
 *          vertical unmasked تَهْذِيب (1380–1880ms), engraved diamond divider + subtitle.
 * Layer 4: Zero-void overlapping curtain reveal + sub-pixel inner-<svg> header dock (2250–3150ms)
 *          with 2-rAF WebKit/Chromium live-mark handoff (zero blink, zero Y-offset snap).
 */
export const CinematicLogoIntro: React.FC<CinematicLogoIntroProps> = ({
  onComplete,
  onRevealStart,
  onMarkReveal,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const flyingMarkRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const handoffStartedRef = useRef(false);
  const phase4StartedRef = useRef(false);
  const mountTimeRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : Date.now()
  );
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  const onMarkRevealRef = useRef(onMarkReveal);
  onCompleteRef.current = onComplete;
  onRevealStartRef.current = onRevealStart;
  onMarkRevealRef.current = onMarkReveal;

  const [isReduced] = useState<boolean>(() => prefersReducedMotion());
  const [exitingStage, setExitingStage] = useState(false);
  const [flightActive, setFlightActive] = useState(false);
  const [fastLock, setFastLock] = useState(false);
  const [flight, setFlight] = useState<FlightDelta>({ dx: 0, dy: 0, scale: 1 });
  const [backdropFading, setBackdropFading] = useState(false);

  const cleanupHandles = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    rafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
    rafsRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    cleanupHandles();
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    document.documentElement.classList.remove('tahdeeb-intro-lock');
    onMarkRevealRef.current?.();
    onCompleteRef.current();
  }, [cleanupHandles]);

  // Two-stage zero-blink handoff: reveal live pure-native header SVG, wait 2 rAFs, unmount overlay
  const beginLandingHandoff = useCallback(() => {
    if (handoffStartedRef.current || completedRef.current) return;
    handoffStartedRef.current = true;
    onMarkRevealRef.current?.();
    const r1 = window.requestAnimationFrame(() => {
      const r2 = window.requestAnimationFrame(() => {
        finishIntro();
      });
      rafsRef.current.push(r2);
    });
    rafsRef.current.push(r1);
  }, [finishIntro]);

  const startPhase4 = useCallback(
    (early = false) => {
      if (phase4StartedRef.current || completedRef.current) return;
      phase4StartedRef.current = true;

      if (early) {
        setFastLock(true);
      }

      // t0 + 0ms: Typography dissolves upward, calibration rings & corner brackets expand, motes fade
      setExitingStage(true);

      // t0 + 40ms: Measure exact inner <svg> rects on next rAF for sub-pixel X/Y alignment
      scheduleTimer(() => {
        const raf = window.requestAnimationFrame(() => {
          const targetSvg = document.querySelector(
            '[data-intro-logo-target="true"] svg'
          ) as Element | null;
          const targetContainer = document.querySelector(
            '[data-intro-logo-target="true"]'
          ) as HTMLElement | null;
          const targetEl = targetSvg || targetContainer;
          const sourceSvg = flyingMarkRef.current?.querySelector('svg') as Element | null;
          const sourceEl = sourceSvg || flyingMarkRef.current;

          if (targetEl && sourceEl) {
            const targetRect = targetEl.getBoundingClientRect();
            const sourceRect = sourceEl.getBoundingClientRect();
            if (targetRect.width > 0 && sourceRect.width > 0) {
              const sourceCenterX = sourceRect.left + sourceRect.width / 2;
              const sourceCenterY = sourceRect.top + sourceRect.height / 2;
              const targetCenterX = targetRect.left + targetRect.width / 2;
              const targetCenterY = targetRect.top + targetRect.height / 2;
              setFlight({
                dx: targetCenterX - sourceCenterX,
                dy: targetCenterY - sourceCenterY,
                scale: targetRect.width / sourceRect.width,
              });
            }
          }
          setFlightActive(true);
        });
        rafsRef.current.push(raf);
      }, 40);

      // t0 + 60ms: IMMEDIATELY overlap obsidian curtain dissolve + <main> scale(1.03) -> 1 settle
      scheduleTimer(() => {
        setBackdropFading(true);
        onRevealStartRef.current?.();
      }, 60);

      // Generous fallback after 760ms flight tail so final deceleration is never snapped early
      scheduleTimer(beginLandingHandoff, 920);
    },
    [beginLandingHandoff, scheduleTimer]
  );

  useLayoutEffect(() => {
    document.documentElement.classList.add('tahdeeb-intro-lock');
    return () => {
      document.documentElement.classList.remove('tahdeeb-intro-lock');
    };
  }, []);

  // Non-passive touchmove guard to block background scroll bleed on iOS Safari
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
      // Reduced motion: clean 300ms static opacity fade -> 2-rAF live logo reveal
      scheduleTimer(beginLandingHandoff, 310);
      return cleanupHandles;
    }

    // Hard 5000ms safety net so the splash can never stick
    scheduleTimer(finishIntro, 5000);

    // Automatic Layer 4 curtain reveal & header dock at 2250ms
    scheduleTimer(() => {
      startPhase4(false);
    }, 2250);

    return cleanupHandles;
  }, [beginLandingHandoff, cleanupHandles, finishIntro, isReduced, scheduleTimer, startPhase4]);

  const handleEarlyTap = () => {
    if (isReduced || phase4StartedRef.current) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - mountTimeRef.current >= 650) {
      startPhase4(true);
    }
  };

  if (isReduced) {
    return (
      <motion.div
        ref={rootRef}
        className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#060504] select-none"
        role="presentation"
        aria-label="TAHDEEB Barber & Craft intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        onAnimationComplete={beginLandingHandoff}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(212, 175, 114, 0.14) 0%, rgba(200, 162, 102, 0.04) 48%, transparent 78%)',
          }}
        />
        <div aria-hidden="true" className="tahdeeb-intro-grain absolute inset-0" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-[138px] w-[120px] items-center justify-center sm:h-[161px] sm:w-[140px]">
            <TahdeebShearsSVG mode="static" className="block h-full w-full" />
          </div>
          <p
            dir="ltr"
            className="font-tahdeeb-serif mt-5 text-[26px] font-semibold tracking-[0.24em] text-[#E6CFA0] sm:text-[34px]"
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
      {/* LAYER 1: Atmospheric Vitrine Stage (#060504) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#060504]"
        initial={{ opacity: 1 }}
        animate={{ opacity: backdropFading ? 0 : 1 }}
        transition={{ duration: 0.62, ease: LUXURY_EASE }}
      >
        {/* Overhead Volumetric Boutique Spotlight */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(212, 175, 114, 0.14) 0%, rgba(200, 162, 102, 0.04) 48%, transparent 78%)',
          }}
        />

        {/* Warm Core Aura behind the Scissors (pulses in sync with ~1120ms snip) */}
        <motion.div
          className="absolute inset-0"
          style={{
            transformOrigin: '50% 44%',
            background:
              'radial-gradient(circle 220px at 50% 44%, rgba(218, 182, 120, 0.22) 0%, rgba(200, 162, 102, 0.06) 44%, transparent 74%)',
          }}
          initial={{ opacity: 0.55, scale: 0.92 }}
          animate={{ opacity: [0.55, 0.85, 1.18, 0.82], scale: [0.92, 0.96, 1.12, 1.0] }}
          transition={{ duration: 1.65, times: [0, 0.54, 0.68, 1], ease: LUXURY_EASE }}
        />

        {/* Subtle Radial Edge Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 44%, rgba(3, 2, 1, 0.68) 100%)',
          }}
        />

        {/* Fine Static Film Grain Texture (<= 3% opacity) */}
        <div className="tahdeeb-intro-grain absolute inset-0" />

        {/* Organic Depth-of-Field Gold Dust Motes inside overhead spotlight */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 1 }}
          animate={{ opacity: exitingStage ? 0 : 1 }}
          transition={{ duration: 0.3, ease: LUXURY_EASE }}
        >
          {DUST_MOTES.map((m, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: '#F4DCA6',
                boxShadow: `0 0 ${m.size * 3}px rgba(228, 192, 122, 0.55)`,
              }}
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, m.peakOpacity, m.peakOpacity * 0.65, 0],
                x: [0, m.driftX],
                y: [0, m.driftY],
              }}
              transition={{
                duration: m.duration,
                delay: m.delay,
                times: [0, 0.25, 0.72, 1],
                ease: 'easeInOut',
              }}
            />
          ))}
        </motion.div>

        {/* 4 Architectural Corner L-Brackets (safe-area-inset aware) */}
        <motion.div
          className="absolute"
          style={{
            top: 'calc(env(safe-area-inset-top) + 18px)',
            bottom: 'calc(env(safe-area-inset-bottom) + 18px)',
            left: '18px',
            right: '18px',
            transformOrigin: 'center center',
          }}
          initial={{ opacity: 0, scale: 0.985 }}
          animate={
            exitingStage
              ? { opacity: 0, scale: 1.08 }
              : { opacity: 1, scale: 1 }
          }
          transition={{
            duration: exitingStage ? 0.38 : 0.55,
            ease: LUXURY_EASE,
          }}
        >
          {/* Top-Left Bracket */}
          <span
            className="absolute top-0 left-0 h-[14px] w-[14px]"
            style={{
              borderTop: '1px solid rgba(205, 170, 114, 0.30)',
              borderLeft: '1px solid rgba(205, 170, 114, 0.30)',
            }}
          />
          {/* Top-Right Bracket */}
          <span
            className="absolute top-0 right-0 h-[14px] w-[14px]"
            style={{
              borderTop: '1px solid rgba(205, 170, 114, 0.30)',
              borderRight: '1px solid rgba(205, 170, 114, 0.30)',
            }}
          />
          {/* Bottom-Left Bracket */}
          <span
            className="absolute bottom-0 left-0 h-[14px] w-[14px]"
            style={{
              borderBottom: '1px solid rgba(205, 170, 114, 0.30)',
              borderLeft: '1px solid rgba(205, 170, 114, 0.30)',
            }}
          />
          {/* Bottom-Right Bracket */}
          <span
            className="absolute bottom-0 right-0 h-[14px] w-[14px]"
            style={{
              borderBottom: '1px solid rgba(205, 170, 114, 0.30)',
              borderRight: '1px solid rgba(205, 170, 114, 0.30)',
            }}
          />
        </motion.div>
      </motion.div>

      {/* Centered Composition */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Scissors Stage + Horological Precision Calibration Ring */}
        <div className="relative flex h-[138px] w-[120px] items-center justify-center sm:h-[161px] sm:w-[140px]">
          {/* Horological Precision Calibration Ring (230px mobile / 264px desktop) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 sm:h-[264px] sm:w-[264px]"
            initial={{ scale: 0.94, opacity: 1 }}
            animate={
              exitingStage
                ? { scale: 1.26, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{
              duration: exitingStage ? 0.38 : 0.72,
              ease: LUXURY_EASE,
            }}
          >
            <svg viewBox="0 0 240 240" width="100%" height="100%" fill="none">
              {/* Outer dashed precision ring + 4 cardinal millimeter ticks + 24 micro-ticks (+12°) */}
              <motion.g
                style={{ transformOrigin: '120px 120px' }}
                initial={{ rotate: 0, opacity: 0 }}
                animate={{ rotate: 12, opacity: 1 }}
                transition={{
                  rotate: { duration: 2.2, ease: LUXURY_EASE },
                  opacity: { duration: 0.55, ease: LUXURY_EASE },
                }}
              >
                <motion.circle
                  cx="120"
                  cy="120"
                  r="106"
                  stroke="rgba(205, 170, 114, 0.24)"
                  strokeWidth="0.65"
                  strokeDasharray="2 5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: LUXURY_EASE }}
                />
                {MICRO_TICKS.map((deg) => {
                  const isCardinal = deg % 90 === 0;
                  return (
                    <line
                      key={deg}
                      x1="120"
                      y1={isCardinal ? '6' : '10'}
                      x2="120"
                      y2={isCardinal ? '19' : '14'}
                      stroke={
                        isCardinal
                          ? 'rgba(229, 197, 138, 0.48)'
                          : 'rgba(205, 170, 114, 0.22)'
                      }
                      strokeWidth={isCardinal ? '0.9' : '0.55'}
                      transform={`rotate(${deg} 120 120)`}
                    />
                  );
                })}
              </motion.g>

              {/* Inner hairline arc ring (-10° counter-rotation) */}
              <motion.g
                style={{ transformOrigin: '120px 120px' }}
                initial={{ rotate: 0 }}
                animate={{ rotate: -10 }}
                transition={{ duration: 2.2, ease: LUXURY_EASE }}
              >
                <motion.circle
                  cx="120"
                  cy="120"
                  r="88"
                  stroke="rgba(224, 190, 132, 0.36)"
                  strokeWidth="0.85"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.08, ease: LUXURY_EASE }}
                />
              </motion.g>
            </svg>
          </motion.div>

          {/* LAYER 2: Flying Shears Mark (exact inner <svg> matched to live header target) */}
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
                ? { duration: 0.76, ease: LUXURY_EASE }
                : { duration: 0 }
            }
            onAnimationComplete={() => {
              if (flightActive) {
                beginLandingHandoff();
              }
            }}
            className="relative z-10 flex h-full w-full items-center justify-center"
          >
            <TahdeebShearsSVG mode="intro" fastLock={fastLock} className="block h-full w-full" />
          </motion.div>
        </div>

        {/* LAYER 3: Editorial Luxury Typography & Engraved Diamond Divider */}
        <motion.div
          initial={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          animate={
            exitingStage
              ? { opacity: 0, y: -10, filter: 'blur(5px)' }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="mt-8 flex flex-col items-center text-center"
        >
          {/* TAHDEEB: Individual center-outward baseline-masked letters + liquid-gold sheen overlay */}
          <div className="relative py-1">
            <motion.p
              dir="ltr"
              className="font-tahdeeb-serif flex items-center justify-center text-[26px] font-semibold text-[#E6CFA0] sm:text-[34px]"
              initial={{ letterSpacing: '0.38em' }}
              animate={{ letterSpacing: '0.24em' }}
              transition={{ duration: 0.6, delay: 1.15, ease: LUXURY_EASE }}
              style={{ paddingInlineStart: '0.24em' }}
            >
              {WORDMARK_LETTERS.map((ch, i) => {
                const dist = Math.abs(i - WORDMARK_CENTER);
                return (
                  <span key={`${ch}-${i}`} className="inline-block overflow-hidden align-top">
                    <motion.span
                      className="inline-block"
                      initial={{ y: '105%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.46,
                        delay: 1.15 + dist * 0.035,
                        ease: LUXURY_EASE,
                      }}
                    >
                      {ch}
                    </motion.span>
                  </span>
                );
              })}
            </motion.p>

            {/* Clipped bright #FFF8E7 liquid-gold sheen sweep strictly across glyphs */}
            {!exitingStage && (
              <motion.p
                aria-hidden="true"
                dir="ltr"
                className="font-tahdeeb-serif tahdeeb-wordmark-sheen pointer-events-none absolute inset-0 flex items-center justify-center py-1 text-[26px] font-semibold sm:text-[34px]"
                initial={{ letterSpacing: '0.38em', opacity: 0 }}
                animate={{ letterSpacing: '0.24em', opacity: 1 }}
                transition={{
                  letterSpacing: { duration: 0.6, delay: 1.15, ease: LUXURY_EASE },
                  opacity: { duration: 0.12, delay: 1.38 },
                }}
                style={{ paddingInlineStart: '0.24em' }}
              >
                {WORDMARK_LETTERS.map((ch, i) => (
                  <span key={`sh-${ch}-${i}`} className="inline-block">
                    {ch}
                  </span>
                ))}
              </motion.p>
            )}
          </div>

          {/* تَهْذِيب: Vertical unmask with generous diacritic-safe padding */}
          <motion.p
            dir="rtl"
            className="font-tahdeeb-arabic py-2 text-[32px] font-bold leading-[1.65] text-[#E6CFA0] sm:text-[40px]"
            initial={{ clipPath: 'inset(0 0 100% 0)', y: 10, opacity: 0 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.38, ease: LUXURY_EASE }}
          >
            تَهْذِيب
          </motion.p>

          {/* Engraved Ornamental Diamond Divider (symmetrical 64px wings + glowing ◆) */}
          <div aria-hidden="true" className="mt-1.5 flex items-center justify-center gap-2.5">
            <motion.span
              className="h-px w-[64px]"
              style={{
                transformOrigin: 'right center',
                background: 'linear-gradient(270deg, #E8C688 0%, rgba(232, 198, 136, 0.25) 60%, transparent 100%)',
              }}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 1.56, ease: LUXURY_EASE }}
            />
            <motion.span
              className="h-[5px] w-[5px] rotate-45 bg-[#E5C58A]"
              style={{ boxShadow: '0 0 10px rgba(229, 197, 138, 0.65)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.25, 1], opacity: 1 }}
              transition={{ duration: 0.36, delay: 1.52, ease: LUXURY_EASE }}
            />
            <motion.span
              className="h-px w-[64px]"
              style={{
                transformOrigin: 'left center',
                background: 'linear-gradient(90deg, #E8C688 0%, rgba(232, 198, 136, 0.25) 60%, transparent 100%)',
              }}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 1.56, ease: LUXURY_EASE }}
            />
          </div>

          {/* Micro-subtitle • BARBER & CRAFT • */}
          <motion.div
            dir="ltr"
            className="mt-3 flex items-center gap-2.5 text-[10px] font-medium text-[#D6B97E] sm:text-[11px]"
            style={{ paddingInlineStart: '0.22em' }}
            initial={{ opacity: 0, y: 5, letterSpacing: '0.30em' }}
            animate={{ opacity: 0.92, y: 0, letterSpacing: '0.22em' }}
            transition={{ duration: 0.38, delay: 1.68, ease: LUXURY_EASE }}
          >
            <span className="h-[3px] w-[3px] rounded-full bg-[#E5C58A]" />
            <span>BARBER &amp; CRAFT</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#E5C58A]" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
