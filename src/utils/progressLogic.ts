import type { SignSystem } from '../data/copy';
import { getLearningNodes } from '../data/lessons';

export interface SystemNodeProgress {
  completedNodes: string[];
  unlockedNodes: string[];
}

export interface UserProgress {
  nickname: string;
  system: SignSystem;
  xp: number;
  streak: number;
  /** Progres node untuk sistem aktif (sinkron dengan systemProgress[system]) */
  completedNodes: string[];
  unlockedNodes: string[];
  /** Progres node dipisah per sistem (BISINDO dan SIBI), XP & streak dipakai bersama (poin 4.4) */
  systemProgress: Record<SignSystem, SystemNodeProgress>;
  onboardingComplete: boolean;
  cameraGranted: boolean;
  reducedMotion: boolean;
  lastSessionDate: string | null;
}

export function createInitialSystemNodes(): SystemNodeProgress {
  return {
    completedNodes: ['sapaan'],
    unlockedNodes: ['sapaan', 'abjad-ae', 'praktik-ai'],
  };
}

/**
 * Data awal:
 * 120 XP, streak 5, default BISINDO, Sapaan selesai, Abjad A–E aktif,
 * Praktik AI terbuka, Perkenalan terkunci.
 */
export function createInitialProgress(system: SignSystem = 'bisindo'): UserProgress {
  const bisindo = createInitialSystemNodes();
  const sibi = createInitialSystemNodes();
  const activeNodes = system === 'sibi' ? sibi : bisindo;

  return {
    nickname: 'Teman Gestus',
    system,
    xp: 120,
    streak: 5,
    completedNodes: [...activeNodes.completedNodes],
    unlockedNodes: [...activeNodes.unlockedNodes],
    systemProgress: {
      bisindo,
      sibi,
    },
    onboardingComplete: false,
    cameraGranted: false,
    reducedMotion: false,
    lastSessionDate: null,
  };
}

export function sanitizeNickname(raw: string): string {
  const trimmed = raw.trim().slice(0, 24);
  return trimmed || 'Teman Gestus';
}

/**
 * Mengatur ulang progres belajar (XP, streak, node selesai/terbuka, sesi terakhir)
 * ke nilai awal sambil mempertahankan nama panggilan, sistem aktif, dan status profil.
 */
export function resetLearningProgressKeepProfile(progress: UserProgress): UserProgress {
  const fresh = createInitialProgress(progress.system);
  return {
    ...fresh,
    nickname: sanitizeNickname(progress.nickname),
    onboardingComplete: progress.onboardingComplete,
    cameraGranted: progress.cameraGranted,
    reducedMotion: progress.reducedMotion,
  };
}

export function getTodayDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getActiveSystemNodes(progress: UserProgress): SystemNodeProgress {
  return (
    progress.systemProgress?.[progress.system] ?? {
      completedNodes: progress.completedNodes,
      unlockedNodes: progress.unlockedNodes,
    }
  );
}

export function isNodeCompleted(progress: UserProgress, nodeId: string): boolean {
  return getActiveSystemNodes(progress).completedNodes.includes(nodeId);
}

export function isNodeUnlocked(progress: UserProgress, nodeId: string): boolean {
  return getActiveSystemNodes(progress).unlockedNodes.includes(nodeId);
}

/**
 * Node aktif adalah node pertama yang sudah terbuka namun belum selesai pada sistem aktif.
 */
export function getActiveNodeId(progress: UserProgress): string {
  const nodes = getLearningNodes(progress.system);
  const firstUnfinished = nodes.find(
    (node) => isNodeUnlocked(progress, node.id) && !isNodeCompleted(progress, node.id)
  );
  if (firstUnfinished) return firstUnfinished.id;
  return nodes[nodes.length - 1].id;
}

/**
 * Mengganti sistem isyarat aktif sambil mempertahankan progres masing-masing sistem.
 */
export function switchSignSystem(progress: UserProgress, nextSystem: SignSystem): UserProgress {
  if (progress.system === nextSystem) return progress;
  const targetNodes = progress.systemProgress[nextSystem] ?? createInitialSystemNodes();
  return {
    ...progress,
    system: nextSystem,
    completedNodes: [...targetNodes.completedNodes],
    unlockedNodes: [...targetNodes.unlockedNodes],
    systemProgress: {
      ...progress.systemProgress,
      [nextSystem]: {
        completedNodes: [...targetNodes.completedNodes],
        unlockedNodes: [...targetNodes.unlockedNodes],
      },
    },
  };
}

export interface SessionCompletionResult {
  nextProgress: UserProgress;
  newlyUnlockedNodeId: string | null;
  streakIncreased: boolean;
}

/**
 * Menyelesaikan satu sesi belajar (kuis atau Praktik AI):
 * - Menambah XP bersama
 * - Menambah streak +1 sekali per hari
 * - Menandai node selesai & membuka node terkunci berikutnya HANYA pada sistem aktif
 */
