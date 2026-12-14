const BGM_SRC = '/sounds/bgm-winter.mp3';
const BGM_TARGET_VOLUME = 0.18;
const BGM_MUTE_KEY = 'gestus_bgm_muted';

let bgmAudio: HTMLAudioElement | null = null;
let fadeRafId = 0;
let shouldPlayNow = false;
let unlockedByGesture = false;
let listenersBound = false;

export function isBgmMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(BGM_MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!bgmAudio) {
    bgmAudio = new Audio(BGM_SRC);
    bgmAudio.loop = true;
    bgmAudio.preload = 'auto';
    bgmAudio.volume = 0;
  }
  return bgmAudio;
}

function cancelFade(): void {
  if (fadeRafId) {
    cancelAnimationFrame(fadeRafId);
    fadeRafId = 0;
  }
}

function fadeVolume(target: number, durationMs: number, pauseOnEnd: boolean): void {
  const audio = getAudio();
  if (!audio) return;
  cancelFade();

  const startVol = audio.volume;
  const startTime = performance.now();

  if (durationMs <= 0) {
    audio.volume = target;
    if (pauseOnEnd && target <= 0.001) {
      audio.pause();
    }
    return;
  }

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - t, 2);
    audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));

    if (t < 1) {
      fadeRafId = requestAnimationFrame(step);
    } else {
      fadeRafId = 0;
      if (pauseOnEnd && target <= 0.001) {
        audio.pause();
      }
    }
  };

  fadeRafId = requestAnimationFrame(step);
}

function tryPlayAndFadeIn(): void {
  if (!shouldPlayNow || isBgmMuted() || document.hidden) return;
  const audio = getAudio();
  if (!audio) return;

  if (audio.paused) {
    audio
      .play()
      .then(() => {
        unlockedByGesture = true;
        fadeVolume(BGM_TARGET_VOLUME, 700, false);
      })
      .catch(() => {
        // Browser menahan autoplay hingga ada interaksi pertama user
      });
  } else {
    fadeVolume(BGM_TARGET_VOLUME, 700, false);
  }
}

function bindGlobalListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const onFirstGesture = () => {
    unlockedByGesture = true;
    tryPlayAndFadeIn();
    if (unlockedByGesture) {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    }
  };

  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      fadeVolume(0, 200, true);
    } else if (shouldPlayNow && !isBgmMuted()) {
      tryPlayAndFadeIn();
    }
  });
}

/**
 * Mengatur apakah backsound winter boleh diputar pada layar saat ini.
 * - `active = true` (Beranda, Onboarding, Profil, dll.): fade-in halus.
 * - `active = false` (Kuis & Praktik AI): fade-out halus lalu pause.
 */
export function setBgmScreenActive(active: boolean): void {
  bindGlobalListeners();
  shouldPlayNow = active;

  if (active && !isBgmMuted()) {
    tryPlayAndFadeIn();
  } else {
    fadeVolume(0, 450, true);
  }
}

export function setBgmMuted(muted: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BGM_MUTE_KEY, muted ? 'true' : 'false');
    } catch {
      // Abaikan jika localStorage diblokir
    }
  }

  if (muted) {
    fadeVolume(0, 300, true);
  } else if (shouldPlayNow) {
    tryPlayAndFadeIn();
  }
}
