/** XP, levels, streak rewards, daily missions and achievements — pure definitions. */
import type { SpeciesId } from './forest';

export const XP = {
  newWord: 10,
  reviewCorrect: 5,
  reviewWrong: 1,
  quizCorrect: 4,
  quizComplete: 20,
  quizPerfect: 15,
};

/** XP needed to go from level L to L+1. */
export const xpToNext = (level: number) => 100 + (level - 1) * 60;

export function levelFromXp(xp: number) {
  let level = 1;
  let rest = xp;
  while (rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level += 1;
  }
  return { level, into: rest, need: xpToNext(level), pct: rest / xpToNext(level) };
}

// ─── Streak ────────────────────────────────────────────────────────────────
export interface StreakReward { days: number; leaves: number; seed?: SpeciesId; label: string }
export const STREAK_REWARDS: StreakReward[] = [
  { days: 3, leaves: 30, seed: 'cherry', label: 'Sakura tohumu' },
  { days: 7, leaves: 70, seed: 'maple', label: 'Akçaağaç tohumu' },
  { days: 14, leaves: 140, seed: 'golden', label: 'Altın tohum' },
  { days: 30, leaves: 300, seed: 'crystal', label: 'Kristal tohum' },
  { days: 60, leaves: 600, seed: 'golden', label: 'Altın tohum' },
  { days: 100, leaves: 1000, seed: 'crystal', label: 'Kristal tohum' },
];
export const FREEZE_PRICE = 200;

// ─── Daily stats & missions ───────────────────────────────────────────────
export interface DayStats {
  xp: number;
  newWords: number;
  reviews: number;
  correct: number;
  answers: number;
  quizzes: number;
  perfect: number;
  listening: number;
  matching: number;
  typing: number;
  claimed: string[];
  goalClaimed: boolean;
}
export const emptyDay = (): DayStats => ({
  xp: 0, newWords: 0, reviews: 0, correct: 0, answers: 0, quizzes: 0, perfect: 0,
  listening: 0, matching: 0, typing: 0, claimed: [], goalClaimed: false,
});

export interface Mission { id: string; title: string; icon: string; target: number; stat: keyof DayStats; xp: number; leaves: number }

const MISSION_POOL: Mission[] = [
  { id: 'new5', title: '5 yeni kelime öğren', icon: '🌱', target: 5, stat: 'newWords', xp: 20, leaves: 10 },
  { id: 'new10', title: '10 yeni kelime öğren', icon: '🌿', target: 10, stat: 'newWords', xp: 35, leaves: 20 },
  { id: 'rev10', title: '10 kelime tekrar et', icon: '🔁', target: 10, stat: 'reviews', xp: 25, leaves: 15 },
  { id: 'quiz1', title: '1 quiz tamamla', icon: '🎯', target: 1, stat: 'quizzes', xp: 20, leaves: 10 },
  { id: 'quiz2', title: '2 quiz tamamla', icon: '🏁', target: 2, stat: 'quizzes', xp: 35, leaves: 20 },
  { id: 'cor15', title: '15 doğru cevap ver', icon: '✅', target: 15, stat: 'correct', xp: 25, leaves: 15 },
  { id: 'xp60', title: '60 XP kazan', icon: '⚡', target: 60, stat: 'xp', xp: 20, leaves: 15 },
  { id: 'listen1', title: 'Bir dinleme alıştırması yap', icon: '🎧', target: 1, stat: 'listening', xp: 20, leaves: 10 },
  { id: 'match1', title: 'Bir eşleştirme oyunu bitir', icon: '🧩', target: 1, stat: 'matching', xp: 20, leaves: 10 },
  { id: 'type1', title: 'Bir yazma alıştırması yap', icon: '⌨️', target: 1, stat: 'typing', xp: 20, leaves: 10 },
  { id: 'perfect1', title: 'Hatasız bir quiz bitir', icon: '💯', target: 1, stat: 'perfect', xp: 40, leaves: 25 },
];

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Three deterministic missions per calendar day. */
export function missionsFor(dayKey: string): Mission[] {
  const pool = [...MISSION_POOL];
  const out: Mission[] = [];
  let seed = hash(dayKey);
  // always one learning mission so the day starts with growth
  const learn = pool.filter((m) => m.stat === 'newWords');
  out.push(learn[seed % learn.length]);
  const rest = pool.filter((m) => m.stat !== 'newWords');
  while (out.length < 3) {
    seed = hash(String(seed));
    const pick = rest.splice(seed % rest.length, 1)[0];
    if (!out.some((m) => m.stat === pick.stat)) out.push(pick);
  }
  return out;
}

export const GOAL_OPTIONS = [
  { value: 5, label: 'Rahat', desc: 'Günde 5 kelime' },
  { value: 10, label: 'Normal', desc: 'Günde 10 kelime' },
  { value: 20, label: 'Ciddi', desc: 'Günde 20 kelime' },
  { value: 30, label: 'Yoğun', desc: 'Günde 30 kelime' },
];
export const GOAL_REWARD = { xp: 30, leaves: 20 };

