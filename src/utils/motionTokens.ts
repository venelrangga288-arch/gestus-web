import type { Transition } from 'motion/react';

/**
 * Token gerak konsisten Gestus (poin 3.1 & 7.3):
 * - Spring halaman: stiffness 300, damping 32, mass 0.9
 * - Spring tombol: stiffness 500, damping 28
 * - Spring elastis: stiffness 180, damping 12
 * - Stagger: 60 ms
 * - Durasi keluar = 0.8x durasi masuk
 */
export const PAGE_SPRING: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 32,
  mass: 0.9,
};

export const PAGE_EXIT_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 375,
  damping: 34,
  mass: 0.72,
};

export const BUTTON_SPRING: Transition = {
  type: 'spring',
  stiffness: 500,
  damping: 28,
};

export const ELASTIC_SPRING: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 12,
};

export const TOAST_ENTER_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
};

export const TOAST_EXIT_TRANSITION: Transition = {
  duration: 0.18,
  ease: [0.4, 0, 1, 1],
};

export const REDUCED_CROSSFADE: Transition = {
  duration: 0.18,
  ease: 'easeOut',
};

export const STAGGER_MS = 60;
export const STAGGER_S = 0.06;
export const EXIT_DURATION_MULTIPLIER = 0.8;

export type HapticKind = 'tap' | 'correct' | 'wrong' | 'streak';

const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 10,
  correct: [16, 40, 26],
  wrong: [48, 32, 48],
  streak: [14, 28, 14, 28, 42],
};

import { playSfx } from './soundEffects';

/**
 * Getar lembut opsional (ramah Tuli & tactile press) + SFX UI.
 * Dibungkus try/catch agar aman di iOS Safari atau browser yang memblokir vibrate.
 */
export function triggerHaptic(kind: HapticKind = 'tap'): void {
  playSfx(kind);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(HAPTIC_PATTERNS[kind]);
    }
  } catch {
    // Abaikan jika browser tidak mendukung getar
  }
}

/** Cek apakah prefers-reduced-motion atau sakelar "Kurangi gerakan" aktif */
export function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (document.body.classList.contains('reduced-motion')) return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
