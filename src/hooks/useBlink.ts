import { useEffect, useRef, useState } from 'react';

export interface BlinkState {
  /** 1 = terbuka penuh, 0.08 = menutup saat kedip */
  eyeScaleY: number;
  /** Durasi transisi kelopak mata saat ini (50ms tutup, 70ms buka) */
  blinkTransitionMs: number;
  lookX: number;
  lookY: number;
}

export interface UseBlinkOptions {
  enabled?: boolean;
  seedOffset?: number;
  /** Pengali frekuensi kedip berdasarkan kepribadian (oranye > 1 lebih jarang, hijau < 1 lebih sering) */
  blinkRate?: number;
  /** Pengali frekuensi lirikan (biru < 1 lebih sering melirik) */
  glanceRate?: number;
}

/**
 * Hook kedip & lirikan alami Maskot V2 (poin 5.4):
 * - Kedip pertama muncul dalam 0,8–1,8 detik setelah tampil (pasti terlihat di slide onboarding!)
 * - Berikutnya acak setiap 2,2–5,5 detik dengan 12% peluang kedip ganda
 * - Profil kedip realistis: tutup 50 ms (scaleY -> 0.08), tahan 20 ms, buka 70 ms
 * - Lirikan acak 3–5 px setiap 6–12 detik selama 600–900 ms
 */
export function useBlink({
  enabled = true,
  seedOffset = 0,
  blinkRate = 1,
  glanceRate = 1,
}: UseBlinkOptions = {}): BlinkState {
  const [eyeScaleY, setEyeScaleY] = useState(1);
  const [blinkTransitionMs, setBlinkTransitionMs] = useState(70);
  const [lookX, setLookX] = useState(0);
  const [lookY, setLookY] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled) {
      setEyeScaleY(1);
      setLookX(0);
      setLookY(0);
      return;
    }

    let cancelled = false;

    const addTimer = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        if (!cancelled) fn();
      }, ms);
      timersRef.current.push(id);
      return id;
    };

    const performSingleBlink = (onDone: () => void) => {
      // Tutup 50 ms ke scaleY 0.08
      setBlinkTransitionMs(50);
      setEyeScaleY(0.08);
      // Tahan 20 ms (total 70 ms dari mulai tutup)
      addTimer(() => {
        // Buka 70 ms kembali ke 1
        setBlinkTransitionMs(70);
        setEyeScaleY(1);
        addTimer(onDone, 70);
      }, 70);
    };

    const scheduleBlink = (initialDelay?: number) => {
      const baseDelay = initialDelay ?? (2200 + Math.random() * 3300) * blinkRate;
      addTimer(() => {
        if (document.hidden) {
          scheduleBlink(1800);
          return;
        }
        performSingleBlink(() => {
          // 12% peluang kedip ganda alami
          if (Math.random() < 0.12) {
            addTimer(() => {
              if (document.hidden) {
                scheduleBlink();
                return;
              }
              performSingleBlink(() => scheduleBlink());
            }, 95);
          } else {
            scheduleBlink();
          }
        });
      }, baseDelay);
    };

    const scheduleGlance = (initialDelay?: number) => {
      const delay = initialDelay ?? (6000 + Math.random() * 6000) * glanceRate;
      addTimer(() => {
        if (document.hidden) {
          scheduleGlance(3000);
          return;
        }
        const dir = Math.random() < 0.5 ? -1 : 1;
        const distX = 3 + Math.random() * 2; // 3–5 px
        const distY = (Math.random() - 0.5) * 2.2;
        setLookX(dir * distX);
        setLookY(distY);

        addTimer(() => {
          setLookX(0);
          setLookY(0);
          scheduleGlance();
        }, 600 + Math.random() * 300);
      }, delay);
    };

    // Kedip pertama dijamin dalam 0.8–1.8 detik, tersebar per seed agar tidak bersamaan
    const seededFraction = ((seedOffset * 37) % 100) / 100;
    const firstBlinkDelay = 820 + seededFraction * 920; // 820ms..1740ms (< 2 detik!)
    const firstGlanceDelay = (2800 + seededFraction * 3400) * glanceRate;

    scheduleBlink(firstBlinkDelay);
    scheduleGlance(firstGlanceDelay);

    return () => {
      cancelled = true;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [enabled, seedOffset, blinkRate, glanceRate]);

  return { eyeScaleY, blinkTransitionMs, lookX, lookY };
}
