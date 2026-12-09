/**
 * The game engine: the whole persisted app state and pure transitions over it.
 * UI components call these through the store; nothing here touches React or storage.
 */
import { BUILTIN_WORDS } from '../data/vocabulary';
import type { Word } from '../data/types';
import type { ImportWord } from './importer';
import { schedule, statusOf, type Grade, type WordProgress } from './srs';
import {
  ACHIEVEMENTS, emptyDay, FREEZE_PRICE, GOAL_REWARD, levelFromXp, missionsFor, STREAK_REWARDS, XP,
  type AchievementCtx, type DayStats,
} from './gamification';
import {
  FOREST_SLOTS, freeSlot, fruitingIds, MATURE_GROWTH, SPECIES, unlockedCommon, WORDS_PER_TREE,
  type EnvId, type ForestState, type Season, type SpeciesId,
} from './forest';

export type GameEvent =
  | { kind: 'levelup'; level: number }
  | { kind: 'achievement'; id: string }
  | { kind: 'streak'; days: number }
  | { kind: 'tree'; species: SpeciesId }
  | { kind: 'seed'; species: SpeciesId; from: string }
  | { kind: 'goal' };

export interface AppState {
  version: 1;
  name: string;
  onboarded: boolean;
  dailyGoal: number;
  xp: number;
  leaves: number;
  progress: Record<string, WordProgress>;
  favorites: string[];
  customWords: Word[];
  /** The user's own decks. Their words live in customWords with level 'MY' and category = deck name. */
  decks: UserDeck[];
  streak: { count: number; best: number; lastDay: string | null; freezes: number; rewarded: number[] };
  days: Record<string, DayStats>;
  totals: { quizzes: number; perfect: number; answers: number; correct: number };
  achievements: Record<string, number>;
  forest: ForestState;
  settings: { sound: boolean; autoplay: boolean };
  events: GameEvent[];
}

export interface UserDeck { name: string; emoji: string; createdAt: number }

export const initialState = (): AppState => ({
  version: 1,
  name: 'Öğrenci',
  onboarded: false,
  dailyGoal: 10,
  xp: 0,
  leaves: 50,
  progress: {},
  favorites: [],
  customWords: [],
  decks: [],
  streak: { count: 0, best: 0, lastDay: null, freezes: 0, rewarded: [] },
  days: {},
  totals: { quizzes: 0, perfect: 0, answers: 0, correct: 0 },
  achievements: {},
  forest: { trees: [], seeds: {}, plantProgress: 0, season: 'auto', env: 'meadow' },
  settings: { sound: true, autoplay: true },
  events: [],
});

// ─── Date helpers ─────────────────────────────────────────────────────────
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
};

// ─── Selectors ────────────────────────────────────────────────────────────
export const allWords = (s: AppState): Word[] => [...BUILTIN_WORDS, ...s.customWords];
export const today = (s: AppState): DayStats => s.days[dayKey()] ?? emptyDay();
export const learnedCount = (s: AppState) => Object.keys(s.progress).length;
export const masteredCount = (s: AppState) =>
  Object.values(s.progress).filter((p) => statusOf(p) === 'mastered').length;
export const level = (s: AppState) => levelFromXp(s.xp);

/** Streak as displayed: drops to 0 once a full day has been missed. */
export function liveStreak(s: AppState) {
  const t = dayKey();
  if (!s.streak.lastDay) return 0;
  if (s.streak.lastDay === t || s.streak.lastDay === addDays(t, -1)) return s.streak.count;
  return s.streak.freezes > 0 && s.streak.lastDay === addDays(t, -2) ? s.streak.count : 0;
}

function countOf(s: AppState, list: Word[]) {
  const learned = list.filter((w) => s.progress[w.id]).length;
  const mastered = list.filter((w) => statusOf(s.progress[w.id]) === 'mastered').length;
  return { total: list.length, learned, mastered, remaining: list.length - learned, pct: list.length ? learned / list.length : 0 };
}

/** Progress per deck, in the order the decks were created. */
export function deckStats(s: AppState) {
  const words = allWords(s);
  return s.decks.map((d) => ({ ...d, ...countOf(s, words.filter((w) => w.category === d.name)) }));
}

/** Totals across all decks. */
export const overallStats = (s: AppState) => countOf(s, allWords(s));

/**
 * Brings older saves up to date: every custom word belongs to a deck (level 'MY'),
 * every category has a deck entry, and progress/favorites for words that no longer
 * exist (the removed built-in packs) are dropped so counts stay honest.
 */
