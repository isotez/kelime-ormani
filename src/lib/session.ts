/** Builds learning sessions and quiz question sets from the vocabulary + progress. */
import type { CEFR, Word } from '../data/types';
import { dueQueue, statusOf, type WordProgress } from './srs';

export interface SessionFilter { level?: CEFR; category?: string; favorites?: string[]; ids?: string[] }

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function filterWords(words: Word[], f: SessionFilter) {
  return words.filter((w) =>
    (!f.level || w.level === f.level) &&
    (!f.category || w.category === f.category) &&
    (!f.favorites || f.favorites.includes(w.id)) &&
    (!f.ids || f.ids.includes(w.id)));
}

/** Due reviews first (difficult words lead), then fresh words in pack order. */
export function buildLearnSession(words: Word[], progress: Record<string, WordProgress>, f: SessionFilter, size = 10, newLimit = 6) {
  const pool = filterWords(words, f);
  const byId = new Map(pool.map((w) => [w.id, w]));
  const due = dueQueue(progress).map((p) => byId.get(p.id)).filter(Boolean) as Word[];
  const fresh = pool.filter((w) => !progress[w.id]).slice(0, newLimit);
  const out = [...due.slice(0, Math.max(size - fresh.length, size - newLimit)), ...fresh].slice(0, size);
  if (out.length < Math.min(size, 4)) {
    // nothing due & nothing new: practice the weakest known words
    const weakest = pool.filter((w) => progress[w.id] && !out.includes(w))
      .sort((a, b) => weight(progress[b.id]) - weight(progress[a.id]));
    out.push(...weakest.slice(0, size - out.length));
  }
  return out;
}

export function buildReviewSession(words: Word[], progress: Record<string, WordProgress>, size = 15) {
  const byId = new Map(words.map((w) => [w.id, w]));
  return dueQueue(progress).slice(0, size).map((p) => byId.get(p.id)).filter(Boolean) as Word[];
}

const weight = (p: WordProgress) => {
  const st = statusOf(p);
  return (st === 'difficult' ? 10 : st === 'learning' ? 5 : st === 'review' ? 2 : 0) + p.wrong - p.correct * 0.2;
};

export type QuizKind = 'en-tr' | 'tr-en' | 'listening' | 'typing' | 'matching' | 'speed';

export interface ChoiceQuestion { word: Word; options: Word[] }

/** Prefers words already met (so quizzes reinforce learning), weakest first, padded with level words. */
export function quizPool(words: Word[], progress: Record<string, WordProgress>, n: number, f: SessionFilter = {}) {
  const pool = filterWords(words, f);
  const known = shuffle(pool.filter((w) => progress[w.id]))
    .sort((a, b) => weight(progress[b.id]) - weight(progress[a.id]));
  const picked = known.slice(0, n);
  if (picked.length < n) picked.push(...shuffle(pool.filter((w) => !progress[w.id])).slice(0, n - picked.length));
  return shuffle(picked);
}

export function buildChoiceQuestions(targets: Word[], all: Word[], options = 4): ChoiceQuestion[] {
  return targets.map((word) => {
    const sameLevel = all.filter((w) => w.id !== word.id && w.tr !== word.tr && w.en !== word.en);
    const samePos = shuffle(sameLevel.filter((w) => w.pos === word.pos && w.level === word.level));
    const rest = shuffle(sameLevel.filter((w) => !samePos.includes(w)));
    const distractors = [...samePos, ...rest].slice(0, options - 1);
    return { word, options: shuffle([word, ...distractors]) };
  });
}

/** Lenient answer check for typing: case, punctuation and extra spaces ignored; one typo allowed for longer words. */
export function checkTyped(input: string, answer: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
  const a = norm(input), b = norm(answer);
  if (a === b) return 'exact' as const;
  if (b.length >= 5 && levenshtein(a, b) === 1) return 'close' as const;
  return 'wrong' as const;
}

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
