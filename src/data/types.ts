export type CEFR = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type POS = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'pronoun' | 'phrase';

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
  phrase: 'kalıp',
};

export const LEVEL_INFO: Record<CEFR, { name: string; color: string }> = {
  A1: { name: 'Başlangıç', color: '#58b847' },
  A2: { name: 'Temel', color: '#3fa7d6' },
  B1: { name: 'Orta', color: '#f2a93b' },
  B2: { name: 'Orta Üstü', color: '#ef7d57' },
  C1: { name: 'İleri', color: '#9b6bd3' },
};
