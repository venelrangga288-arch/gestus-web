import { useCallback, useEffect, useState } from 'react';
import type { SignSystem } from '../data/copy';
import {
  completeNodeSession,
  createInitialProgress,
  resetLearningProgressKeepProfile,
  sanitizeNickname,
  sanitizeStoredProgress,
  switchSignSystem,
  type SessionCompletionResult,
  type UserProgress,
} from '../utils/progressLogic';

const STORAGE_KEY = 'gestus_progress_v3';
const USERNAME_STORAGE_KEY = 'gestus_username';
const LEGACY_KEYS = ['gestus_progress_v1', 'gestus_progress_v2'];
const DEFAULT_NICKNAME = 'Teman Gestus';

function loadSavedProgress(): UserProgress {
  try {
    const rawProgress = window.localStorage.getItem(STORAGE_KEY);
    const rawUsername = window.localStorage.getItem(USERNAME_STORAGE_KEY);

    if (rawProgress) {
      const parsed = sanitizeStoredProgress(JSON.parse(rawProgress));
      if (rawUsername && rawUsername.trim() && parsed.nickname === DEFAULT_NICKNAME) {
        return { ...parsed, nickname: sanitizeNickname(rawUsername) };
      }
      return parsed;
    }

    if (rawUsername && rawUsername.trim()) {
      return {
        ...createInitialProgress(),
        nickname: sanitizeNickname(rawUsername),
      };
    }

    LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Abaikan jika localStorage tidak tersedia atau data rusak
  }
  return createInitialProgress();
}

function saveProgressToStorage(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    const trimmed = progress.nickname.trim();
    if (trimmed && trimmed !== DEFAULT_NICKNAME) {
      window.localStorage.setItem(USERNAME_STORAGE_KEY, trimmed);
    }
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi
  }
}

/**
 * Hook pengelolaan progres Gestus dengan penyimpanan otomatis di perangkat:
 * - Menyimpan progres belajar & nama panggilan ke localStorage (`gestus_progress_v2` & `gestus_username`)
 * - Pengguna kembali langsung masuk ke aplikasi utama tanpa mengulang onboarding
 * - Reset progres mengembalikan XP/streak/pelajaran ke awal tanpa menghapus nama pengguna
 */
export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadSavedProgress());

  // Simpan progres & username ke localStorage setiap kali state berubah
  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  // Sinkronkan kelas body.reduced-motion agar CSS dan komponen menghormati sakelar Profil
  useEffect(() => {
    document.body.classList.toggle('reduced-motion', progress.reducedMotion);
    return () => {
      document.body.classList.remove('reduced-motion');
    };
  }, [progress.reducedMotion]);

  const setNickname = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const cleaned = sanitizeNickname(trimmed);
    setProgress((prev) => ({ ...prev, nickname: cleaned }));
  }, []);

  const setSignSystem = useCallback((system: SignSystem) => {
    setProgress((prev) => switchSignSystem(prev, system));
  }, []);

  const setCameraGranted = useCallback((granted: boolean) => {
    setProgress((prev) => (prev.cameraGranted === granted ? prev : { ...prev, cameraGranted: granted }));
  }, []);

  const setReducedMotion = useCallback((reducedMotion: boolean) => {
    setProgress((prev) => ({ ...prev, reducedMotion }));
  }, []);

  const finishOnboarding = useCallback(
    (options?: { nickname?: string; system?: SignSystem; cameraGranted?: boolean }) => {
      setProgress((prev) => {
        const withSystem = options?.system ? switchSignSystem(prev, options.system) : prev;
        return {
          ...withSystem,
          nickname: options?.nickname?.trim()
            ? sanitizeNickname(options.nickname)
            : withSystem.nickname,
          cameraGranted:
            typeof options?.cameraGranted === 'boolean'
              ? options.cameraGranted
              : withSystem.cameraGranted,
          onboardingComplete: true,
        };
      });
    },
    []
  );

  const recordSession = useCallback(
    (nodeId: string, xpEarned: number): SessionCompletionResult => {
      let result: SessionCompletionResult | null = null;
      setProgress((prev) => {
        result = completeNodeSession(prev, nodeId, xpEarned);
        return result.nextProgress;
      });
      return result ?? completeNodeSession(progress, nodeId, xpEarned);
    },
    [progress]
  );

  const resetProgress = useCallback(() => {
    setProgress((prev) => resetLearningProgressKeepProfile(prev));
  }, []);

  return {
    progress,
    setNickname,
    setSignSystem,
    setCameraGranted,
    setReducedMotion,
    finishOnboarding,
    recordSession,
    resetProgress,
  };
}
