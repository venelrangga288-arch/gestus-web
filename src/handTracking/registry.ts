import { createMediaPipeHandTracker } from './mediaPipeAdapter';
import type { HandTrackerAdapter, HandTrackerFactory } from './types';

let activeFactory: HandTrackerFactory = createMediaPipeHandTracker;

/**
 * Titik tukar tunggal untuk mesin hand tracking Gestus.
 *
 * Cara memakai hand tracking buatanmu sendiri tanpa menyentuh layar Praktik AI:
 * 1. Buat fungsi factory yang mengembalikan objek `HandTrackerAdapter` ({ id, label, start, stop }).
 * 2. Panggil `registerCustomHandTracker(factoryKamu)` sebelum aplikasi dimuat (misalnya di `src/main.tsx`),
 *    atau langsung ganti nilai awal `activeFactory` di berkas ini.
 */
export function registerCustomHandTracker(factory: HandTrackerFactory): void {
  activeFactory = factory;
}

/** Kembalikan ke adapter MediaPipe bawaan Gestus */
export function resetHandTrackerToDefault(): void {
  activeFactory = createMediaPipeHandTracker;
}

/** Membuat instance adapter hand tracking aktif untuk sesi Praktik AI */
export function createHandTracker(): HandTrackerAdapter {
  return activeFactory();
}

export type {
  HandTrackerAdapter,
  HandTrackerFactory,
  HandTrackerFrame,
  HandTrackerStartContext,
  HandTrackerStatus,
} from './types';
export { computeMirroredHandFocus, resolveFrameEvaluation } from './types';
export { drawNeonHandSkeleton } from './mediaPipeAdapter';
