import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import {
  addCustomWord, addToDeck, allWords, createDeck, deleteCustomWord, deleteDeck, levelStats, MY_LEVEL, parseWordList, toggleFavorite,
} from '../lib/engine';
import { PACKS, LEVELS } from '../data/vocabulary';
import { LEVEL_INFO, POS_LABEL, type CEFR } from '../data/types';
import { statusOf, STATUS_COLOR, STATUS_LABEL, formatDue, type WordStatus } from '../lib/srs';
import { Bar, Header, Sheet, TopBar, burst, highlight } from '../components/ui';
import { IconHeart, IconPlus, IconSearch, IconSpeaker, IconTrash } from '../components/Icons';
import { speak, sfx } from '../lib/audio';
import { ICards, IRepeat, ITarget } from '../components/GameIcons';

const DEFAULT_DECK = 'Kelimelerim';
const DECK_EMOJI = ['📒', '📗', '📘', '📙', '✈️', '💼', '🎮', '🎬', '🍔', '🏥', '⚽', '💡'];

const chipLabel = (lv: CEFR) => (lv === 'TOP' || lv === 'MY' ? LEVEL_INFO[lv].name : `${lv} · ${LEVEL_INFO[lv].name}`);

export function Learn() {
  const { state, go } = useStore();
  const stats = levelStats(state);
  const [sel, setSel] = useState<CEFR>(() => stats.find((l) => l.remaining > 0 && l.level !== MY_LEVEL)?.level ?? 'A1');
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);
  const words = allWords(state);
  const cur = stats.find((l) => l.level === sel)!;
  const mine = sel === MY_LEVEL;

  const cats = useMemo(() => {
    const m = new Map<string, { total: number; learned: number; emoji: string }>();
    if (mine) state.decks.forEach((d) => m.set(d.name, { total: 0, learned: 0, emoji: d.emoji }));
    words.filter((w) => w.level === sel).forEach((w) => {
      const e = m.get(w.category) ?? { total: 0, learned: 0, emoji: PACKS.find((p) => p.category === w.category)?.emoji ?? '📒' };
      e.total += 1;
      if (state.progress[w.id]) e.learned += 1;
      m.set(w.category, e);
    });
    return [...m.entries()];
  }, [words, sel, mine, state.decks, state.progress]);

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
        <p className="muted bold small">Bir seviye ya da kendi desteni seç, kartlarla çalış.</p>

        <div className="chips" style={{ marginTop: 14 }}>
          {LEVELS.map((lv) => (
            <button key={lv} className={`chip ${sel === lv ? 'on' : ''}`} onClick={() => { setSel(lv); sfx('tap'); }}>
              <span className="dot" style={{ background: LEVEL_INFO[lv].color }} />{chipLabel(lv)}
              {lv === MY_LEVEL && state.decks.length > 0 && <span className="chip-count">{state.decks.length}</span>}
            </button>
          ))}
        </div>

        <div key={sel} className="card stack page" style={{ marginTop: 8, gap: 12 }}>
          <div className="level-card">
            <div className="level-badge" style={{ background: LEVEL_INFO[sel].color, fontSize: sel === 'TOP' || mine ? 15 : 19 }}>{LEVEL_INFO[sel].short}</div>
            <div className="grow">
              <div className="h3">{LEVEL_INFO[sel].name}</div>
              <div className="tiny muted bold">
                {mine ? `${state.decks.length} deste · ${cur.total} kelime · ${cur.learned} öğrenildi` : `${cur.total} kelime · ${cur.learned} öğrenildi · ${cur.remaining} kaldı`}
              </div>
              <Bar value={cur.pct} style={{ marginTop: 8 }} />
            </div>
            <div className="h2" style={{ color: LEVEL_INFO[sel].color }}>{Math.round(cur.pct * 100)}%</div>
          </div>
          {cur.total > 0 ? (
            <div className="row">
              <button className="btn block grow" onClick={() => go({ name: 'session', mode: 'learn', level: sel })}><ICards size={24} /> Kartlarla Çalış</button>
              <button className="btn blue sm" style={{ minHeight: 54 }} onClick={() => go({ name: 'session', mode: 'learn', level: sel, direction: 'tr-en' })} title="Türkçe → İngilizce">TR→EN</button>
            </div>
          ) : (
            <button className="btn orange block" onClick={() => setCreating(true)}><IconPlus size={22} /> İlk Desteni Oluştur</button>
          )}
        </div>

        <div className="section-title">
          <h2>{mine ? 'Destelerim' : 'Kelime Paketleri'}</h2>
          {mine
            ? <button className="link" onClick={() => setCreating(true)}>+ Yeni deste</button>
            : <button className="link" onClick={() => go({ name: 'words', level: sel })}>Tümü →</button>}
        </div>
        {mine && cats.length === 0 ? (
          <div className="card stack center" style={{ alignItems: 'center', gap: 8, padding: '22px 18px' }}>
            <span style={{ fontSize: 40 }}>📒</span>
            <div className="h3">Henüz desten yok</div>
            <p className="small muted bold">Bilmediğin kelimeleri kendi destende topla. Bir listeyi yapıştırarak tek seferde onlarca kelime ekleyebilirsin.</p>
          </div>
        ) : (
          <div className="cat-grid">
            {cats.map(([cat, c]) => (
              <button key={cat} className="cat" onClick={() => go({ name: 'words', level: sel, category: cat })}>
                <span className="c-ico">{c.emoji}</span>
                <div className="bold small">{cat}</div>
                <div className="tiny muted bold">{c.learned}/{c.total} kelime</div>
                <Bar value={c.total ? c.learned / c.total : 0} className="thin" />
              </button>
            ))}
            {mine && (
              <button className="cat cat-new" onClick={() => setCreating(true)}>
                <span className="c-ico"><IconPlus size={30} /></span>
                <div className="bold small">Yeni Deste</div>
                <div className="tiny muted bold">Liste yapıştır ya da tek tek ekle</div>
              </button>
            )}
          </div>
        )}

        <div className="section-title"><h2>Koleksiyonum</h2></div>
        <div className="cat-grid">
          <button className="cat" onClick={() => go({ name: 'words', favorites: true })}>
            <span className="c-ico">💛</span><div className="bold small">Favoriler</div><div className="tiny muted bold">{state.favorites.length} kelime</div>
          </button>
          <button className="cat" onClick={() => setAdding(true)}>
            <span className="c-ico">✏️</span><div className="bold small">Kelime Ekle</div><div className="tiny muted bold">Destelerine yeni kelime</div>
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
      <NewDeckSheet open={creating} onClose={() => setCreating(false)} onCreated={(name) => { setSel(MY_LEVEL); go({ name: 'words', level: MY_LEVEL, category: name }); }} />
    </div>
  );
}

