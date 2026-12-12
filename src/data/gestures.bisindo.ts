import type { GestureChallenge } from './gestures';

/**
 * Daftar tantangan Praktik AI khusus BISINDO beserta target posisi tiap jari
 * (straight = lurus, curved = melengkung, bent = tertekuk).
 */
export const BISINDO_AI_CHALLENGES: GestureChallenge[] = [
  {
    id: 'huruf-c',
    title: 'Tiru Huruf C',
    label: 'Huruf C',
    shortHint: 'Lengkungkan jari & jempol membentuk huruf C',
    fallbackGuide:
      'Lengkungkan keempat jari bersamaan dan posisikan jempol di bawah hingga membentuk kurva huruf C.',
    xpReward: 25,
    holdDurationMs: 1000,
    fingerTargets: {
      thumb: 'curved',
      index: 'curved',
      middle: 'curved',
      ring: 'curved',
      pinky: 'curved',
    },
  },
  {
    id: 'halo',
    title: 'Tiru Isyarat Halo',
    label: 'Halo',
    shortHint: 'Buka 5 jari lalu lambaikan kiri-kanan',
    fallbackGuide:
      'Buka kelima jari tangan menghadap depan, lalu lambaikan pergelangan ke kiri dan kanan 2 kali.',
    xpReward: 25,
    holdDurationMs: 900,
    fingerTargets: {
      thumb: 'straight',
      index: 'straight',
      middle: 'straight',
      ring: 'straight',
      pinky: 'straight',
    },
  },
  {
    id: 'angka-1',
    title: 'Tiru Angka 1',
    label: 'Angka 1',
    shortHint: 'Tegakkan jari telunjuk saja ke atas',
    fallbackGuide:
      'Angkat hanya jari telunjuk lurus ke atas, sementara jari tengah, manis, dan kelingking ditekuk.',
    xpReward: 25,
    holdDurationMs: 1000,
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
    title: 'Tiru Angka 2',
    label: 'Angka 2',
    shortHint: 'Tegakkan telunjuk & jari tengah',
    fallbackGuide:
      'Angkat jari telunjuk dan jari tengah lurus ke atas membentuk huruf V, tekuk jari manis & kelingking.',
    xpReward: 25,
    holdDurationMs: 1000,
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
    title: 'Tiru Angka 5',
    label: 'Angka 5',
    shortHint: 'Buka kelima jari lebar-lebar',
    fallbackGuide:
      'Rentangkan kelima jari tangan lurus dan terbuka penuh menghadap kamera.',
    xpReward: 25,
    holdDurationMs: 1000,
    fingerTargets: {
      thumb: 'straight',
      index: 'straight',
      middle: 'straight',
      ring: 'straight',
      pinky: 'straight',
    },
  },
];