export function migrate(s: AppState): AppState {
  const customWords = s.customWords.map((w) => (w.level === MY_LEVEL ? w : { ...w, level: MY_LEVEL, category: w.category || 'Kelimelerim' }));
  const decks = [...s.decks];
  for (const w of customWords) {
    if (!decks.some((d) => d.name === w.category)) decks.push({ name: w.category, emoji: '📒', createdAt: Date.now() });
  }
  const ids = new Set(customWords.map((w) => w.id));
  const progress = Object.fromEntries(Object.entries(s.progress).filter(([id]) => ids.has(id)));
  return { ...s, customWords, decks, progress, favorites: s.favorites.filter((f) => ids.has(f)) };
}

function achievementCtx(s: AppState): AchievementCtx {
  return {
    learned: learnedCount(s),
    mastered: masteredCount(s),
    streakBest: s.streak.best,
    quizzes: s.totals.quizzes,
    perfectQuizzes: s.totals.perfect,
    level: level(s).level,
    trees: s.forest.trees.length,
    fruits: fruitingIds(s.forest.trees, masteredCount(s)).size,
    favorites: s.favorites.length,
    customWords: s.customWords.length,
    completedLevels: deckStats(s).filter((d) => d.total > 0 && d.remaining === 0).length,
    rareTrees: s.forest.trees.filter((t) => SPECIES[t.species].rarity !== 'common').length,
  };
}
export const achievementProgress = (s: AppState) => {
  const ctx = achievementCtx(s);
  return ACHIEVEMENTS.map((a) => ({ ...a, current: Math.min(a.value(ctx), a.target), unlockedAt: s.achievements[a.id] }));
};

// ─── Internal mutators (operate on a draft copy) ─────────────────────────
function touchDay(s: AppState, patch: Partial<Record<keyof DayStats, number>>) {
  const k = dayKey();
  const d = { ...(s.days[k] ?? emptyDay()) };
  for (const [key, v] of Object.entries(patch)) (d as any)[key] = ((d as any)[key] ?? 0) + (v ?? 0);
  s.days = { ...s.days, [k]: d };
}

function gainXp(s: AppState, amount: number) {
  const before = levelFromXp(s.xp).level;
  s.xp += amount;
  touchDay(s, { xp: amount });
  const after = levelFromXp(s.xp).level;
  if (after > before) s.events.push({ kind: 'levelup', level: after });
}

function giveSeed(s: AppState, species: SpeciesId, from: string) {
  s.forest = { ...s.forest, seeds: { ...s.forest.seeds, [species]: (s.forest.seeds[species] ?? 0) + 1 } };
  s.events.push({ kind: 'seed', species, from });
}

function markActive(s: AppState) {
  const t = dayKey();
  const st = { ...s.streak };
  if (st.lastDay === t) return;
  if (st.lastDay === addDays(t, -1)) st.count += 1;
  else if (st.lastDay === addDays(t, -2) && st.freezes > 0 && st.count > 0) { st.freezes -= 1; st.count += 1; }
  else st.count = 1;
  st.lastDay = t;
  st.best = Math.max(st.best, st.count);
  s.streak = st;
  s.events.push({ kind: 'streak', days: st.count });
  for (const r of STREAK_REWARDS) {
    if (st.count >= r.days && !st.rewarded.includes(r.days)) {
      s.streak = { ...s.streak, rewarded: [...s.streak.rewarded, r.days] };
      s.leaves += r.leaves;
      if (r.seed) giveSeed(s, r.seed, `${r.days} günlük seri`);
    }
  }
}

function growForest(s: AppState, isNew: boolean) {
  const f: ForestState = { ...s.forest, trees: s.forest.trees.map((t) => ({ ...t })) };
  if (isNew) {
    // a new word strengthens the newest sapling and moves us toward a new tree
    f.plantProgress += 1;
    if (f.plantProgress >= WORDS_PER_TREE || f.trees.length === 0) {
      f.plantProgress = 0;
      const slot = freeSlot(f.trees);
      if (slot >= 0 && f.trees.length < FOREST_SLOTS) {
        const pool = unlockedCommon(learnedCount(s), level(s).level);
        const species = pool[(f.trees.length * 7 + slot) % pool.length];
        f.trees.push({ id: `t${Date.now()}${slot}`, species, slot, growth: 0, plantedAt: Date.now() });
        s.events.push({ kind: 'tree', species });
      } else {
        s.leaves += 5; // forest full: learning still pays
      }
    }
  }
  // every activity waters the youngest growing tree
  const growing = f.trees.filter((t) => t.growth < MATURE_GROWTH).sort((a, b) => a.growth - b.growth);
  if (growing[0]) growing[0].growth += 1;
  s.forest = f;
}