export function completeNodeSession(
  progress: UserProgress,
  nodeId: string,
  xpEarned: number,
  todayStr = getTodayDateString()
): SessionCompletionResult {
  const safeXp = Math.max(0, Math.round(xpEarned));
  const nodes = getLearningNodes(progress.system);
  const currentSys = getActiveSystemNodes(progress);

  const completedNodes = currentSys.completedNodes.includes(nodeId)
    ? [...currentSys.completedNodes]
    : [...currentSys.completedNodes, nodeId];

  const unlockedNodes = [...currentSys.unlockedNodes];
  if (!unlockedNodes.includes(nodeId)) {
    unlockedNodes.push(nodeId);
  }

  let newlyUnlockedNodeId: string | null = null;
  const nodeIndex = nodes.findIndex((n) => n.id === nodeId);

  if (nodeIndex >= 0) {
    for (let i = nodeIndex + 1; i < nodes.length; i++) {
      const candidate = nodes[i];
      if (!unlockedNodes.includes(candidate.id)) {
        const prevNode = nodes[i - 1];
        if (completedNodes.includes(prevNode.id) || prevNode.id === nodeId || i === nodeIndex + 1) {
          unlockedNodes.push(candidate.id);
          newlyUnlockedNodeId = candidate.id;
        }
        break;
      }
    }
  }

  const streakIncreased = progress.lastSessionDate !== todayStr;
  const nextStreak = streakIncreased ? progress.streak + 1 : progress.streak;

  const updatedSystemProgress: Record<SignSystem, SystemNodeProgress> = {
    ...progress.systemProgress,
    [progress.system]: {
      completedNodes,
      unlockedNodes,
    },
  };

  return {
    nextProgress: {
      ...progress,
      xp: progress.xp + safeXp,
      streak: nextStreak,
      completedNodes,
      unlockedNodes,
      systemProgress: updatedSystemProgress,
      lastSessionDate: todayStr,
    },
    newlyUnlockedNodeId,
    streakIncreased,
  };
}

function sanitizeNodeProgress(raw: unknown): SystemNodeProgress {
  const defaults = createInitialSystemNodes();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Partial<SystemNodeProgress>;
  const completedNodes = Array.isArray(obj.completedNodes)
    ? obj.completedNodes.filter((v): v is string => typeof v === 'string')
    : defaults.completedNodes;
  const unlockedNodes =
    Array.isArray(obj.unlockedNodes) && obj.unlockedNodes.length > 0
      ? obj.unlockedNodes.filter((v): v is string => typeof v === 'string')
      : defaults.unlockedNodes;
  return { completedNodes, unlockedNodes };
}

/**
 * Validasi & sanitasi objek yang dimuat dari localStorage agar data rusak tidak membuat crash (poin 8.3).
 */
export function sanitizeStoredProgress(raw: unknown): UserProgress {
  const defaults = createInitialProgress();
  if (!raw || typeof raw !== 'object') return defaults;
  const data = raw as Partial<UserProgress>;

  const system: SignSystem = data.system === 'sibi' ? 'sibi' : 'bisindo';

  // Dukungan migrasi halus dari format lama (tanpa systemProgress)
  const legacyNodes =
    Array.isArray(data.completedNodes) || Array.isArray(data.unlockedNodes)
      ? sanitizeNodeProgress({
          completedNodes: data.completedNodes,
          unlockedNodes: data.unlockedNodes,
        })
      : createInitialSystemNodes();

  const rawSysMap = data.systemProgress as Partial<Record<SignSystem, unknown>> | undefined;
  const bisindo = rawSysMap?.bisindo
    ? sanitizeNodeProgress(rawSysMap.bisindo)
    : system === 'bisindo'
    ? legacyNodes
    : createInitialSystemNodes();

  const sibi = rawSysMap?.sibi
    ? sanitizeNodeProgress(rawSysMap.sibi)
    : system === 'sibi'
    ? legacyNodes
    : createInitialSystemNodes();

  const activeNodes = system === 'sibi' ? sibi : bisindo;

  return {
    nickname:
      typeof data.nickname === 'string' && data.nickname.trim()
        ? sanitizeNickname(data.nickname)
        : defaults.nickname,
    system,
    xp:
      typeof data.xp === 'number' && Number.isFinite(data.xp) && data.xp >= 0
        ? Math.round(data.xp)
        : defaults.xp,
    streak:
      typeof data.streak === 'number' && Number.isFinite(data.streak) && data.streak >= 0
        ? Math.round(data.streak)
        : defaults.streak,
    completedNodes: [...activeNodes.completedNodes],
    unlockedNodes: [...activeNodes.unlockedNodes],
    systemProgress: { bisindo, sibi },
    onboardingComplete:
      typeof data.onboardingComplete === 'boolean'
        ? data.onboardingComplete
        : defaults.onboardingComplete,
    cameraGranted: typeof data.cameraGranted === 'boolean' ? data.cameraGranted : false,
    reducedMotion: typeof data.reducedMotion === 'boolean' ? data.reducedMotion : false,
    lastSessionDate: typeof data.lastSessionDate === 'string' ? data.lastSessionDate : null,
  };
}
