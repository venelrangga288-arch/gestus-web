/**
 * Definisi tantangan Praktik AI & mesin evaluasi 21 landmark MediaPipe HandLandmarker
 * dengan umpan balik per jari (poin 4.7 & 7.2).
 */

import type { SignSystem } from './copy';
import { BISINDO_AI_CHALLENGES } from './gestures.bisindo';
import { SIBI_AI_CHALLENGES } from './gestures.sibi';

export interface HandLandmark {
  x: number;
  y: number;
  z?: number;
}

export interface WristSample {
  x: number;
  y?: number;
  t: number;
}

export type GestureId =
  | 'huruf-c'
  | 'halo'
  | 'angka-1'
  | 'angka-2'
  | 'angka-5'
  | 'tidak'
  | 'terima-kasih'
  | 'maaf'
  | 'minum';
export type FingerName = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';
export type FingerTargetState = 'straight' | 'curved' | 'bent';
export type GestureTrackingMode = 'static' | 'dynamic';

export const FINGER_ORDER: FingerName[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];

export interface GestureChallenge {
  id: GestureId;
  title: string;
  label: string;
  shortHint: string;
  fallbackGuide: string;
  xpReward: number;
  holdDurationMs: number;
  mode?: GestureTrackingMode;
  fingerTargets: Record<FingerName, FingerTargetState>;
}

export interface GestureEvaluation {
  matched: boolean;
  feedback: string;
  fingerMatch: Record<FingerName, boolean>;
}

export const AI_CHALLENGES: GestureChallenge[] = BISINDO_AI_CHALLENGES;

export function getAIChallenges(system: SignSystem): GestureChallenge[] {
  return system === 'sibi' ? SIBI_AI_CHALLENGES : BISINDO_AI_CHALLENGES;
}

// Indeks landmark standar MediaPipe (21 titik)
export const LM = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

