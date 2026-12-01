/**
 * Word Forest — tree species, growth stages, seasons and environments.
 * Growth is driven entirely by learning activity (see engine.ts).
 */
export type SpeciesId = 'oak' | 'pine' | 'apple' | 'willow' | 'cherry' | 'maple' | 'golden' | 'crystal';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type EnvId = 'meadow' | 'lake' | 'valley';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Tree {
  id: string;
  species: SpeciesId;
  slot: number;
  growth: number;
  plantedAt: number;
}

export interface ForestState {
  trees: Tree[];
  seeds: Partial<Record<SpeciesId, number>>;
  plantProgress: number;          // new words toward the next auto-planted tree
  season: Season | 'auto';
  env: EnvId;
}

export interface Species {
  id: SpeciesId;
  name: string;
  rarity: Rarity;
  desc: string;
  unlock: string;
  fruit: string;
  leaf: Record<Season, [string, string]>;  // [light, dark]
  trunk: string;
  shape: 'round' | 'cone' | 'droop' | 'tall';
}

export const SPECIES: Record<SpeciesId, Species> = {
  oak: {
    id: 'oak', name: 'Meşe', rarity: 'common', desc: 'Güçlü ve sabırlı. Her yeni kelime ile kök salar.',
    unlock: 'Başlangıç ağacı', fruit: '#a8743a', trunk: '#8a5a35', shape: 'round',
    leaf: { spring: ['#8fd16a', '#5aa83c'], summer: ['#6cc04a', '#3e8f2e'], autumn: ['#f2a93b', '#d9682b'], winter: ['#9cbf98', '#628f66'] },
  },
  pine: {
    id: 'pine', name: 'Çam', rarity: 'common', desc: 'Dört mevsim yeşil kalır, tıpkı iyi tekrar edilmiş kelimeler gibi.',
    unlock: '10 kelime öğren', fruit: '#9b6a3c', trunk: '#7a4f2e', shape: 'cone',
    leaf: { spring: ['#4fae6a', '#2f7e4c'], summer: ['#3fa05e', '#276f42'], autumn: ['#4a9a5f', '#2c6b43'], winter: ['#5f9e7c', '#3c7558'] },
  },
  apple: {
    id: 'apple', name: 'Elma', rarity: 'common', desc: 'Ustalaşılan kelimelerle kıpkırmızı meyve verir.',
    unlock: '25 kelime öğren', fruit: '#e8473c', trunk: '#8a5a35', shape: 'round',
    leaf: { spring: ['#a5dc78', '#62b043'], summer: ['#7cc85a', '#4a9a35'], autumn: ['#e9c046', '#c98a2c'], winter: ['#a8c69c', '#6b956a'] },
  },
  willow: {
    id: 'willow', name: 'Söğüt', rarity: 'common', desc: 'Göl kenarında huzurla salınır.',
    unlock: 'Seviye 5', fruit: '#c9d66a', trunk: '#7d6447', shape: 'droop',
    leaf: { spring: ['#b6e08a', '#7ab958'], summer: ['#9ad46e', '#5ea444'], autumn: ['#e3c867', '#b9963c'], winter: ['#b3cfa3', '#7da274'] },
  },
  cherry: {
    id: 'cherry', name: 'Sakura', rarity: 'rare', desc: 'Nadir bir tohum. 3 günlük seri ile kazanılır.',
    unlock: '3 günlük seri tohumu', fruit: '#c7254e', trunk: '#6e4a3a', shape: 'round',
    leaf: { spring: ['#ffc6d9', '#f58fb1'], summer: ['#ffb3cc', '#ee7fa5'], autumn: ['#f7a07a', '#e0704f'], winter: ['#f2c9d8', '#d395ad'] },
  },
  maple: {
    id: 'maple', name: 'Akçaağaç', rarity: 'rare', desc: 'Sonbaharda alev gibi parlar. 7 günlük seri ödülü.',
    unlock: '7 günlük seri tohumu', fruit: '#b5442c', trunk: '#7a4b31', shape: 'round',
    leaf: { spring: ['#9fd36b', '#5ea83a'], summer: ['#7fc354', '#46902f'], autumn: ['#ff7a45', '#d93d2b'], winter: ['#d99a7f', '#b0644a'] },
  },
  golden: {
    id: 'golden', name: 'Altın Ağaç', rarity: 'epic', desc: 'Efsanevi parıltısıyla ormanın kalbi. 14 günlük seri ödülü.',
    unlock: '14 günlük seri tohumu', fruit: '#fff2a8', trunk: '#9a6b2f', shape: 'tall',
    leaf: { spring: ['#ffe27a', '#f2b632'], summer: ['#ffd95c', '#eaa923'], autumn: ['#ffc94a', '#e08f1c'], winter: ['#fff1b8', '#e8c66a'] },
  },
  crystal: {
    id: 'crystal', name: 'Kristal Ağaç', rarity: 'legendary', desc: 'Yalnızca 30 günlük seriyle açılan efsane.',
    unlock: '30 günlük seri tohumu', fruit: '#ffffff', trunk: '#6d7fb0', shape: 'cone',
    leaf: { spring: ['#b9e6ff', '#6fb6f2'], summer: ['#a6dcff', '#5aa6ea'], autumn: ['#c9c2ff', '#8d80ee'], winter: ['#e6f6ff', '#9fd1f5'] },
  },
};

