/**
 * Fasad data pelajaran Gestus untuk BISINDO dan SIBI.
 * Materi tiap sistem dipisah di `lessons.bisindo.ts` dan `lessons.sibi.ts`.
 */

import type { SignSystem } from './copy';
import { BISINDO_LESSON_ITEMS, BISINDO_NODES, BISINDO_UNITS } from './lessons.bisindo';
import { SIBI_LESSON_ITEMS, SIBI_NODES, SIBI_UNITS } from './lessons.sibi';

export type MascotVariant =
  | 'orange'
  | 'green'
  | 'pink'
  | 'blue'
  | 'sibi-star'
  | 'blue-bunny'
  | 'locked';

export interface SignLessonItem {
  id: string;
  compareKey?: string;
  nodeId: string;
  label: string;
  arti: string;
  questionPrompt: string;
  gestureHint: string;
  videoUrl: string;
  verified: boolean;
}

export interface LearningNode {
  id: string;
  title: string;
  subtitle: string;
  completedSubtitle: string;
  mascotVariant: MascotVariant;
  type: 'quiz' | 'ai-practice';
  align: 'left' | 'right';
}

export interface LearningUnit {
  id: string;
  number: number;
  eyebrow: string;
  title: string;
  nodes: LearningNode[];
}

export const LEARNING_UNITS: LearningUnit[] = BISINDO_UNITS;
export const LEARNING_NODES: LearningNode[] = BISINDO_NODES;
export const LESSON_ITEMS: SignLessonItem[] = BISINDO_LESSON_ITEMS;

export function getLearningUnits(system: SignSystem): LearningUnit[] {
  return system === 'sibi' ? SIBI_UNITS : BISINDO_UNITS;
}

export function getLearningNodes(system: SignSystem): LearningNode[] {
  return system === 'sibi' ? SIBI_NODES : BISINDO_NODES;
}

export function getLessonItems(system: SignSystem): SignLessonItem[] {
  return system === 'sibi' ? SIBI_LESSON_ITEMS : BISINDO_LESSON_ITEMS;
}

export interface ComparePair {
  key: string;
  label: string;
  bisindo: SignLessonItem | null;
  sibi: SignLessonItem | null;
}

/**
 * Daftar pasangan perbandingan BISINDO vs SIBI untuk Mode Bandingkan (poin 7.1).
 * Termasuk item yang belum tersedia di salah satu sistem agar status "Segera hadir" tampak nyata.
 */
export function getComparePairs(): ComparePair[] {
  const keys = Array.from(
    new Set([
      ...BISINDO_LESSON_ITEMS.filter((i) => i.compareKey).map((i) => i.compareKey!),
      ...SIBI_LESSON_ITEMS.filter((i) => i.compareKey).map((i) => i.compareKey!),
    ])
  );

  return keys.map((key) => {
    const bisindo = BISINDO_LESSON_ITEMS.find((i) => i.compareKey === key) ?? null;
    const sibi = SIBI_LESSON_ITEMS.find((i) => i.compareKey === key) ?? null;
    return {
      key,
      label: bisindo?.label ?? sibi?.label ?? key,
      bisindo,
      sibi,
    };
  });
}

export interface QuizQuestion {
  item: SignLessonItem;
  options: string[];
  correctLabel: string;
}

export interface QuizReward {
  baseXp: number;
  perfectBonusXp: number;
  totalXp: number;
  isPerfect: boolean;
}

function createRng(seed?: number): () => number {
  if (seed === undefined) return Math.random;
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Menghasilkan 5 soal acak untuk sesi Latihan BISINDO atau SIBI.
 * Tiap soal memiliki 3 pilihan jawaban unik termasuk 1 jawaban benar.
 */
export function generateQuizQuestions(
  nodeId: string,
  count = 5,
  seed?: number,
  system: SignSystem = 'bisindo'
): QuizQuestion[] {
  const rng = createRng(seed);
  const allItems = getLessonItems(system);
  const categoryItems = allItems.filter((item) => item.nodeId === nodeId);
  const pool =
    categoryItems.length >= 3
      ? categoryItems
      : allItems.filter((i) => i.nodeId === 'sapaan');

  const shuffled = shuffleWithRng(pool, rng);
  const selected: SignLessonItem[] = [];
  for (let i = 0; i < count; i++) {
    selected.push(shuffled[i % shuffled.length]);
  }

  return selected.map((item) => {
    const distractors = shuffleWithRng(
      pool.filter((other) => other.label !== item.label),
      rng
    )
      .slice(0, 2)
      .map((d) => d.label);

    const options = shuffleWithRng([item.label, ...distractors], rng);
    return {
      item,
      options,
      correctLabel: item.label,
    };
  });
}

/**
 * Skor kuis: +10 XP per jawaban benar + bonus +20 XP jika tanpa salah.
 */
export function calculateQuizReward(correctCount: number, totalCount: number): QuizReward {
  const safeCorrect = Math.max(0, Math.min(correctCount, totalCount));
  const baseXp = safeCorrect * 10;
  const isPerfect = totalCount > 0 && safeCorrect === totalCount;
  const perfectBonusXp = isPerfect ? 20 : 0;
  return {
    baseXp,
    perfectBonusXp,
    totalXp: baseXp + perfectBonusXp,
    isPerfect,
  };
}
