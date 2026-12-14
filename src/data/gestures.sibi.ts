import type { GestureChallenge } from './gestures';

/**
 * Daftar tantangan Praktik AI khusus SIBI beserta target posisi tiap jari
 * (straight = lurus, curved = melengkung, bent = tertekuk).
 */
export const SIBI_AI_CHALLENGES: GestureChallenge[] = [
  {
    id: 'huruf-c',
    title: 'Tiru Huruf C (SIBI)',
    label: 'Huruf C',
    shortHint: 'Lengkungkan satu tangan rapat membentuk C',
    fallbackGuide:
      'Rapatkan keempat jari lalu lengkungkan bersama jempol satu tangan membentuk huruf C SIBI.',
    xpReward: 25,
    holdDurationMs: 1000,
    mode: 'static',
    fingerTargets: {
      thumb: 'curved',
      index: 'curved',
      middle: 'curved',
      ring: 'curved',
      pinky: 'curved',
    },
  },
  {
    id: 'angka-1',
    title: 'Tiru Angka 1 (SIBI)',
    label: 'Angka 1',
    shortHint: 'Tegakkan telunjuk, kepal jari lainnya',
    fallbackGuide:
      'Tegakkan jari telunjuk satu tangan ke atas dengan telapak menghadap depan.',
    xpReward: 25,
    holdDurationMs: 1000,
    mode: 'static',
    fingerTargets: {
      thumb: 'bent',
      index: 'straight',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent',
    },
  },
  {
    id: 'angka-2',
    title: 'Tiru Angka 2 (SIBI)',
    label: 'Angka 2',
    shortHint: 'Tegakkan telunjuk & jari tengah SIBI',
    fallbackGuide:
      'Tegakkan jari telunjuk dan jari tengah satu tangan, lipat jempol, jari manis, dan kelingking.',
    xpReward: 25,
    holdDurationMs: 1000,
    mode: 'static',
    fingerTargets: {
      thumb: 'bent',
      index: 'straight',
      middle: 'straight',
      ring: 'bent',
      pinky: 'bent',
    },
  },
  {
    id: 'angka-5',
    title: 'Tiru Angka 5 (SIBI)',
    label: 'Angka 5',
    shortHint: 'Buka kelima jari satu tangan penuh',
    fallbackGuide:
      'Rentangkan semua lima jari satu tangan lurus menghadap kamera.',
    xpReward: 25,
    holdDurationMs: 1000,
    mode: 'static',
    fingerTargets: {
      thumb: 'straight',
      index: 'straight',
      middle: 'straight',
      ring: 'straight',
      pinky: 'straight',
    },
  },
  {
    id: 'halo',
    title: 'Tiru Salam Halo (SIBI)',
    label: 'Halo',
    shortHint: 'Buka 5 jari lalu lambaikan rapi',
    fallbackGuide:
      'Buka kelima jari tangan di samping kepala lalu gerakkan melambai ramah ke kiri dan kanan.',
    xpReward: 25,
    holdDurationMs: 900,
    mode: 'dynamic',
    fingerTargets: {
      thumb: 'straight',
      index: 'straight',
      middle: 'straight',
      ring: 'straight',
      pinky: 'straight',
    },
  },
];