export const HAND_CONNECTIONS: ReadonlyArray<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export function distance2D(a: HandLandmark, b: HandLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Mengukur besar telapak tangan (pergelangan -> pangkal jari tengah) sebagai skala normalisasi */
export function getPalmScale(landmarks: HandLandmark[]): number {
  const scale = distance2D(landmarks[LM.WRIST], landmarks[LM.MIDDLE_MCP]);
  return Math.max(scale, 0.04);
}

/** Cek apakah jari (selain ibu jari) lurus terbuka */
export function isFingerExtended(
  landmarks: HandLandmark[],
  mcpIdx: number,
  pipIdx: number,
  tipIdx: number
): boolean {
  const wrist = landmarks[LM.WRIST];
  const dTip = distance2D(wrist, landmarks[tipIdx]);
  const dPip = distance2D(wrist, landmarks[pipIdx]);
  const dMcp = distance2D(wrist, landmarks[mcpIdx]);
  return dTip > dPip * 1.12 && dTip > dMcp * 1.35;
}

/** Cek apakah jari (selain ibu jari) tertekuk/menggenggam */
export function isFingerCurled(
  landmarks: HandLandmark[],
  mcpIdx: number,
  pipIdx: number,
  tipIdx: number
): boolean {
  const wrist = landmarks[LM.WRIST];
  const dTip = distance2D(wrist, landmarks[tipIdx]);
  const dPip = distance2D(wrist, landmarks[pipIdx]);
  const dMcp = distance2D(wrist, landmarks[mcpIdx]);
  return dTip < dPip * 1.06 || dTip < dMcp * 1.18;
}

/** Cek apakah jari berada dalam posisi melengkung (untuk Huruf C) */
export function isFingerCurved(
  landmarks: HandLandmark[],
  mcpIdx: number,
  tipIdx: number
): boolean {
  const palm = getPalmScale(landmarks);
  const tipToMcp = distance2D(landmarks[tipIdx], landmarks[mcpIdx]) / palm;
  return tipToMcp >= 0.45 && tipToMcp <= 1.44;
}

/** Cek apakah ibu jari terbuka keluar dari telapak */
export function isThumbExtended(landmarks: HandLandmark[]): boolean {
  const palm = getPalmScale(landmarks);
  const tipToIndexMcp = distance2D(landmarks[LM.THUMB_TIP], landmarks[LM.INDEX_MCP]);
  const tipToPinkyMcp = distance2D(landmarks[LM.THUMB_TIP], landmarks[LM.PINKY_MCP]);
  const ipToPinkyMcp = distance2D(landmarks[LM.THUMB_IP], landmarks[LM.PINKY_MCP]);
  return tipToIndexMcp > palm * 0.45 && tipToPinkyMcp > ipToPinkyMcp * 1.03;
}

/**
 * Cek gerakan melambai kiri-kanan:
 * minimal 2 kali perubahan arah horizontal dalam rentang 1,5 detik.
 */
export function detectWaveMotion(samples: WristSample[], nowMs: number): boolean {
  const recent = samples.filter((s) => nowMs - s.t <= 1500);
  if (recent.length < 5) return false;

  let reversals = 0;
  let lastDir = 0;
  let anchorX = recent[0].x;
  const minSwing = 0.045;

  for (let i = 1; i < recent.length; i++) {
    const dx = recent[i].x - anchorX;
    if (Math.abs(dx) >= minSwing) {
      const dir = dx > 0 ? 1 : -1;
      if (lastDir !== 0 && dir !== lastDir) {
        reversals += 1;
      }
      lastDir = dir;
      anchorX = recent[i].x;
    }
  }

  return reversals >= 2;
}

/**
 * Cek gerakan melingkar (CIRCLE — sesuai spec Zeropro untuk isyarat MAAF / TOLONG):
 * rentang gerak X dan Y masing-masing >= 0.055 dalam 1,6 detik terakhir.
 */
export function detectCircleMotion(samples: WristSample[], nowMs: number): boolean {
  const recent = samples.filter((s) => nowMs - s.t <= 1600 && typeof s.y === 'number');
  if (recent.length < 6) return false;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let pathLen = 0;

  for (let i = 0; i < recent.length; i++) {
    const sx = recent[i].x;
    const sy = recent[i].y as number;
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
    if (i > 0) {
      pathLen += Math.hypot(sx - recent[i - 1].x, sy - (recent[i - 1].y as number));
    }
  }

  return maxX - minX >= 0.055 && maxY - minY >= 0.055 && pathLen >= 0.18;
}

/**
 * Cek gerakan naik atau turun/maju (ARC / LINEAR — sesuai spec Zeropro untuk MINUM & TERIMA_KASIH).
 */
export function detectVerticalMotion(
  samples: WristSample[],
  nowMs: number,
  direction: 'up' | 'down'
): boolean {
  const recent = samples.filter((s) => nowMs - s.t <= 1400 && typeof s.y === 'number');
  if (recent.length < 4) return false;
  const firstY = recent[0].y as number;
  const lastY = recent[recent.length - 1].y as number;
  const dy = lastY - firstY;
  return direction === 'up' ? dy <= -0.065 : dy >= 0.065;
}

const FINGER_HINT_MAP: Record<FingerName, Record<FingerTargetState, string>> = {
  thumb: {
    straight: 'Buka jempolmu lebih lebar',
    curved: 'Lengkungkan jempol membentuk C',
    bent: 'Tekuk jempolmu ke telapak',
  },
  index: {
    straight: 'Telunjukmu kurang lurus',
    curved: 'Lengkungkan telunjuk membentuk C',
    bent: 'Tekuk telunjukmu',
  },
  middle: {
    straight: 'Jari tengahmu kurang lurus',
    curved: 'Lengkungkan jari tengah bersama telunjuk',
    bent: 'Tekuk jari tengahmu',
  },
  ring: {
    straight: 'Luruskan jari manismu',
    curved: 'Lengkungkan jari manis mengikuti C',
    bent: 'Tekuk jari manismu',
  },
  pinky: {
    straight: 'Luruskan jari kelingkingmu',
    curved: 'Lengkungkan kelingking mengikuti C',
    bent: 'Tekuk jari kelingkingmu',
  },
};

function getFirstSpecificHint(
  fingerMatch: Record<FingerName, boolean>,
  targets: Record<FingerName, FingerTargetState>,
  fallback: string
): string {
  for (const finger of FINGER_ORDER) {
    if (!fingerMatch[finger]) {
      return FINGER_HINT_MAP[finger][targets[finger]];
    }
  }
  return fallback;
}

/**
 * Evaluasi apakah 21 landmark tangan memenuhi tantangan aktif beserta status tiap jari.
 */
export function evaluateGesture(
  gestureId: GestureId,
  landmarks: HandLandmark[],
  wristHistory: WristSample[] = [],
  nowMs = Date.now(),
  system: SignSystem = 'bisindo'
): GestureEvaluation {
  const emptyFingers: Record<FingerName, boolean> = {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
  };

  if (!landmarks || landmarks.length < 21) {
    return {
      matched: false,
      feedback: 'Arahkan tanganmu ke dalam kotak',
      fingerMatch: emptyFingers,
    };
  }

  const indexUp = isFingerExtended(landmarks, LM.INDEX_MCP, LM.INDEX_PIP, LM.INDEX_TIP);
  const middleUp = isFingerExtended(landmarks, LM.MIDDLE_MCP, LM.MIDDLE_PIP, LM.MIDDLE_TIP);
  const ringUp = isFingerExtended(landmarks, LM.RING_MCP, LM.RING_PIP, LM.RING_TIP);
  const pinkyUp = isFingerExtended(landmarks, LM.PINKY_MCP, LM.PINKY_PIP, LM.PINKY_TIP);
  const thumbUp = isThumbExtended(landmarks);

  const middleCurled = isFingerCurled(landmarks, LM.MIDDLE_MCP, LM.MIDDLE_PIP, LM.MIDDLE_TIP);
  const ringCurled = isFingerCurled(landmarks, LM.RING_MCP, LM.RING_PIP, LM.RING_TIP);
  const pinkyCurled = isFingerCurled(landmarks, LM.PINKY_MCP, LM.PINKY_PIP, LM.PINKY_TIP);

  const challenges = getAIChallenges(system);
  const challengeDef = challenges.find((c) => c.id === gestureId) ?? BISINDO_AI_CHALLENGES[0];

  switch (gestureId) {
    case 'angka-1': {
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: !thumbUp || true, // jempol boleh rileks/ditekuk untuk angka 1
        index: indexUp,
        middle: middleCurled,
        ring: ringCurled,
        pinky: pinkyCurled,
      };
      const matched = indexUp && middleCurled && ringCurled && pinkyCurled;
      return {
        matched,
        fingerMatch,
        feedback: matched
          ? 'Bagus! Tahan sebentar…'
          : getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Tegakkan hanya jari telunjuk'),
      };
    }

    case 'angka-2': {
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: !thumbUp || true,
        index: indexUp,
        middle: middleUp,
        ring: ringCurled,
        pinky: pinkyCurled,
      };
      const matched = indexUp && middleUp && ringCurled && pinkyCurled;
      return {
        matched,
        fingerMatch,
        feedback: matched
          ? 'Bagus! Tahan sebentar…'
          : getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Tegakkan telunjuk & jari tengah'),
      };
    }

    case 'angka-5': {
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: thumbUp,
        index: indexUp,
        middle: middleUp,
        ring: ringUp,
        pinky: pinkyUp,
      };
      const matched = thumbUp && indexUp && middleUp && ringUp && pinkyUp;
      return {
        matched,
        fingerMatch,
        feedback: matched
          ? 'Bagus! Tahan sebentar…'
          : getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Buka kelima jari lebar-lebar'),
      };
    }

    case 'halo': {
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: thumbUp,
        index: indexUp,
        middle: middleUp,
        ring: ringUp,
        pinky: pinkyUp,
      };
      const allOpen = thumbUp && indexUp && middleUp && ringUp && pinkyUp;
      if (!allOpen) {
        return {
          matched: false,
          fingerMatch,
          feedback: getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Buka kelima jari dulu'),
        };
      }
      const waved = detectWaveMotion(wristHistory, nowMs);
      return {
        matched: waved,
        fingerMatch,
        feedback: waved ? 'Lambaian terdeteksi!' : 'Lambaikan tangan kiri-kanan 2 kali',
      };
    }

    case 'huruf-c': {
      const palm = getPalmScale(landmarks);
      const thumbIndexGap = distance2D(landmarks[LM.THUMB_TIP], landmarks[LM.INDEX_TIP]) / palm;
      const thumbMiddleGap = distance2D(landmarks[LM.THUMB_TIP], landmarks[LM.MIDDLE_TIP]) / palm;
      const indexTipToMcp = distance2D(landmarks[LM.INDEX_TIP], landmarks[LM.INDEX_MCP]) / palm;
      const middleTipToMcp = distance2D(landmarks[LM.MIDDLE_TIP], landmarks[LM.MIDDLE_MCP]) / palm;
      const indexToMiddleTip = distance2D(landmarks[LM.INDEX_TIP], landmarks[LM.MIDDLE_TIP]) / palm;

      const gapInRange = thumbIndexGap >= 0.42 && thumbIndexGap <= 1.38;
      const middleGapOk = thumbMiddleGap >= 0.42 && thumbMiddleGap <= 1.48;
      const indexCurved = indexTipToMcp >= 0.55 && indexTipToMcp <= 1.35;
      const middleCurved = middleTipToMcp >= 0.55 && middleTipToMcp <= 1.42;
      const ringCurved = isFingerCurved(landmarks, LM.RING_MCP, LM.RING_TIP);
      const pinkyCurved = isFingerCurved(landmarks, LM.PINKY_MCP, LM.PINKY_TIP);
      const fingersGrouped = indexToMiddleTip <= 0.52;

      const fingerMatch: Record<FingerName, boolean> = {
        thumb: gapInRange && middleGapOk,
        index: indexCurved && fingersGrouped,
        middle: middleCurved && fingersGrouped,
        ring: ringCurved,
        pinky: pinkyCurved,
      };

      const matched = gapInRange && middleGapOk && indexCurved && middleCurved && fingersGrouped;
      return {
        matched,
        fingerMatch,
        feedback: matched
          ? 'Bentuk C mantap! Tahan sebentar…'
          : getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Lengkungkan jari membentuk C'),
      };
    }

    case 'tidak': {
      // Zeropro Spec v1.0: INDEX_1 + OSCILLATION (goyang telunjuk kiri-kanan)
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: !thumbUp || true,
        index: indexUp,
        middle: middleCurled,
        ring: ringCurled,
        pinky: pinkyCurled,
      };
      const poseOk = indexUp && middleCurled && ringCurled && pinkyCurled;
      if (!poseOk) {
        return {
          matched: false,
          fingerMatch,
          feedback: getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Tegakkan jari telunjuk dulu'),
        };
      }
      const shaken = detectWaveMotion(wristHistory, nowMs);
      return {
        matched: shaken,
        fingerMatch,
        feedback: shaken ? 'Gerakan TIDAK terdeteksi!' : 'Goyangkan telunjuk kiri-kanan 2 kali',
      };
    }

    case 'terima-kasih': {
      // Zeropro Spec v1.0: FLAT_B + ARC forward/downward sweep
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: thumbUp || true,
        index: indexUp,
        middle: middleUp,
        ring: ringUp,
        pinky: pinkyUp,
      };
      const flatHand = indexUp && middleUp && ringUp && pinkyUp;
      if (!flatHand) {
        return {
          matched: false,
          fingerMatch,
          feedback: getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Buka 4 jari rata dekat dagu'),
        };
      }
      const swept = detectVerticalMotion(wristHistory, nowMs, 'down');
      return {
        matched: swept,
        fingerMatch,
        feedback: swept ? 'Gerakan TERIMA KASIH mantap!' : 'Ayunkan telapak dari dagu ke depan-bawah',
      };
    }

    case 'maaf': {
      // Zeropro Spec v1.0: FIST_A + CIRCLE di depan dada
      const indexCurled = isFingerCurled(landmarks, LM.INDEX_MCP, LM.INDEX_PIP, LM.INDEX_TIP);
      const fingerMatch: Record<FingerName, boolean> = {
        thumb: true,
        index: indexCurled,
        middle: middleCurled,
        ring: ringCurled,
        pinky: pinkyCurled,
      };
      const fistOk = indexCurled && middleCurled && ringCurled && pinkyCurled;
      if (!fistOk) {
        return {
          matched: false,
          fingerMatch,
          feedback: getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Kepalkan tangan (FIST A)'),
        };
      }
      const circled = detectCircleMotion(wristHistory, nowMs);
      return {
        matched: circled,
        fingerMatch,
        feedback: circled ? 'Gerakan melingkar MAAF terdeteksi!' : 'Putar kepalan melingkar lembut di dada',
      };
    }

    case 'minum': {
      // Zeropro Spec v1.0: CUP_C + UP (gerak naik ke arah mulut)
      const palm = getPalmScale(landmarks);
      const indexCurved = isFingerCurved(landmarks, LM.INDEX_MCP, LM.INDEX_TIP);
      const middleCurved = isFingerCurved(landmarks, LM.MIDDLE_MCP, LM.MIDDLE_TIP);
      const ringCurved = isFingerCurved(landmarks, LM.RING_MCP, LM.RING_TIP);
      const pinkyCurved = isFingerCurved(landmarks, LM.PINKY_MCP, LM.PINKY_TIP);
      const thumbIndexGap = distance2D(landmarks[LM.THUMB_TIP], landmarks[LM.INDEX_TIP]) / palm;
      const cupOk = thumbIndexGap >= 0.38 && thumbIndexGap <= 1.45 && indexCurved && middleCurved;

      const fingerMatch: Record<FingerName, boolean> = {
        thumb: thumbIndexGap >= 0.38 && thumbIndexGap <= 1.45,
        index: indexCurved,
        middle: middleCurved,
        ring: ringCurved,
        pinky: pinkyCurved,
      };
      if (!cupOk) {
        return {
          matched: false,
          fingerMatch,
          feedback: getFirstSpecificHint(fingerMatch, challengeDef.fingerTargets, 'Bentuk tangan seperti memegang gelas (C)'),
        };
      }
      const lifted = detectVerticalMotion(wristHistory, nowMs, 'up');
      return {
        matched: lifted,
        fingerMatch,
        feedback: lifted ? 'Gerakan MINUM terdeteksi!' : 'Angkat tangan bentuk gelas ke arah mulut',
      };
    }

    default:
      return {
        matched: false,
        feedback: 'Tiru gerakan di layar',
        fingerMatch: emptyFingers,
      };
  }
}
