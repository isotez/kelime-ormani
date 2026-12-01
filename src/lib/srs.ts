/**
 * Spaced repetition — a compact SM-2 variant with short learning steps.
 * Pure functions only: no React, no storage.
 */
export type Grade = 'again' | 'hard' | 'good' | 'easy';
export type WordStatus = 'new' | 'learning' | 'review' | 'mastered' | 'difficult';

export interface WordProgress {
  id: string;
  ease: number;      // multiplier, 1.3 – 3.0
  interval: number;  // days (0 = still in learning steps)
  reps: number;      // consecutive successful recalls
  lapses: number;    // times forgotten after being learned
  due: number;       // epoch ms
  correct: number;
  wrong: number;
  firstSeen: number;
  lastSeen: number;
}

const MIN = 60_000;
const DAY = 86_400_000;
export const MASTERED_INTERVAL = 21;

export const STATUS_LABEL: Record<WordStatus, string> = {
  new: 'Yeni',
  learning: 'Öğreniliyor',
  review: 'Tekrar',
  mastered: 'Ustalaşıldı',
  difficult: 'Zor',
};

export const STATUS_COLOR: Record<WordStatus, string> = {
  new: '#b8b2a3',
  learning: '#f2a93b',
  review: '#3fa7d6',
  mastered: '#58b847',
  difficult: '#ef6b5b',
};

export function statusOf(p: WordProgress | undefined): WordStatus {
  if (!p) return 'new';
  const total = p.correct + p.wrong;
  if (p.lapses >= 2 || (total >= 4 && p.wrong / total > 0.45)) return 'difficult';
  if (p.interval >= MASTERED_INTERVAL) return 'mastered';
  if (p.interval >= 1) return 'review';
  return 'learning';
}

export function initialProgress(id: string, now: number): WordProgress {
  return { id, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, correct: 0, wrong: 0, firstSeen: now, lastSeen: now };
}

/** Returns the next scheduling state for a word after the learner grades it. */
export function schedule(prev: WordProgress | undefined, id: string, grade: Grade, now = Date.now()): WordProgress {
  const p = { ...(prev ?? initialProgress(id, now)) };
  p.lastSeen = now;

  if (grade === 'again') {
    if (p.interval >= 1) p.lapses += 1;
    p.wrong += 1;
    p.reps = 0;
    p.interval = 0;
    p.ease = Math.max(1.3, p.ease - 0.2);
    p.due = now + 1 * MIN;
    return p;
  }

  p.correct += 1;

  if (grade === 'hard') {
    p.ease = Math.max(1.3, p.ease - 0.15);
    p.interval = p.reps === 0 ? 0 : Math.max(1, p.interval * 1.2);
    p.due = p.interval === 0 ? now + 6 * MIN : now + p.interval * DAY;
    p.reps += 1;
    return p;
  }

  if (grade === 'good') {
    if (p.reps === 0) p.interval = 0.0069;           // ~10 minutes, still "learning"
    else if (p.interval < 1) p.interval = 1;
    else p.interval = Math.round(p.interval * p.ease * 10) / 10;
  } else {
    // easy
    p.ease = Math.min(3, p.ease + 0.15);
    if (p.reps === 0) p.interval = 3;
    else p.interval = Math.max(4, Math.round(p.interval * p.ease * 1.3 * 10) / 10);
  }
  p.reps += 1;
  p.due = now + Math.max(p.interval * DAY, 10 * MIN);
  return p;
}

export function isDue(p: WordProgress | undefined, now = Date.now()) {
  return !!p && p.due <= now;
}

/** Orders due words: difficult first, then most overdue. */
export function dueQueue(progress: Record<string, WordProgress>, now = Date.now()): WordProgress[] {
  return Object.values(progress)
    .filter((p) => p.due <= now)
    .sort((a, b) => {
      const da = statusOf(a) === 'difficult' ? 0 : 1;
      const db = statusOf(b) === 'difficult' ? 0 : 1;
      return da - db || a.due - b.due;
    });
}

export function formatDue(p: WordProgress, now = Date.now()) {
  const diff = p.due - now;
  if (diff <= 0) return 'Şimdi';
  if (diff < 3_600_000) return `${Math.ceil(diff / MIN)} dk`;
  if (diff < DAY) return `${Math.round(diff / 3_600_000)} sa`;
  return `${Math.round(diff / DAY)} gün`;
}
