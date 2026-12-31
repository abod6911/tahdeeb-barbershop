import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useBooking } from '../context/BookingContext';

type SwipeEdge = 'left' | 'right' | null;

const EDGE_ZONE_PX = 34;
const LOCK_DISTANCE_PX = 12;
const COMMIT_DISTANCE_PX = 76;
const COMMIT_VELOCITY = 0.55; // px/ms
const MAX_SHIFT_PX = 28;

function isInsideInteractiveOrHorizontalScroll(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [data-swipe-ignore="true"]')) {
    return true;
  }
  let el: HTMLElement | null = target as HTMLElement;
  while (el && el !== document.body) {
    if (el.scrollWidth > el.clientWidth + 8) {
      const style = window.getComputedStyle(el);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Native iOS-style edge swipe-to-go-back gesture handler.
 * Supports both right-edge swipe-left (natural in Arabic RTL) and left-edge swipe-right.
 * Never intercepts vertical scrolling or horizontal carousels/date strips.
 */
export const SwipeBackHandler: React.FC = () => {
  const { activeTab, canGoBack, goBack } = useBooking();
  const prefersReduced = useReducedMotion();

  const [uiState, setUiState] = useState<{
    edge: SwipeEdge;
    progress: number;
    ready: boolean;
  }>({ edge: null, progress: 0, ready: false });

  const gestureRef = useRef<{
    active: boolean;
    locked: boolean;
    edge: SwipeEdge;
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    lastTime: number;
    pointerId: number | null;
  }>({
    active: false,
    locked: false,
    edge: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    lastX: 0,
    lastTime: 0,
    pointerId: null,
  });

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const canGoBackRef = useRef(canGoBack);
  canGoBackRef.current = canGoBack;
  const goBackRef = useRef(goBack);
  goBackRef.current = goBack;

  // Always cancel any active swipe state when returning to Home
  useEffect(() => {
    if (activeTab === 'home') {
      gestureRef.current.active = false;
      gestureRef.current.locked = false;
      gestureRef.current.edge = null;
      gestureRef.current.pointerId = null;
      const surface = document.querySelector<HTMLElement>('[data-swipe-back-surface="true"]');
      if (surface) {
        surface.style.transition = '';
        surface.style.transform = '';
      }
      setUiState({ edge: null, progress: 0, ready: false });
    }
  }, [activeTab]);

  useEffect(() => {
    const applySurfaceShift = (px: number, animate: boolean) => {
      if (prefersReduced) return;
      const surface = document.querySelector<HTMLElement>('[data-swipe-back-surface="true"]');
      if (!surface) return;
      surface.style.transition = animate
        ? 'transform 280ms cubic-bezier(0.32, 0.72, 0, 1)'
        : 'none';
      surface.style.transform = px === 0 ? '' : `translate3d(${px.toFixed(1)}px, 0, 0)`;
    };

    const resetGesture = (animateSurface = true) => {
      gestureRef.current.active = false;
      gestureRef.current.locked = false;
      gestureRef.current.edge = null;
      gestureRef.current.pointerId = null;
      applySurfaceShift(0, animateSurface);
      setUiState({ edge: null, progress: 0, ready: false });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (activeTabRef.current === 'home' || !canGoBackRef.current) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // Disable on wide desktop mice unless user is using touch/pen
      if (e.pointerType === 'mouse' && window.innerWidth >= 1024) return;
      if (isInsideInteractiveOrHorizontalScroll(e.target)) return;

      const w = window.innerWidth;
      let edge: SwipeEdge = null;
      if (e.clientX <= EDGE_ZONE_PX) {
        edge = 'left';
      } else if (e.clientX >= w - EDGE_ZONE_PX) {
        edge = 'right';
      }
      if (!edge) return;

      const now = performance.now();
      gestureRef.current = {
        active: true,
        locked: false,
        edge,
        startX: e.clientX,
        startY: e.clientY,
        startTime: now,
        lastX: e.clientX,
        lastTime: now,
        pointerId: e.pointerId,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeTabRef.current === 'home') {
        resetGesture(false);
        return;
      }
      const g = gestureRef.current;
      if (!g.active || !g.edge || (g.pointerId !== null && e.pointerId !== g.pointerId)) return;

      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const inward = g.edge === 'left' ? dx : -dx;

      if (!g.locked) {
        const dist = Math.hypot(dx, dy);
        if (dist < LOCK_DISTANCE_PX) return;
        // Require clearly horizontal inward movement so vertical scroll stays 100% native
        if (inward > 0 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          g.locked = true;
        } else {
          resetGesture(false);
          return;
        }
      }

      const clampedInward = Math.max(0, inward);
      const progress = Math.min(1, clampedInward / COMMIT_DISTANCE_PX);
      const damped = Math.min(MAX_SHIFT_PX, Math.pow(clampedInward, 0.72));
      const shiftPx = g.edge === 'left' ? damped : -damped;

      g.lastX = e.clientX;
      g.lastTime = performance.now();

      applySurfaceShift(shiftPx, false);
      setUiState({
        edge: g.edge,
        progress,
        ready: clampedInward >= COMMIT_DISTANCE_PX,
      });
    };

    const onPointerUp = (e: PointerEvent) => {
      const g = gestureRef.current;
      if (!g.active || (g.pointerId !== null && e.pointerId !== g.pointerId)) return;

      if (g.locked && g.edge) {
        const dx = e.clientX - g.startX;
        const inward = g.edge === 'left' ? dx : -dx;
        const elapsed = Math.max(16, performance.now() - g.startTime);
        const velocity = inward / elapsed;

        const shouldCommit = inward >= COMMIT_DISTANCE_PX || (inward > 32 && velocity >= COMMIT_VELOCITY);
        if (shouldCommit) {
          try {
            navigator.vibrate?.(8);
          } catch {
            // Best-effort haptics
          }
          resetGesture(true);
          goBackRef.current();
          return;
        }
      }
      resetGesture(true);
    };

    const onPointerCancel = () => {
      if (gestureRef.current.active) resetGesture(true);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      applySurfaceShift(0, false);
    };
  }, [prefersReduced]);

  if (activeTab === 'home' || !uiState.edge) return null;

  const isLeft = uiState.edge === 'left';
  const offset = 10 + uiState.progress * 30;
  const scale = 0.78 + uiState.progress * 0.28;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 z-[110] flex items-center"
      style={isLeft ? { left: 0 } : { right: 0 }}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full bg-[#16161B]/92 shadow-[0_14px_38px_rgba(0,0,0,0.6)] backdrop-blur-xl ring-1 transition-colors duration-150 ${
          uiState.ready
            ? 'text-[#E5C98B] ring-[#C5A059]/65'
            : 'text-white/85 ring-white/15'
        }`}
        style={{
          transform: `translate3d(${isLeft ? offset : -offset}px, 0, 0) scale(${scale})`,
          opacity: Math.min(1, 0.25 + uiState.progress * 0.85),
        }}
      >
        {isLeft ? (
          <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
        ) : (
          <ChevronRight className="h-5 w-5" strokeWidth={2.2} />
        )}
      </div>
    </div>
  );
};
