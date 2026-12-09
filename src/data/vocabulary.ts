import type { Word } from './types';

/**
 * The app teaches only the learner's own decks (see `decks` in engine.ts).
 * The earlier built-in A1–C1 packs and the "1000 Kelime" deck were removed at the user's request;
 * they remain in git history if ever wanted back.
 */
export const BUILTIN_WORDS: Word[] = [];
