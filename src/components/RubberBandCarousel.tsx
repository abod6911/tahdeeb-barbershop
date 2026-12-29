import React, { useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';

interface RubberBandCarouselProps {
  children: React.ReactNode;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

/**
 * Horizontal carousel with progressive damped rubber-band resistance
 * past start/end bounds, plus axis-locking so vertical mobile scrolling stays native.
 */
export const RubberBandCarousel: React.FC<RubberBandCarouselProps> = ({
  children,
  scrollRef,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const pullX = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef(0);
  const startScrollRef = useRef(0);
  const movedRef = useRef(false);

  // Touch axis locking
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchAxisRef = useRef<'x' | 'y' | null>(null);

  const rubberBand = (overscroll: number, maxPull = 80, damping = 120): number => {
    if (overscroll === 0) return 0;
    const sign = overscroll < 0 ? -1 : 1;
    return sign * maxPull * (1 - Math.exp(-Math.abs(overscroll) / damping));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrollRef.current || e.pointerType === 'touch') return;
    setIsDragging(true);
    movedRef.current = false;
    startXRef.current = e.clientX;
    startScrollRef.current = scrollRef.current.scrollLeft;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !scrollRef.current) return;
    const el = scrollRef.current;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 5) movedRef.current = true;

    const targetScroll = startScrollRef.current - dx;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const isRtl = getComputedStyle(el).direction === 'rtl';

    if (isRtl && el.scrollLeft <= 0 && targetScroll <= 0) {
      el.scrollLeft = targetScroll;
      if (targetScroll < -maxScroll && !prefersReduced) {
        pullX.set(rubberBand(-(targetScroll + maxScroll)));
      } else {
        pullX.set(0);
      }
      return;
    }

    if (targetScroll < 0) {
      el.scrollLeft = 0;
      if (!prefersReduced) pullX.set(rubberBand(-targetScroll));
    } else if (targetScroll > maxScroll) {
      el.scrollLeft = maxScroll;
      if (!prefersReduced) pullX.set(rubberBand(maxScroll - targetScroll));
    } else {
      el.scrollLeft = targetScroll;
      pullX.set(0);
    }
  };

  const endDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (pullX.get() !== 0) {
      animate(pullX, 0, {
        type: 'spring',
        duration: 0.5,
        bounce: 0,
        velocity: prefersReduced ? 0 : pullX.getVelocity(),
      });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchAxisRef.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!scrollRef.current || prefersReduced) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;

    if (!touchAxisRef.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      touchAxisRef.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    // Never hijack vertical page scroll
    if (touchAxisRef.current !== 'x') return;

    const el = scrollRef.current;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const absScroll = Math.abs(el.scrollLeft);

    if (absScroll <= 1 && dx > 0) {
      pullX.set(rubberBand(dx * 0.4, 52, 95));
    } else if (absScroll >= maxScroll - 1 && dx < 0) {
      pullX.set(rubberBand(dx * 0.4, 52, 95));
    }
  };

  const handleTouchEnd = () => {
    touchAxisRef.current = null;
    if (pullX.get() !== 0) {
      animate(pullX, 0, {
        type: 'spring',
        duration: 0.5,
        bounce: 0,
        velocity: pullX.getVelocity(),
      });
    }
  };

  return (
    <div className="overflow-x-clip">
      <motion.div
        ref={scrollRef}
        style={{ x: pullX }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClickCapture={(e) => {
          if (movedRef.current) {
            e.stopPropagation();
            e.preventDefault();
            movedRef.current = false;
          }
        }}
        className={`no-scrollbar flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        } ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
};
