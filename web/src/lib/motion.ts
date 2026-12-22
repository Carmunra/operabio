import type { Transition, Variants } from 'framer-motion';

/**
 * Brand Motion Identity for OPERABIO
 * Synthesized from:
 * - .agents/skills/motion-design/SKILL.md (Premium archetype: 350-600ms, 0% overshoot, 3 motion layers)
 * - .agents/skills/motionmaxxing/SKILL.md (Land decelerates with long tail; leave accelerates; unmask > fade)
 */
export const SURGICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EXIT_EASE: [number, number, number, number] = [0.4, 0, 1, 1];
export const AMBIENT_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const DURATION = {
  micro: 0.14,
  quick: 0.26,
  standard: 0.52,
  dramatic: 0.82,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
} as const;

export const surgicalTransition: Transition = {
  duration: DURATION.standard,
  ease: SURGICAL_EASE,
};

/** Unmask reveal for editorial typography — rises out of an overflow-hidden mask */
export const maskReveal: Variants = {
  hidden: { y: '108%', opacity: 0.001 },
  visible: {
    y: '0%',
    opacity: 1,
    transition: { duration: DURATION.dramatic, ease: SURGICAL_EASE },
  },
};

/** Spatial upward entrance for cards & clinical panels */
export const revealUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.standard, ease: SURGICAL_EASE },
  },
};

/** Coordinated stagger keeping total cascade < 400ms (motion-design stagger budget) */
export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.04,
    },
  },
};

/** Subtle horizontal hairline draw */
export const hairlineDraw: Variants = {
  hidden: { scaleX: 0, originX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 0.72, ease: SURGICAL_EASE },
  },
};