/** Live preview of a pasted list so the user sees what will be added before saving. */
function PastePreview({ text }: { text: string }) {
  const pairs = parseWordList(text);
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).length;
  if (!text.trim()) return <div className="tiny muted bold">Her satıra bir kelime: <b>apple - elma</b>. Excel'den kopyalanan iki sütun da olur.</div>;
  return (
    <div className="paste-preview">
      <div className="tiny bold" style={{ color: pairs.length ? 'var(--green-deep)' : 'var(--red-dark)' }}>
        {pairs.length} kelime bulundu{lines > pairs.length ? ` · ${lines - pairs.length} satır okunamadı` : ''}
      </div>
      {pairs.slice(0, 4).map((p) => <div key={p.en} className="small"><b>{p.en}</b> <span className="muted">→ {p.tr}</span></div>)}
      {pairs.length > 4 && <div className="tiny muted bold">ve {pairs.length - 4} kelime daha</div>}
    </div>
  );
}

export function NewDeckSheet({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (name: string) => void }) {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(DECK_EMOJI[0]);
  const [text, setText] = useState('');
  const taken = state.decks.some((d) => d.name.toLowerCase() === name.trim().toLowerCase());
  const pairs = parseWordList(text);
  const create = () => {
    const n = name.trim();
    if (!n || taken) return;
    update((s) => createDeck(s, n, emoji, pairs));
    sfx('plant'); burst();
    setName(''); setText(''); setEmoji(DECK_EMOJI[0]);
    onClose();
    onCreated?.(n);
  };
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2" style={{ marginBottom: 14 }}>Yeni Deste</h2>
      <div className="stack" style={{ gap: 14 }}>
        <label className="field" htmlFor="deck-name">Deste adı
          <input id="deck-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="ör. İş İngilizcesi" maxLength={30} autoFocus />
          {taken && <span className="tiny" style={{ color: 'var(--red-dark)' }}>Bu isimde bir desten zaten var.</span>}
        </label>
        <div className="field">Simge
          <div className="emoji-pick">
            {DECK_EMOJI.map((e) => (
              <button key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)} aria-label={`Simge ${e}`}>{e}</button>
            ))}
          </div>
        </div>
        <label className="field" htmlFor="deck-words">Kelimeler (isteğe bağlı)
          <textarea id="deck-words" className="paste-box" value={text} onChange={(e) => setText(e.target.value)}
            placeholder={'apple - elma\nborrow - ödünç almak\nreliable - güvenilir'} rows={6} />
        </label>
        <PastePreview text={text} />
        <button className="btn block" disabled={!name.trim() || taken} onClick={create}>
          <IconPlus size={20} /> {pairs.length ? `Desteyi ${pairs.length} kelimeyle oluştur` : 'Boş deste oluştur'}
        </button>
      </div>
    </Sheet>
  );
}

