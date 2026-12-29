import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface TooltipContextValue {
  shouldSkipDelay: () => boolean;
  markClosed: () => void;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

const INITIAL_DELAY_MS = 600;
const SKIP_WINDOW_MS = 300;

const canHover = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
};

/**
 * Desktop-only tooltip with skip delay:
 * Never triggers or gets stuck on touch/mobile taps.
 */
export const TooltipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lastClosedAtRef = useRef<number>(0);

  const shouldSkipDelay = useCallback(() => {
    return Date.now() - lastClosedAtRef.current < SKIP_WINDOW_MS;
  }, []);

  const markClosed = useCallback(() => {
    lastClosedAtRef.current = Date.now();
  }, []);

  return (
    <TooltipContext.Provider value={{ shouldSkipDelay, markClosed }}>
      {children}
    </TooltipContext.Provider>
  );
};

interface TooltipProps {
  label: string;
  children: React.ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  label,
  children,
  side = 'bottom',
  className = '',
}) => {
  const ctx = useContext(TooltipContext);
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleOpen = () => {
    if (!canHover()) return;
    clearTimer();
    if (ctx?.shouldSkipDelay()) {
      setOpen(true);
    } else {
      timerRef.current = window.setTimeout(() => {
        setOpen(true);
      }, INITIAL_DELAY_MS);
    }
  };

  const handleClose = () => {
    clearTimer();
    if (open) {
      ctx?.markClosed();
    }
    setOpen(false);
  };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onPointerDown={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, scale: 0.97, y: side === 'bottom' ? -4 : 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: side === 'bottom' ? -3 : 3 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className={`pointer-events-none absolute left-1/2 z-[80] -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] shadow-lg ${
              side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
            }`}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};