export const RARITY_LABEL: Record<Rarity, string> = { common: 'Yaygın', rare: 'Nadir', epic: 'Destansı', legendary: 'Efsanevi' };
export const RARITY_COLOR: Record<Rarity, string> = { common: '#58b847', rare: '#3fa7d6', epic: '#f2a93b', legendary: '#9b6bd3' };

export const STAGES = [
  { name: 'Tohum', min: 0 },
  { name: 'Filiz', min: 2 },
  { name: 'Fidan', min: 5 },
  { name: 'Genç Ağaç', min: 9 },
  { name: 'Olgun Ağaç', min: 14 },
] as const;
export const MATURE_GROWTH = 14;

export function stageOf(growth: number): number {
  let s = 0;
  STAGES.forEach((st, i) => { if (growth >= st.min) s = i; });
  return s;
}

export const SEASONS: Record<Season, { name: string; emoji: string; sky: [string, string]; ground: [string, string] }> = {
  spring: { name: 'İlkbahar', emoji: '🌸', sky: ['#bfe7ff', '#eaf8ff'], ground: ['#9ed874', '#6cbb4a'] },
  summer: { name: 'Yaz', emoji: '☀️', sky: ['#9fdcff', '#e6f7ff'], ground: ['#8acb5d', '#5aa83c'] },
  autumn: { name: 'Sonbahar', emoji: '🍂', sky: ['#ffd9a8', '#fff2df'], ground: ['#c9c463', '#a5a245'] },
  winter: { name: 'Kış', emoji: '❄️', sky: ['#9fcdf2', '#fdeedd'], ground: ['#f6faf8', '#cfe3dc'] },
};

export function currentSeason(date = new Date()): Season {
  const m = date.getMonth();
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}

export const ENVIRONMENTS: Record<EnvId, { name: string; desc: string; unlockWords: number; emoji: string }> = {
  meadow: { name: 'Çayır', desc: 'Her şeyin başladığı küçük toprak parçası.', unlockWords: 0, emoji: '🌾' },
  lake: { name: 'Göl Kıyısı', desc: 'Berrak bir gölet ve ördekler.', unlockWords: 40, emoji: '🦆' },
  valley: { name: 'Dağ Vadisi', desc: 'Karlı zirvelerin gölgesinde bir vadi.', unlockWords: 100, emoji: '🏔️' },
};

export const WORDS_PER_TREE = 3;
export const FOREST_SLOTS = 30;

/** Species automatically chosen when learning plants a new tree. */
export function unlockedCommon(learnedCount: number, level: number): SpeciesId[] {
  const list: SpeciesId[] = ['oak'];
  if (learnedCount >= 10) list.push('pine');
  if (learnedCount >= 25) list.push('apple');
  if (level >= 5) list.push('willow');
  return list;
}

export function isSpeciesUnlocked(id: SpeciesId, learned: number, level: number, forest: ForestState): boolean {
  if (SPECIES[id].rarity === 'common') return unlockedCommon(learned, level).includes(id);
  return (forest.seeds[id] ?? 0) > 0 || forest.trees.some((t) => t.species === id);
}

export function freeSlot(trees: Tree[]): number {
  const used = new Set(trees.map((t) => t.slot));
  // fill from the centre outward so the forest grows organically
  const order = slotOrder();
  return order.find((s) => !used.has(s)) ?? -1;
}

let _order: number[] | null = null;
export function slotOrder(): number[] {
  if (_order) return _order;
  const cols = 6, rows = 5;
  const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
  const all = Array.from({ length: FOREST_SLOTS }, (_, i) => i);
  _order = all.sort((a, b) => {
    const da = Math.hypot((a % cols) - cx, Math.floor(a / cols) - cy) + ((a * 7) % 5) * 0.05;
    const db = Math.hypot((b % cols) - cx, Math.floor(b / cols) - cy) + ((b * 7) % 5) * 0.05;
    return da - db;
  });
  return _order;
}

/** How many mature trees bear fruit — one per 3 mastered words. */
export function fruitingIds(trees: Tree[], mastered: number): Set<string> {
  const mature = trees.filter((t) => t.growth >= MATURE_GROWTH).sort((a, b) => a.plantedAt - b.plantedAt);
  return new Set(mature.slice(0, Math.floor(mastered / 3)).map((t) => t.id));
}
