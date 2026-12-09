/**
 * Turns a dropped or picked file into words for a deck. Supported:
 *  - "Kelime defteri" exports (JSON with `tur: "...kelime-defteri"` and a `k` map of entries)
 *  - JSON arrays of objects ({en,tr} / {word,meaning} / {english,turkish} …) or a plain {"apple":"elma"} map
 *  - CSV / TSV / TXT lists, one pair per line (same rules as pasting)
 * Pure functions: no React, no storage.
 */
import type { POS } from '../data/types';
import { parseWordList } from './engine';

export interface ImportWord { en: string; tr: string; pos?: POS; example?: string; exampleTr?: string }
export interface ImportResult { words: ImportWord[]; suggestedName?: string; error?: string }

/** Turkish word-type labels used by notebook exports → our word types. */
const TYPE_MAP: Record<string, POS> = {
  isim: 'noun', fiil: 'verb', sıfat: 'adjective', zarf: 'adverb', edat: 'preposition', zamir: 'pronoun',
  bağlaç: 'conjunction', kalıp: 'phrase', 'öbek fiil': 'phrase', deyim: 'phrase', ifade: 'phrase',
  noun: 'noun', verb: 'verb', adjective: 'adjective', adverb: 'adverb', preposition: 'preposition',
  pronoun: 'pronoun', conjunction: 'conjunction', phrase: 'phrase', 'phrasal verb': 'phrase', idiom: 'phrase',
};

const guessPos = (tr: string): POS => (/m[ae]k$/.test(tr) ? 'verb' : 'other');
const toPos = (t: unknown, tr: string): POS => (typeof t === 'string' && TYPE_MAP[t.trim().toLowerCase()]) || guessPos(tr);
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const pick = (o: Record<string, unknown>, keys: string[]) => {
  for (const k of keys) { const v = str(o[k]); if (v) return v; }
  return '';
};

const EN_KEYS = ['en', 'english', 'word', 'w', 'term', 'front', 'ingilizce', 'kelime'];
const TR_KEYS = ['tr', 'turkish', 'meaning', 'translation', 'back', 'definition', 'turkce', 'türkçe', 'anlam'];
const EX_KEYS = ['ex', 'example', 'sentence', 'ornek', 'örnek'];
const EXTR_KEYS = ['exTr', 'exampleTr', 'example_tr', 'ornekTr', 'translationExample'];
const POS_KEYS = ['t', 'pos', 'type', 'tur', 'tür', 'partOfSpeech'];

function fromObject(o: Record<string, unknown>): ImportWord | null {
  const en = pick(o, EN_KEYS);
  const tr = pick(o, TR_KEYS);
  if (!en || !tr) return null;
  return { en, tr, pos: toPos(pick(o, POS_KEYS), tr), example: pick(o, EX_KEYS), exampleTr: pick(o, EXTR_KEYS) };
}

function dedupe(words: ImportWord[]) {
  const seen = new Set<string>();
  return words.filter((w) => { const k = w.en.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}

function fromJson(data: unknown): ImportResult {
  // Kelime defteri export: { tur: "...kelime-defteri", k: { "<key>": { w, tr, t, ex, src: { title } } } }
  if (data && typeof data === 'object' && !Array.isArray(data) && 'k' in data && typeof (data as { k: unknown }).k === 'object') {
    const entries = Object.values((data as { k: Record<string, Record<string, unknown>> }).k ?? {});
    const words = entries.map(fromObject).filter(Boolean) as ImportWord[];
    const titles = [...new Set(entries.map((e) => str((e.src as Record<string, unknown> | undefined)?.title)).filter(Boolean))];
    return { words: dedupe(words), suggestedName: titles.length === 1 ? titles[0] : 'Kelime Defterim' };
  }
  if (Array.isArray(data)) {
    const words = data.map((x) => {
      if (Array.isArray(x) && x.length >= 2) return { en: str(x[0]), tr: str(x[1]), pos: guessPos(str(x[1])) };
      return x && typeof x === 'object' ? fromObject(x as Record<string, unknown>) : null;
    }).filter((w): w is ImportWord => !!w && !!w.en && !!w.tr);
    return { words: dedupe(words) };
  }
  if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>;
    // { words: [...] } / { cards: [...] } wrappers
    const inner = ['words', 'cards', 'items', 'kelimeler'].map((k) => o[k]).find(Array.isArray);
    if (inner) return fromJson(inner);
    // plain map { "apple": "elma" }
    const words = Object.entries(o).filter(([, v]) => typeof v === 'string').map(([en, tr]) => ({ en: en.trim(), tr: str(tr), pos: guessPos(str(tr)) }));
    return { words: dedupe(words.filter((w) => w.en && w.tr)) };
  }
  return { words: [] };
}

export function parseImport(fileName: string, text: string): ImportResult {
  const name = fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const trimmed = text.replace(/^﻿/, '').trim();
  let result: ImportResult;
  if (/\.json$/i.test(fileName) || /^[[{]/.test(trimmed)) {
    try {
      result = fromJson(JSON.parse(trimmed));
    } catch {
      return { words: [], error: 'Dosya okunamadı: geçerli bir JSON değil.' };
    }
  } else {
    result = { words: parseWordList(trimmed).map((p) => ({ ...p, pos: guessPos(p.tr) })) };
  }
  if (!result.words.length) return { words: [], error: 'Dosyada kelime bulunamadı. Her satırda "english - türkçe" olmalı.' };
  return { ...result, suggestedName: result.suggestedName ?? (name || undefined) };
}

export const ACCEPTED_FILES = '.json,.txt,.csv,.tsv,application/json,text/plain,text/csv';
