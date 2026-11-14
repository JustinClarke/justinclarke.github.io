/**
 * config/animations.ts the shared Framer Motion presets for the whole site.
 *
 * Fits in: components import these instead of hand-writing animation numbers,
 *          so motion feels consistent everywhere and is tunable in one place.
 * Note:    keep new motion presets HERE rather than inline at the call site.
 */
export const EASING = {
  quintic: [0.16, 1, 0.3, 1], // smooth decel
  circOut: [0, 0.55, 0.45, 1],
  smooth: [0.22, 1, 0.36, 1],
  softQuartic: [0.25, 1, 0.4, 1],
} as const;

export const PRELOADER_EXIT = {
  initial: { opacity: 1 },
  exit: { 
    opacity: 0,
    scale: 1.05,
    filter: 'blur(20px)',
    transition: { 
      duration: 1.8, 
      ease: EASING.quintic
    }
  }
};

/**
 * Global hover interactions
 */
export const HOVER = {
  scale_micro: { scale: 1.02, transition: { duration: 0.2, ease: EASING.smooth } },
  scale_standard: { scale: 1.05, transition: { duration: 0.3, ease: EASING.smooth } },
  tap: { scale: 0.98 },
} as const;
