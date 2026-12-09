/** A CEFR level, 'TOP' for the "1000 Kelime" deck, or 'MY' for the user's own decks. */
export type CEFR = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'TOP' | 'MY';

/** 'other' = word type unknown (imported decks); the UI hides its label. */
export type POS = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'pronoun' | 'conjunction' | 'phrase' | 'other';

export interface Word {
  id: string;
  en: string;
  tr: string;
  pos: POS;
  phonetic: string;
  example: string;
  exampleTr: string;
  level: CEFR;
  category: string;
  emoji: string;
  custom?: boolean;
}

export interface Pack {
  level: CEFR;
  category: string;
  emoji: string;
  words: Word[];
}

export const POS_LABEL: Record<POS, string> = {
  noun: 'isim',
  verb: 'fiil',
  adjective: 'sıfat',
  adverb: 'zarf',
  preposition: 'edat',
  pronoun: 'zamir',
  conjunction: 'bağlaç',
  phrase: 'kalıp',
  other: '',
};

/** `short` is what badges show; the "1000 Kelime" deck isn't a CEFR level so it gets its own. */
export const LEVEL_INFO: Record<CEFR, { name: string; color: string; short: string }> = {
  A1: { name: 'Başlangıç', color: '#58b847', short: 'A1' },
  A2: { name: 'Temel', color: '#3fa7d6', short: 'A2' },
  B1: { name: 'Orta', color: '#f2a93b', short: 'B1' },
  B2: { name: 'Orta Üstü', color: '#ef7d57', short: 'B2' },
  C1: { name: 'İleri', color: '#9b6bd3', short: 'C1' },
  TOP: { name: '1000 Kelime', color: '#1f9e8f', short: '1000' },
  MY: { name: 'Destelerim', color: '#e0673a', short: 'Deste' },
};

/** "fiil · İş İngilizcesi" style tag (word type · deck); skips the parts a word doesn't have. */
export const wordTag = (w: { pos: POS; category: string }) =>
  [POS_LABEL[w.pos], w.category].filter(Boolean).join(' · ');
