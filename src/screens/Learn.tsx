import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { addCustomWord, allWords, deleteCustomWord, levelStats, toggleFavorite } from '../lib/engine';
import { PACKS, LEVELS } from '../data/vocabulary';
import { LEVEL_INFO, POS_LABEL, type CEFR, type POS } from '../data/types';
import { statusOf, STATUS_COLOR, STATUS_LABEL, formatDue, type WordStatus } from '../lib/srs';
import { Bar, Header, Sheet, TopBar, burst, highlight } from '../components/ui';
import { IconHeart, IconPlus, IconSearch, IconSpeaker, IconTrash } from '../components/Icons';
import { speak, sfx } from '../lib/audio';
import { ICards, IRepeat, ITarget } from '../components/GameIcons';

export const CUSTOM_CATEGORY = 'Kelimelerim';

function categoryEmoji(cat: string) {
  return PACKS.find((p) => p.category === cat)?.emoji ?? '✏️';
}

export function Learn() {
  const { state, go } = useStore();
  const stats = levelStats(state);
  const [sel, setSel] = useState<CEFR>(() => stats.find((l) => l.remaining > 0)?.level ?? 'A1');
  const [adding, setAdding] = useState(false);
  const words = allWords(state);
  const cur = stats.find((l) => l.level === sel)!;
  const cats = useMemo(() => {
    const m = new Map<string, { total: number; learned: number }>();
    words.filter((w) => w.level === sel).forEach((w) => {
      const e = m.get(w.category) ?? { total: 0, learned: 0 };
      e.total += 1;
      if (state.progress[w.id]) e.learned += 1;
      m.set(w.category, e);
    });
    return [...m.entries()];
  }, [words, sel, state.progress]);

  const statusCounts = useMemo(() => {
    const c: Record<WordStatus, number> = { new: 0, learning: 0, review: 0, mastered: 0, difficult: 0 };
    words.forEach((w) => { c[statusOf(state.progress[w.id])] += 1; });
    return c;
  }, [words, state.progress]);

  return (
    <div className="screen">
      <TopBar />
      <div className="pad">
        <h1 className="h1" style={{ margin: '8px 0 4px' }}>Öğren</h1>
        <p className="muted bold small">Seviyeni seç, kartlarla kelime öğren.</p>

        <div className="chips" style={{ marginTop: 14 }}>
          {LEVELS.map((lv) => (
            <button key={lv} className={`chip ${sel === lv ? 'on' : ''}`} onClick={() => { setSel(lv); sfx('tap'); }}>
              <span className="dot" style={{ background: LEVEL_INFO[lv].color }} />{lv === 'TOP' ? LEVEL_INFO[lv].name : `${lv} · ${LEVEL_INFO[lv].name}`}
            </button>
          ))}
        </div>

        <div key={sel} className="card stack page" style={{ marginTop: 8, gap: 12 }}>
          <div className="level-card">
            <div className="level-badge" style={{ background: LEVEL_INFO[sel].color, fontSize: sel === 'TOP' ? 16 : 19 }}>{LEVEL_INFO[sel].short}</div>
            <div className="grow">
              <div className="h3">{LEVEL_INFO[sel].name}</div>
              <div className="tiny muted bold">{cur.total} kelime · {cur.learned} öğrenildi · {cur.remaining} kaldı</div>
              <Bar value={cur.pct} style={{ marginTop: 8 }} />
            </div>
            <div className="h2" style={{ color: LEVEL_INFO[sel].color }}>{Math.round(cur.pct * 100)}%</div>
          </div>
          <div className="row">
            <button className="btn block grow" onClick={() => go({ name: 'session', mode: 'learn', level: sel })}><ICards size={24} /> Kartlarla Çalış</button>
            <button className="btn blue sm" style={{ minHeight: 54 }} onClick={() => go({ name: 'session', mode: 'learn', level: sel, direction: 'tr-en' })} title="Türkçe → İngilizce">TR→EN</button>
          </div>
        </div>

        <div className="section-title"><h2>Kelime Paketleri</h2><button className="link" onClick={() => go({ name: 'words', level: sel })}>Tümü →</button></div>
        <div className="cat-grid">
          {cats.map(([cat, c]) => (
            <button key={cat} className="cat" onClick={() => go({ name: 'words', level: sel, category: cat })}>
              <span className="c-ico">{categoryEmoji(cat)}</span>
              <div className="bold small">{cat}</div>
              <div className="tiny muted bold">{c.learned}/{c.total} kelime</div>
              <Bar value={c.learned / c.total} className="thin" />
            </button>
          ))}
        </div>

        <div className="section-title"><h2>Koleksiyonum</h2></div>
        <div className="cat-grid">
          <button className="cat" onClick={() => go({ name: 'words', favorites: true })}>
            <span className="c-ico">💛</span><div className="bold small">Favoriler</div><div className="tiny muted bold">{state.favorites.length} kelime</div>
          </button>
          <button className="cat" onClick={() => setAdding(true)}>
            <span className="c-ico">✏️</span><div className="bold small">Kelime Ekle</div><div className="tiny muted bold">{state.customWords.length} özel kelime</div>
          </button>
        </div>

        <div className="section-title"><h2>Tekrar Sistemi</h2><button className="link" onClick={() => go({ name: 'stats' })}>Detaylar →</button></div>
        <div className="card stack" style={{ gap: 10 }}>
          <div className="bar" style={{ display: 'flex', height: 14 }}>
            {(Object.keys(statusCounts) as WordStatus[]).map((k) => (
              <span key={k} style={{ width: `${(statusCounts[k] / words.length) * 100}%`, background: STATUS_COLOR[k], transition: 'width .8s' }} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(Object.keys(statusCounts) as WordStatus[]).map((k) => (
              <div key={k} className="row small bold" style={{ gap: 8 }}><span className="dot" style={{ background: STATUS_COLOR[k] }} />{STATUS_LABEL[k]}<span className="muted" style={{ marginLeft: 'auto' }}>{statusCounts[k]}</span></div>
            ))}
          </div>
          <button className="btn yellow block" onClick={() => go({ name: 'session', mode: 'review' })}><IRepeat size={24} /> Günlük Tekrar Oturumu</button>
        </div>
      </div>
      <AddWordSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

export function AddWordSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { update } = useStore();
  const [f, setF] = useState({ en: '', tr: '', pos: 'noun' as POS, example: '', exampleTr: '', level: 'A1' as CEFR, emoji: '📝' });
  const valid = f.en.trim() && f.tr.trim();
  const save = () => {
    if (!valid) return;
    update((s) => addCustomWord(s, {
      en: f.en.trim(), tr: f.tr.trim(), pos: f.pos, phonetic: '', level: f.level, category: CUSTOM_CATEGORY, emoji: f.emoji || '📝',
      example: f.example.trim() || `I know the word "${f.en.trim()}".`, exampleTr: f.exampleTr.trim() || `"${f.tr.trim()}" kelimesini biliyorum.`,
    }));
    sfx('plant'); burst();
    setF({ ...f, en: '', tr: '', example: '', exampleTr: '' });
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2" style={{ marginBottom: 14 }}>Yeni Kelime Ekle</h2>
      <div className="stack" style={{ gap: 12 }}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <label className="field" style={{ width: 70 }}>Emoji<input value={f.emoji} maxLength={4} onChange={(e) => setF({ ...f, emoji: e.target.value })} style={{ textAlign: 'center' }} /></label>
          <label className="field grow">İngilizce<input value={f.en} onChange={(e) => setF({ ...f, en: e.target.value })} placeholder="ör. garden" autoFocus /></label>
        </div>
        <label className="field">Türkçe anlamı<input value={f.tr} onChange={(e) => setF({ ...f, tr: e.target.value })} placeholder="ör. bahçe" /></label>
        <div className="row">
          <label className="field grow">Tür
            <select value={f.pos} onChange={(e) => setF({ ...f, pos: e.target.value as POS })}>
              {Object.entries(POS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="field grow">Seviye
            <select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value as CEFR })}>
              {LEVELS.map((l) => <option key={l} value={l}>{l === 'TOP' ? LEVEL_INFO[l].name : l}</option>)}
            </select>
          </label>
        </div>
        <label className="field">Örnek cümle (isteğe bağlı)<input value={f.example} onChange={(e) => setF({ ...f, example: e.target.value })} placeholder="We have a small garden." /></label>
        <label className="field">Cümlenin çevirisi (isteğe bağlı)<input value={f.exampleTr} onChange={(e) => setF({ ...f, exampleTr: e.target.value })} placeholder="Küçük bir bahçemiz var." /></label>
        <button className="btn block" disabled={!valid} onClick={save}><IconPlus size={20} /> Kelimeyi Ekle</button>
      </div>
    </Sheet>
  );
}

export function Words({ level, category, favorites }: { level?: CEFR; category?: string; favorites?: boolean }) {
  const { state, update, go } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const list = allWords(state).filter((w) =>
    (!level || w.level === level) && (!category || w.category === category) && (!favorites || state.favorites.includes(w.id)) &&
    (!q || w.en.toLowerCase().includes(q.toLowerCase()) || w.tr.toLowerCase().includes(q.toLowerCase())));
  const title = favorites ? 'Favoriler' : category ?? (level === 'TOP' ? '1000 Kelime' : `${level ?? ''} Kelimeleri`);

  return (
    <div className="screen">
      <Header title={title} right={<button className="icon-btn" onClick={() => setAdding(true)} aria-label="Kelime ekle"><IconPlus /></button>} />
      <div className="pad stack">
        <div className="field" style={{ position: 'relative' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kelime ara…" style={{ paddingLeft: 44 }} />
          <IconSearch size={20} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-3)' }} />
        </div>
        {list.length > 0 && (
          <div className="row">
            <button className="btn block grow sm" style={{ minHeight: 48 }}
              onClick={() => go({ name: 'session', mode: 'learn', level, category, favorites })}><ICards size={24} /> Kartlarla Çalış</button>
            <button className="btn blue sm" style={{ minHeight: 48 }} onClick={() => go({ name: 'quizRun', kind: 'en-tr', level })}><ITarget size={22} /> Quiz</button>
          </div>
        )}
        <div className="card" style={{ padding: '4px 14px' }}>
          {list.length === 0 && <div className="empty">{favorites ? 'Henüz favori kelimen yok. Kartlardaki kalbe dokunarak ekleyebilirsin 💛' : 'Kelime bulunamadı.'}</div>}
          {list.map((w) => {
            const p = state.progress[w.id];
            const st = statusOf(p);
            const fav = state.favorites.includes(w.id);
            return (
              <div key={w.id}>
                <div className="word-row" onClick={() => setOpen(open === w.id ? null : w.id)} style={{ cursor: 'pointer' }}>
                  <div className="w-emoji">{w.emoji || w.en.charAt(0).toUpperCase()}</div>
                  <div className="grow">
                    <div className="bold">{w.en} <span className="tiny muted">{w.phonetic}</span></div>
                    <div className="small muted bold">{[w.tr, POS_LABEL[w.pos]].filter(Boolean).join(' · ')}</div>
                  </div>
                  <span className="dot" title={STATUS_LABEL[st]} style={{ background: STATUS_COLOR[st] }} />
                  <button className="icon-btn" onClick={(e) => { e.stopPropagation(); speak(w.en); }} aria-label="Dinle"><IconSpeaker size={20} /></button>
                  <button className="icon-btn" style={{ color: fav ? '#ef6b5b' : undefined }} onClick={(e) => { e.stopPropagation(); update((s) => toggleFavorite(s, w.id)); }} aria-label="Favori"><IconHeart size={20} filled={fav} /></button>
                </div>
                {open === w.id && (
                  <div className="page" style={{ padding: '4px 4px 14px 58px' }}>
                    <div className="small bold">{highlight(w.example, w.en)}</div>
                    <div className="small muted">{w.exampleTr}</div>
                    <div className="row tiny bold muted" style={{ marginTop: 8, gap: 12 }}>
                      <span style={{ color: STATUS_COLOR[st] }}>● {STATUS_LABEL[st]}</span>
                      {p && <span>Sonraki tekrar: {formatDue(p)}</span>}
                      {p && <span>✓ {p.correct} · ✗ {p.wrong}</span>}
                      {w.custom && <button className="row" style={{ color: 'var(--red)', gap: 4 }} onClick={() => update((s) => deleteCustomWord(s, w.id))}><IconTrash size={14} /> Sil</button>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <AddWordSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

