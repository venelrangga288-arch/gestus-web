export type SfxKind = 'tap' | 'pop' | 'correct' | 'wrong' | 'streak' | 'complete' | 'notify';

const SFX_PATHS: Record<SfxKind, string> = {
  tap: '/sounds/click.mp3',
  pop: '/sounds/pop.mp3',
  correct: '/sounds/correct.mp3',
  wrong: '/sounds/wrong.mp3',
  streak: '/sounds/complete.mp3',
  complete: '/sounds/complete.mp3',
  notify: '/sounds/notify.mp3',
};

const SFX_VOLUMES: Record<SfxKind, number> = {
  tap: 0.35,
  pop: 0.4,
  correct: 0.55,
  wrong: 0.45,
  streak: 0.6,
  complete: 0.6,
  notify: 0.45,
};

const MUTE_STORAGE_KEY = 'gestus_sfx_muted';
const audioPool = new Map<SfxKind, HTMLAudioElement>();

export function isSfxMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Abaikan jika localStorage diblokir
  }
}

function getBaseAudio(kind: SfxKind): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  let audio = audioPool.get(kind);
  if (!audio) {
    audio = new Audio(SFX_PATHS[kind]);
    audio.preload = 'auto';
    audioPool.set(kind, audio);
  }
  return audio;
}

/**
 * Memutar efek suara UI dari `public/sounds/` dengan variasi pitch tipis
 * pada `tap` dan `pop` agar tidak terasa monoton.
 */
export function playSfx(kind: SfxKind): void {
  if (isSfxMuted()) return;
  try {
    const base = getBaseAudio(kind);
    if (!base) return;
    const instance = base.cloneNode() as HTMLAudioElement;
    instance.volume = SFX_VOLUMES[kind];
    if (kind === 'tap' || kind === 'pop') {
      instance.playbackRate = 0.96 + Math.random() * 0.09;
    }
    instance.play().catch(() => {
      // Abaikan jika browser belum mengizinkan autoplay sebelum interaksi
    });
  } catch {
    // Abaikan jika audio gagal diputar
  }
}
