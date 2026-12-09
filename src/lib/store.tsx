/** React binding for the engine: persisted state + a tiny stack router. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { initialState, migrate, type AppState } from './engine';
import { setSoundEnabled } from './audio';
import type { CEFR } from '../data/types';
import type { QuizKind } from './session';

const KEY = 'kelime-ormani:v1';

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = initialState();
      return migrate({ ...base, ...parsed, forest: { ...base.forest, ...parsed.forest }, settings: { ...base.settings, ...parsed.settings }, events: [] });
    }
  } catch { /* corrupt or unavailable storage → fresh start */ }
  return initialState();
}

export type Route =
  | { name: 'home' }
  | { name: 'learn' }
  | { name: 'quiz' }
  | { name: 'forest' }
  | { name: 'profile' }
  | { name: 'session'; mode: 'learn' | 'review'; level?: CEFR; category?: string; favorites?: boolean; direction?: 'en-tr' | 'tr-en' }
  | { name: 'quizRun'; kind: QuizKind; level?: CEFR; category?: string }
  | { name: 'words'; level?: CEFR; category?: string; favorites?: boolean }
  | { name: 'stats' }
  | { name: 'achievements' };

export const TAB_ROUTES = ['home', 'learn', 'quiz', 'forest', 'profile'] as const;

interface Ctx {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  route: Route;
  dir: 'fwd' | 'back' | 'tab';
  go: (r: Route) => void;
  back: () => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);
  const [dir, setDir] = useState<'fwd' | 'back' | 'tab'>('tab');
  const saveTimer = useRef<number>();

  useEffect(() => {
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      try {
        const { events: _e, ...persist } = state;
        localStorage.setItem(KEY, JSON.stringify(persist));
      } catch { /* storage full or blocked */ }
    }, 150);
    setSoundEnabled(state.settings.sound);
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const go = useCallback((r: Route) => {
    const isTab = (TAB_ROUTES as readonly string[]).includes(r.name);
    setDir(isTab ? 'tab' : 'fwd');
    setStack((st) => (isTab ? [r] : [...st, r]));
    window.scrollTo({ top: 0 });
  }, []);

  const back = useCallback(() => {
    setDir('back');
    setStack((st) => (st.length > 1 ? st.slice(0, -1) : [{ name: 'home' }]));
  }, []);

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setState(initialState());
    setStack([{ name: 'home' }]);
  }, []);

  const value = useMemo(
    () => ({ state, update, route: stack[stack.length - 1], dir, go, back, reset }),
    [state, update, stack, dir, go, back, reset],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
