import type { SignSystem } from '../data/copy';
import {
  LM,
  evaluateGesture,
  type GestureEvaluation,
  type GestureId,
  type HandLandmark,
  type WristSample,
} from '../data/gestures';
import type { CameraErrorInfo } from '../utils/cameraPermission';

export type HandTrackerStatus = 'inactive' | 'loading' | 'active' | 'fallback';

/**
 * Output seragam per frame dari adapter hand tracking (bawaan maupun kustom).
 *
 * Cara menukar dengan mesin hand tracking milikmu:
 * - Opsi A (Landmark saja): isi `hands` (21 titik ternormalisasi 0..1).
 *   Gestus otomatis menggambar kerangka neon, melacak mata maskot, dan menghitung status 5 jari.
 * - Opsi B (Klasifikator sendiri): isi juga `evaluation` ({ matched, feedback, fingerMatch })
 *   agar hasil deteksi langsung berasal dari model hand tracking milikmu.
 */
export interface HandTrackerFrame {
  /** Daftar tangan terdeteksi (tiap tangan maksimal 21 titik ternormalisasi 0..1) */
  hands: HandLandmark[][];
  /** Fokus tangan ternormalisasi (0..1) untuk arah pandangan maskot; otomatis dihitung bila kosong */
  handFocus?: { x: number; y: number } | null;
  /** Evaluasi opsional dari model kustom; bila kosong akan dihitung oleh mesin evaluasi Gestus */
  evaluation?: GestureEvaluation;
  /** Timestamp frame dalam milidetik */
  timestampMs: number;
}

export interface HandTrackerStartContext {
  videoEl: HTMLVideoElement;
  canvasEl: HTMLCanvasElement;
  getChallengeId: () => GestureId;
  getSystem: () => SignSystem;
  onStatusChange: (status: HandTrackerStatus, error?: CameraErrorInfo | null) => void;
  onCameraGrantedChange: (granted: boolean) => void;
  onFrame: (frame: HandTrackerFrame) => void;
}

export interface HandTrackerAdapter {
  readonly id: string;
  readonly label: string;
  start: (context: HandTrackerStartContext) => Promise<void>;
  stop: () => void;
}

export type HandTrackerFactory = () => HandTrackerAdapter;

/**
 * Hitung fokus pandangan maskot (dicerminkan horizontal karena kamera depan mirror)
 * dari landmark tangan pertama.
 */
export function computeMirroredHandFocus(
  hands: HandLandmark[][]
): { x: number; y: number } | null {
  const primaryHand = hands[0];
  if (!primaryHand || primaryHand.length === 0) return null;
  const anchor = primaryHand[LM.MIDDLE_MCP] ?? primaryHand[LM.WRIST];
  if (!anchor) return null;
  return {
    x: Math.max(0, Math.min(1, 1 - anchor.x)),
    y: Math.max(0, Math.min(1, anchor.y)),
  };
}

/**
 * Menggabungkan frame dari adapter (MediaPipe maupun kustom) menjadi hasil evaluasi final
 * yang siap dikonsumsi layar Praktik AI.
 */
export function resolveFrameEvaluation(
  frame: HandTrackerFrame,
  gestureId: GestureId,
  wristHistory: WristSample[],
  system: SignSystem = 'bisindo'
): {
  evaluation: GestureEvaluation | null;
  handFocus: { x: number; y: number } | null;
} {
  const handFocus =
    frame.handFocus !== undefined ? frame.handFocus : computeMirroredHandFocus(frame.hands);

  if (frame.evaluation) {
    return { evaluation: frame.evaluation, handFocus };
  }

  const primaryHand = frame.hands[0];
  if (!primaryHand || primaryHand.length < 21) {
    return { evaluation: null, handFocus };
  }

  return {
    evaluation: evaluateGesture(gestureId, primaryHand, wristHistory, frame.timestampMs, system),
    handFocus,
  };
}