export function AddWordSheet({ open, onClose, deck }: { open: boolean; onClose: () => void; deck?: string }) {
  const { state, update } = useStore();
  const [mode, setMode] = useState<'one' | 'many'>('one');
  const [target, setTarget] = useState(deck ?? state.decks[0]?.name ?? DEFAULT_DECK);
  const [f, setF] = useState({ en: '', tr: '', example: '', exampleTr: '' });
  const [text, setText] = useState('');
  const pairs = parseWordList(text);
  const chosen = deck ?? target;
  const valid = mode === 'one' ? f.en.trim() && f.tr.trim() : pairs.length > 0;

  const ensureDeck = (s: typeof state) => (s.decks.some((d) => d.name === chosen) ? s : createDeck(s, chosen, '📒', []));
  const save = () => {
    if (!valid) return;
    if (mode === 'one') {
      const en = f.en.trim(), tr = f.tr.trim();
      update((s) => addCustomWord(ensureDeck(s), {
        en, tr, pos: /m[ae]k$/.test(tr) ? 'verb' : 'other', phonetic: '', level: MY_LEVEL, category: chosen, emoji: '',
        example: f.example.trim(), exampleTr: f.exampleTr.trim(),
      }));
      setF({ en: '', tr: '', example: '', exampleTr: '' });
    } else {
      update((s) => addToDeck(ensureDeck(s), chosen, pairs));
      setText('');
    }
    sfx('plant'); burst();
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2" style={{ marginBottom: 14 }}>{deck ? `${deck} destesine ekle` : 'Kelime Ekle'}</h2>
      <div className="stack" style={{ gap: 12 }}>
        <div className="seg">
          <button className={mode === 'one' ? 'on' : ''} onClick={() => setMode('one')}>Tek kelime</button>
          <button className={mode === 'many' ? 'on' : ''} onClick={() => setMode('many')}>Liste yapıştır</button>
        </div>
        {!deck && (
          <label className="field" htmlFor="add-deck">Deste
            <select id="add-deck" value={target} onChange={(e) => setTarget(e.target.value)}>
              {state.decks.length === 0 && <option value={DEFAULT_DECK}>{DEFAULT_DECK} (yeni)</option>}
              {state.decks.map((d) => <option key={d.name} value={d.name}>{d.emoji} {d.name}</option>)}
            </select>
          </label>
        )}
        {mode === 'one' ? (
          <>
            <label className="field" htmlFor="add-en">İngilizce<input id="add-en" value={f.en} onChange={(e) => setF({ ...f, en: e.target.value })} placeholder="ör. garden" autoFocus /></label>
            <label className="field" htmlFor="add-tr">Türkçe anlamı<input id="add-tr" value={f.tr} onChange={(e) => setF({ ...f, tr: e.target.value })} placeholder="ör. bahçe" onKeyDown={(e) => e.key === 'Enter' && save()} /></label>
            <label className="field" htmlFor="add-ex">Örnek cümle (isteğe bağlı)<input id="add-ex" value={f.example} onChange={(e) => setF({ ...f, example: e.target.value })} placeholder="We have a small garden." /></label>
            <label className="field" htmlFor="add-extr">Cümlenin çevirisi (isteğe bağlı)<input id="add-extr" value={f.exampleTr} onChange={(e) => setF({ ...f, exampleTr: e.target.value })} placeholder="Küçük bir bahçemiz var." /></label>
          </>
        ) : (
          <>
            <textarea className="paste-box" value={text} onChange={(e) => setText(e.target.value)} placeholder={'apple - elma\nborrow - ödünç almak'} rows={7} aria-label="Kelime listesi" />
            <PastePreview text={text} />
          </>
        )}
        <button className="btn block" disabled={!valid} onClick={save}>
          <IconPlus size={20} /> {mode === 'one' ? 'Kelimeyi Ekle' : `${pairs.length} Kelimeyi Ekle`}
        </button>
      </div>
    </Sheet>
  );
}