function checkAchievements(s: AppState) {
  const ctx = achievementCtx(s);
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements[a.id] && a.value(ctx) >= a.target) {
      s.achievements = { ...s.achievements, [a.id]: Date.now() };
      s.leaves += a.reward;
      s.events.push({ kind: 'achievement', id: a.id });
    }
  }
}

function checkGoal(s: AppState) {
  const d = today(s);
  if (!d.goalClaimed && d.newWords + d.reviews >= s.dailyGoal) {
    s.days = { ...s.days, [dayKey()]: { ...d, goalClaimed: true } };
    s.leaves += GOAL_REWARD.leaves;
    gainXp(s, GOAL_REWARD.xp);
    s.events.push({ kind: 'goal' });
  }
}

function produce(s: AppState, fn: (d: AppState) => void): AppState {
  const d: AppState = { ...s, events: [...s.events] };
  fn(d);
  return d;
}

// ─── Public actions ───────────────────────────────────────────────────────
export type ActivityKind = 'flashcard' | 'choice' | 'listening' | 'typing' | 'matching';

export function answerWord(s: AppState, wordId: string, grade: Grade): AppState {
  return produce(s, (d) => {
    const prev = d.progress[wordId];
    const isNew = !prev;
    d.progress = { ...d.progress, [wordId]: schedule(prev, wordId, grade) };
    const ok = grade !== 'again';
    d.totals = { ...d.totals, answers: d.totals.answers + 1, correct: d.totals.correct + (ok ? 1 : 0) };
    touchDay(d, { answers: 1, correct: ok ? 1 : 0, newWords: isNew ? 1 : 0, reviews: isNew ? 0 : 1 });
    gainXp(d, isNew ? XP.newWord : ok ? XP.reviewCorrect : XP.reviewWrong);
    markActive(d);
    growForest(d, isNew);
    checkGoal(d);
    checkAchievements(d);
  });
}

export function completeQuiz(s: AppState, kind: ActivityKind, correct: number, total: number): AppState {
  return produce(s, (d) => {
    const perfect = total > 0 && correct === total;
    d.totals = { ...d.totals, quizzes: d.totals.quizzes + 1, perfect: d.totals.perfect + (perfect ? 1 : 0) };
    touchDay(d, {
      quizzes: 1, perfect: perfect ? 1 : 0,
      listening: kind === 'listening' ? 1 : 0, matching: kind === 'matching' ? 1 : 0, typing: kind === 'typing' ? 1 : 0,
    });
    gainXp(d, XP.quizComplete + correct * XP.quizCorrect + (perfect ? XP.quizPerfect : 0));
    markActive(d);
    checkAchievements(d);
  });
}

export function claimMission(s: AppState, missionId: string): AppState {
  const m = missionsFor(dayKey()).find((x) => x.id === missionId);
  const d0 = today(s);
  if (!m || d0.claimed.includes(m.id) || (d0[m.stat] as number) < m.target) return s;
  return produce(s, (d) => {
    const day = today(d);
    d.days = { ...d.days, [dayKey()]: { ...day, claimed: [...day.claimed, m.id] } };
    d.leaves += m.leaves;
    gainXp(d, m.xp);
    checkAchievements(d);
  });
}

export const toggleFavorite = (s: AppState, id: string): AppState =>
  produce(s, (d) => {
    d.favorites = d.favorites.includes(id) ? d.favorites.filter((x) => x !== id) : [...d.favorites, id];
    checkAchievements(d);
  });

export const addCustomWord = (s: AppState, w: Omit<Word, 'id' | 'custom'>): AppState =>
  produce(s, (d) => {
    d.customWords = [...d.customWords, { ...w, id: `custom-${Date.now()}`, custom: true }];
    checkAchievements(d);
  });

export const deleteCustomWord = (s: AppState, id: string): AppState =>
  produce(s, (d) => {
    d.customWords = d.customWords.filter((w) => w.id !== id);
    const { [id]: _removed, ...rest } = d.progress;
    d.progress = rest;
    d.favorites = d.favorites.filter((f) => f !== id);
  });

// ─── User decks ───────────────────────────────────────────────────────────
export const MY_LEVEL = 'MY' as const;

/**
 * Reads pasted word lists, one pair per line: "apple - elma", "apple = elma",
 * "apple: elma", "apple;elma", "apple, elma" or tab-separated (spreadsheet copy).
 */
export function parseWordList(text: string): { en: string; tr: string }[] {
  const out: { en: string; tr: string }[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^\s*\d+[.)]\s*/, '').trim(); // drop "1." / "2)" numbering
    if (!line) continue;
    const m = line.match(/^(.+?)\s*(?:\t|=|:|;|\s[-–—]\s|,)\s*(.+)$/);
    if (!m) continue;
    const en = m[1].trim(), tr = m[2].trim();
    if (!en || !tr || seen.has(en.toLowerCase())) continue;
    seen.add(en.toLowerCase());
    out.push({ en, tr });
  }
  return out;
}

