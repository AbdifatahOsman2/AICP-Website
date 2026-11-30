'use client';

import React, { useState, useRef, useCallback } from 'react';
import { motion, Variants, useSpring, useMotionValue } from 'framer-motion';

// ============================================
// Shared Animation Config - Performance Optimized
// All animations kept under 300ms for snappy feel
// ============================================

// Custom easing as tuple type for TypeScript compatibility
const easeOutExpo: [number, number, number, number] = [0.22, 1, 0.36, 1];

const springConfig = {
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

const fastSpring = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 30,
  mass: 0.5,
};

const durations = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.25,
  slow: 0.3,
};

// Animation Variants with proper typing
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.2,
      ease: easeOutExpo
    }
  }
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.15
    }
  }
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 1,
      ease: easeOutExpo
    }
  }
};

// ============================================
// Magnetic Button Component
// Subtle "pull" effect towards cursor for CTAs
// ============================================
interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  radius?: number;
  as?: 'button' | 'div' | 'a';
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  type?: 'button' | 'submit' | 'reset';
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.3,
  radius = 100,
  as = 'button',
  onClick,
  disabled = false,
  ariaLabel,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current || disabled) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2);

    if (distance < radius) {
      const pull = (1 - distance / radius) * strength;
      x.set(distanceX * pull);
      y.set(distanceY * pull);
    }
  }, [disabled, radius, strength, x, y]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  const MotionComponent = motion.div;

  return (
    <MotionComponent
      ref={ref}
      className={className}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      role={as === 'button' ? 'button' : undefined}
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      onClick={!disabled ? onClick : undefined}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {children}
    </MotionComponent>
  );
}

// ============================================
// Success Button Component
// Shows checkmark animation on success
// ============================================
type ButtonState = 'idle' | 'loading' | 'success' | 'error';

interface SuccessButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => Promise<void> | void;
  successDuration?: number;
  disabled?: boolean;
  type?: 'button' | 'submit';
  loadingText?: string;
  successText?: string;
  ariaLabel?: string;
}

export function SuccessButton({
  children,
  className = '',
  onClick,
  successDuration = 2000,
  disabled = false,
  type = 'button',
  loadingText = 'Processing...',
  successText = 'Success!',
  ariaLabel,
}: SuccessButtonProps) {
  const [state, setState] = useState<ButtonState>('idle');

  const handleClick = async () => {
    if (state !== 'idle' || disabled) return;

    setState('loading');

    try {
      await onClick?.();
      setState('success');

      // Announce success to screen readers
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'sr-only';
      announcement.textContent = successText;
      document.body.appendChild(announcement);
      setTimeout(() => announcement.remove(), 1000);

      setTimeout(() => setState('idle'), successDuration);
    } catch {
      setState('error');
      setTimeout(() => setState('idle'), 2000);
    }
  };

  return (
    <motion.button
      type={type}
      className={`success-button ${className} ${state}`}
      onClick={handleClick}
      disabled={disabled || state !== 'idle'}
      aria-label={ariaLabel}
      aria-busy={state === 'loading'}
      animate={{
        backgroundColor: state === 'success' ? '#22c55e' : undefined,
        scale: state === 'success' ? [1, 1.02, 1] : 1,
      }}
      transition={fastSpring}
    >
      <span className="success-button-content" style={{
        opacity: state === 'idle' ? 1 : 0,
        transform: state === 'idle' ? 'translateY(0)' : 'translateY(-10px)',
        transition: `all ${durations.fast}s ease`
      }}>
        {children}
      </span>

      {state === 'loading' && (
        <span className="success-button-loading" aria-hidden="true">
          <span className="success-spinner" />
          {loadingText}
        </span>
      )}

      {state === 'success' && (
        <motion.span
          className="success-button-success"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={fastSpring}
          aria-hidden="true"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <motion.path
              d="M4 10L8 14L16 6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: durations.normal, ease: 'easeOut' }}
            />
          </svg>
          {successText}
        </motion.span>
      )}
    </motion.button>
  );
}