export function Words({ level, category, favorites }: { level?: CEFR; category?: string; favorites?: boolean }) {
  const { state, update, go, back } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isDeck = level === MY_LEVEL && !!category;
  const deckInfo = isDeck ? state.decks.find((d) => d.name === category) : undefined;
  const list = allWords(state).filter((w) =>
    (!level || w.level === level) && (!category || w.category === category) && (!favorites || state.favorites.includes(w.id)) &&
    (!q || w.en.toLowerCase().includes(q.toLowerCase()) || w.tr.toLowerCase().includes(q.toLowerCase())));
  const title = favorites ? 'Favoriler' : deckInfo ? `${deckInfo.emoji} ${deckInfo.name}` : category ?? (level ? LEVEL_INFO[level].name : 'Kelimeler');

  return (
    <div className="screen">
      <Header title={title} right={<button className="icon-btn" onClick={() => setAdding(true)} aria-label="Kelime ekle"><IconPlus /></button>} />
      <div className="pad stack">
        {isDeck && (
          <div className="row tiny muted bold" style={{ justifyContent: 'center' }}>{list.length} kelime · sağ üstteki + ile ekle</div>
        )}
        <div className="field" style={{ position: 'relative' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kelime ara…" style={{ paddingLeft: 44 }} aria-label="Kelime ara" />
          <IconSearch size={20} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-3)' }} />
        </div>
        {list.length > 0 && (
          <div className="row">
            <button className="btn block grow sm" style={{ minHeight: 48 }}
              onClick={() => go({ name: 'session', mode: 'learn', level, category, favorites })}><ICards size={24} /> Kartlarla Çalış</button>
            <button className="btn blue sm" style={{ minHeight: 48 }} onClick={() => go({ name: 'quizRun', kind: 'en-tr', level, category })}><ITarget size={22} /> Quiz</button>
          </div>
        )}
        {isDeck && list.length === 0 && !q ? (
          <div className="card stack center" style={{ alignItems: 'center', gap: 10, padding: '24px 18px' }}>
            <div className="h3">Deste boş</div>
            <p className="small muted bold">Kelimeleri tek tek ekleyebilir ya da bir listeyi yapıştırabilirsin.</p>
            <button className="btn block" onClick={() => setAdding(true)}><IconPlus size={20} /> Kelime Ekle</button>
          </div>
        ) : (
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
                      {w.example && <div className="small bold">{highlight(w.example, w.en)}</div>}
                      {w.exampleTr && <div className="small muted">{w.exampleTr}</div>}
                      <div className="row tiny bold muted" style={{ marginTop: 8, gap: 12, flexWrap: 'wrap' }}>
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
        )}

        {isDeck && (confirmDelete ? (
          <div className="card stack" style={{ background: 'var(--red-soft)', borderColor: '#f5c2ba' }}>
            <div className="bold small">"{category}" destesi ve içindeki {list.length} kelimenin ilerlemesi silinecek. Bu işlem geri alınamaz.</div>
            <div className="row">
              <button className="btn ghost sm grow" onClick={() => setConfirmDelete(false)}>Vazgeç</button>
              <button className="btn red sm grow" onClick={() => { update((s) => deleteDeck(s, category!)); back(); }}>Evet, sil</button>
            </div>
          </div>
        ) : (
          <button className="link" style={{ color: 'var(--red-dark)', alignSelf: 'center', padding: 10 }} onClick={() => setConfirmDelete(true)}>
            <IconTrash size={14} /> Desteyi sil
          </button>
        ))}
      </div>
      <AddWordSheet open={adding} onClose={() => setAdding(false)} deck={isDeck ? category : undefined} />
    </div>
  );
}