// ─── Achievements ─────────────────────────────────────────────────────────
export interface AchievementCtx {
  learned: number;
  mastered: number;
  streakBest: number;
  quizzes: number;
  perfectQuizzes: number;
  level: number;
  trees: number;
  fruits: number;
  favorites: number;
  customWords: number;
  completedLevels: number;
  rareTrees: number;
}

export interface Achievement {
  id: string; title: string; desc: string; icon: string; color: string;
  value: (c: AchievementCtx) => number; target: number; reward: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-word', title: 'İlk Adım', desc: 'İlk kelimeni öğren', icon: '🌱', color: '#8fd16a', value: (c) => c.learned, target: 1, reward: 10 },
  { id: 'words-25', title: 'Kelime Avcısı', desc: '25 kelime öğren', icon: '🔎', color: '#58b847', value: (c) => c.learned, target: 25, reward: 25 },
  { id: 'words-100', title: 'Yüzler Kulübü', desc: 'İlk 100 kelimeni öğren', icon: '📚', color: '#3fa7d6', value: (c) => c.learned, target: 100, reward: 100 },
  { id: 'mastered-50', title: 'Usta Çırak', desc: '50 kelimede ustalaş', icon: '🎖️', color: '#f2a93b', value: (c) => c.mastered, target: 50, reward: 80 },
  { id: 'mastered-500', title: 'Kelime Ustası', desc: '500 kelimede ustalaş', icon: '👑', color: '#9b6bd3', value: (c) => c.mastered, target: 500, reward: 500 },
  { id: 'streak-3', title: 'Isınma Turu', desc: '3 gün üst üste çalış', icon: '🔥', color: '#ff8a3d', value: (c) => c.streakBest, target: 3, reward: 20 },
  { id: 'streak-7', title: 'Bir Haftalık Ateş', desc: '7 gün üst üste çalış', icon: '🔥', color: '#ef6b3b', value: (c) => c.streakBest, target: 7, reward: 50 },
  { id: 'streak-30', title: 'Sönmeyen Alev', desc: '30 gün üst üste çalış', icon: '☄️', color: '#d9452b', value: (c) => c.streakBest, target: 30, reward: 200 },
  { id: 'quiz-1', title: 'İlk Sınav', desc: 'İlk quizini tamamla', icon: '🎯', color: '#3fa7d6', value: (c) => c.quizzes, target: 1, reward: 10 },
  { id: 'quiz-50', title: 'Quiz Maratoncusu', desc: '50 quiz tamamla', icon: '🏆', color: '#f2a93b', value: (c) => c.quizzes, target: 50, reward: 150 },
  { id: 'perfect-5', title: 'Kusursuz', desc: '5 hatasız quiz', icon: '💯', color: '#ef6b5b', value: (c) => c.perfectQuizzes, target: 5, reward: 60 },
  { id: 'level-a1', title: 'Deste Tamam!', desc: 'Bir destenin tüm kelimelerini öğren', icon: '🏅', color: '#58b847', value: (c) => c.completedLevels, target: 1, reward: 150 },
  { id: 'level-5', title: 'Yükselen Yıldız', desc: 'Seviye 5\'e ulaş', icon: '⭐', color: '#f5c518', value: (c) => c.level, target: 5, reward: 40 },
  { id: 'level-10', title: 'Parlayan Yıldız', desc: 'Seviye 10\'a ulaş', icon: '🌟', color: '#f2a93b', value: (c) => c.level, target: 10, reward: 100 },
  { id: 'tree-1', title: 'Bahçıvan', desc: 'İlk ağacını dik', icon: '🌳', color: '#58b847', value: (c) => c.trees, target: 1, reward: 10 },
  { id: 'tree-10', title: 'Koru', desc: '10 ağaçlık bir koru büyüt', icon: '🌲', color: '#3e8f2e', value: (c) => c.trees, target: 10, reward: 60 },
  { id: 'fruit-1', title: 'İlk Hasat', desc: 'Bir ağacın meyve versin', icon: '🍎', color: '#e8473c', value: (c) => c.fruits, target: 1, reward: 30 },
  { id: 'rare-1', title: 'Koleksiyoncu', desc: 'Nadir bir ağaç dik', icon: '🌸', color: '#f58fb1', value: (c) => c.rareTrees, target: 1, reward: 40 },
  { id: 'fav-5', title: 'Favorilerim', desc: '5 kelimeyi favorile', icon: '💛', color: '#f5c518', value: (c) => c.favorites, target: 5, reward: 15 },
  { id: 'custom-1', title: 'Kendi Sözlüğüm', desc: 'Kendi kelimeni ekle', icon: '✏️', color: '#9b6bd3', value: (c) => c.customWords, target: 1, reward: 15 },
];