function deckWord(deck: string, w: ImportWord, i: number): Word {
  return {
    id: `custom-${Date.now()}-${i}`, en: w.en, tr: w.tr, pos: w.pos ?? (/m[ae]k$/.test(w.tr) ? 'verb' : 'other'),
    phonetic: '', example: w.example ?? '', exampleTr: w.exampleTr ?? '', emoji: '', level: MY_LEVEL, category: deck, custom: true,
  };
}

export function createDeck(s: AppState, name: string, emoji: string, words: ImportWord[]): AppState {
  const n = name.trim();
  if (!n || s.decks.some((d) => d.name.toLowerCase() === n.toLowerCase())) return s;
  return produce(s, (d) => {
    d.decks = [...d.decks, { name: n, emoji: emoji || '📒', createdAt: Date.now() }];
    d.customWords = [...d.customWords, ...words.map((w, i) => deckWord(n, w, i))];
    checkAchievements(d);
  });
}

/** Adds words to an existing deck, skipping ones already in it. */
export function addToDeck(s: AppState, deck: string, words: ImportWord[]): AppState {
  const have = new Set(s.customWords.filter((w) => w.category === deck).map((w) => w.en.toLowerCase()));
  const fresh = words.filter((w) => !have.has(w.en.toLowerCase()));
  if (!fresh.length) return s;
  return produce(s, (d) => {
    d.customWords = [...d.customWords, ...fresh.map((w, i) => deckWord(deck, w, i))];
    checkAchievements(d);
  });
}

export function deleteDeck(s: AppState, deck: string): AppState {
  const ids = new Set(s.customWords.filter((w) => w.level === MY_LEVEL && w.category === deck).map((w) => w.id));
  return produce(s, (d) => {
    d.decks = d.decks.filter((x) => x.name !== deck);
    d.customWords = d.customWords.filter((w) => !ids.has(w.id));
    d.progress = Object.fromEntries(Object.entries(d.progress).filter(([id]) => !ids.has(id)));
    d.favorites = d.favorites.filter((f) => !ids.has(f));
  });
}

export function plantSeed(s: AppState, species: SpeciesId): AppState {
  if ((s.forest.seeds[species] ?? 0) <= 0) return s;
  const slot = freeSlot(s.forest.trees);
  if (slot < 0) return s;
  return produce(s, (d) => {
    d.forest = {
      ...d.forest,
      seeds: { ...d.forest.seeds, [species]: (d.forest.seeds[species] ?? 1) - 1 },
      trees: [...d.forest.trees, { id: `t${Date.now()}`, species, slot, growth: 2, plantedAt: Date.now() }],
    };
    d.events.push({ kind: 'tree', species });
    checkAchievements(d);
  });
}

export function buyFreeze(s: AppState): AppState {
  if (s.leaves < FREEZE_PRICE || s.streak.freezes >= 2) return s;
  return produce(s, (d) => { d.leaves -= FREEZE_PRICE; d.streak = { ...d.streak, freezes: d.streak.freezes + 1 }; });
}

export const setSeason = (s: AppState, season: Season | 'auto'): AppState => ({ ...s, forest: { ...s.forest, season } });
export const setEnv = (s: AppState, env: EnvId): AppState => ({ ...s, forest: { ...s.forest, env } });
export const setGoal = (s: AppState, goal: number): AppState => ({ ...s, dailyGoal: goal });
export const setName = (s: AppState, name: string): AppState => ({ ...s, name: name.trim() || 'Öğrenci' });
export const finishOnboarding = (s: AppState, name: string, goal: number): AppState =>
  ({ ...s, name: name.trim() || 'Öğrenci', dailyGoal: goal, onboarded: true });
export const shiftEvent = (s: AppState): AppState => ({ ...s, events: s.events.slice(1) });
export const setSetting = (s: AppState, key: keyof AppState['settings'], v: boolean): AppState =>
  ({ ...s, settings: { ...s.settings, [key]: v } });

/** Recent 7 days, oldest first, for charts. */
export function lastDays(s: AppState, n = 7) {
  const t = dayKey();
  return Array.from({ length: n }, (_, i) => {
    const k = addDays(t, i - (n - 1));
    const [y, m, dd] = k.split('-').map(Number);
    const label = new Date(y, m - 1, dd).toLocaleDateString('tr-TR', { weekday: 'short' });
    return { key: k, label, stats: s.days[k] ?? emptyDay() };
  });
}
