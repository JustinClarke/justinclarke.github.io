/**
 * scroll.ts smooth-scroll helpers that animate the page to a target.
 *
 * Fits in: called by nav links / "scroll to section" buttons.
 * Note:    both respect reduced-motion: when the visitor prefers less
 *          motion they jump instantly instead of animating.
 */
const expoInOut = (t: number): number => {
  if (t === 0 || t === 1) return t;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
};

// The one rAF tween both helpers share: expo-in-out from the current scrollY
// to `targetY` over `duration` seconds (or an instant jump for reduced motion).
const animateScrollTo = (targetY: number, duration: number) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, targetY);
    return;
  }
  const startY = window.scrollY;
  const startTime = performance.now();
  const durationMs = duration * 1000;
  const tick = (now: number) => {
    const t = Math.min((now - startTime) / durationMs, 1);
    window.scrollTo(0, startY + (targetY - startY) * expoInOut(t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

/** Scroll to an absolute Y (number), an element, or an element id ('#' optional).
 *  `offset` leaves room above an element target; it is ignored for a number. */
export const smoothScrollTo = (target: string | Element | number, duration = 1.6, offset = 100) => {
  if (typeof target === 'number') {
    animateScrollTo(target, duration);
    return;
  }
  const element = typeof target === 'string' ? document.getElementById(target.replace(/^#/, '')) : target;
  if (!element) return;
  animateScrollTo(element.getBoundingClientRect().top + window.scrollY - offset, duration);
};

/** Terminal-command alias: scroll to the section with this id. */
export const elevatorScroll = (targetId: string, duration = 1.6, offset = 100) =>
  smoothScrollTo(targetId, duration, offset);
