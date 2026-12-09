import { useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import {
  addCustomWord, addToDeck, allWords, createDeck, deckStats, deleteCustomWord, deleteDeck, MY_LEVEL, overallStats, parseWordList, toggleFavorite,
} from '../lib/engine';
import { ACCEPTED_FILES, parseImport, type ImportWord } from '../lib/importer';
import { POS_LABEL, type CEFR } from '../data/types';
import { statusOf, STATUS_COLOR, STATUS_LABEL, formatDue, type WordStatus } from '../lib/srs';
import { Bar, Header, Sheet, TopBar, burst, highlight } from '../components/ui';
import { IconHeart, IconPlus, IconSearch, IconSpeaker, IconTrash } from '../components/Icons';
import { speak, sfx } from '../lib/audio';
import { ICards, IRepeat, ITarget } from '../components/GameIcons';

const DEFAULT_DECK = 'Kelimelerim';
const DECK_EMOJI = ['📒', '📗', '📘', '📙', '✈️', '💼', '🎮', '🎬', '🍔', '🏥', '⚽', '🐱'];

export function Learn() {
  const { state, go } = useStore();
  const decks = deckStats(state);
  const all = overallStats(state);
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);
  const words = allWords(state);

  const statusCounts = useMemo(() => {
    const c: Record<WordStatus, number> = { new: 0, learning: 0, review: 0, mastered: 0, difficult: 0 };
    words.forEach((w) => { c[statusOf(state.progress[w.id])] += 1; });
    return c;
  }, [words, state.progress]);

  return (
    <div className="screen">
      <TopBar />
      <div className="pad">
        <h1 className="h1" style={{ margin: '8px 0 4px' }}>Destelerim</h1>
        <p className="muted bold small">Kendi kelimelerini topla, kartlarla çalış, ormanını büyüt.</p>

        <div className="card stack" style={{ marginTop: 14, gap: 12 }}>
          <div className="level-card">
            <div className="level-badge" style={{ background: 'var(--orange)', fontSize: 22 }}>{decks.length}</div>
            <div className="grow">
              <div className="h3">{decks.length ? `${decks.length} deste · ${all.total} kelime` : 'Henüz desten yok'}</div>
              <div className="tiny muted bold">{all.total ? `${all.learned} öğrenildi · ${all.mastered} ustalaşıldı · ${all.remaining} yeni` : 'Bir liste yapıştır ya da dosya yükle'}</div>
              <Bar value={all.pct} style={{ marginTop: 8 }} />
            </div>
          </div>
          {all.total > 0 ? (
            <div className="row">
              <button className="btn block grow" onClick={() => go({ name: 'session', mode: 'learn', level: MY_LEVEL })}><ICards size={24} /> Hepsini Çalış</button>
              <button className="btn blue sm" style={{ minHeight: 54 }} onClick={() => go({ name: 'session', mode: 'learn', level: MY_LEVEL, direction: 'tr-en' })} title="Türkçe → İngilizce">TR→EN</button>
            </div>
          ) : (
            <button className="btn orange block" onClick={() => setCreating(true)}><IconPlus size={22} /> İlk Desteni Oluştur</button>
          )}
        </div>

        <div className="section-title"><h2>Desteler</h2><button className="link" onClick={() => setCreating(true)}>+ Yeni deste</button></div>
        <div className="cat-grid">
          {decks.map((d) => (
            <button key={d.name} className="cat" onClick={() => go({ name: 'words', level: MY_LEVEL, category: d.name })}>
              <span className="c-ico">{d.emoji}</span>
              <div className="bold small">{d.name}</div>
              <div className="tiny muted bold">{d.learned}/{d.total} kelime</div>
              <Bar value={d.pct} className="thin" />
            </button>
          ))}
          <button className="cat cat-new" onClick={() => setCreating(true)}>
            <span className="c-ico"><IconPlus size={30} /></span>
            <div className="bold small">Yeni Deste</div>
            <div className="tiny muted bold">Dosya yükle, liste yapıştır ya da tek tek ekle</div>
          </button>
        </div>

        <div className="section-title"><h2>Koleksiyonum</h2></div>
        <div className="cat-grid">
          <button className="cat" onClick={() => go({ name: 'words', favorites: true })}>
            <span className="c-ico">💛</span><div className="bold small">Favoriler</div><div className="tiny muted bold">{state.favorites.length} kelime</div>
          </button>
          <button className="cat" onClick={() => setAdding(true)}>
            <span className="c-ico">✏️</span><div className="bold small">Kelime Ekle</div><div className="tiny muted bold">Bir desteye ekle</div>
          </button>
        </div>

        {all.total > 0 && (
          <>
            <div className="section-title"><h2>Tekrar Sistemi</h2><button className="link" onClick={() => go({ name: 'stats' })}>Detaylar →</button></div>
            <div className="card stack" style={{ gap: 10 }}>
              <div className="bar" style={{ display: 'flex', height: 14 }}>
                {(Object.keys(statusCounts) as WordStatus[]).map((k) => (
                  <span key={k} style={{ width: `${(statusCounts[k] / Math.max(1, words.length)) * 100}%`, background: STATUS_COLOR[k], transition: 'width .8s' }} />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {(Object.keys(statusCounts) as WordStatus[]).map((k) => (
                  <div key={k} className="row small bold" style={{ gap: 8 }}><span className="dot" style={{ background: STATUS_COLOR[k] }} />{STATUS_LABEL[k]}<span className="muted" style={{ marginLeft: 'auto' }}>{statusCounts[k]}</span></div>
                ))}
              </div>
              <button className="btn yellow block" onClick={() => go({ name: 'session', mode: 'review' })}><IRepeat size={24} /> Günlük Tekrar Oturumu</button>
            </div>
          </>
        )}
      </div>
      <AddWordSheet open={adding} onClose={() => setAdding(false)} />
      <NewDeckSheet open={creating} onClose={() => setCreating(false)} onCreated={(name) => go({ name: 'words', level: MY_LEVEL, category: name })} />
    </div>
  );
}

// ─── Getting words in: file + paste ─────────────────────────────────────────

/** Merges file words and pasted words, keeping the first copy of each English word. */
function mergeWords(a: ImportWord[], b: ImportWord[]) {
  const seen = new Set<string>();
  return [...a, ...b].filter((w) => { const k = w.en.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}

interface FileState { name: string; words: ImportWord[]; error?: string }

/** A drop zone that also opens the file picker (works with the iPhone Files app). */
function FileDrop({ file, onFile, onClear }: { file: FileState | null; onFile: (f: FileState, suggestedName?: string) => void; onClear: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const read = async (f: File) => {
    try {
      const text = await f.text();
      const r = parseImport(f.name, text);
      onFile({ name: f.name, words: r.words, error: r.error }, r.suggestedName);
      if (!r.error) sfx('plant');
    } catch {
      onFile({ name: f.name, words: [], error: 'Dosya açılamadı.' });
    }
  };
  return (
    <div
      className={`file-drop ${over ? 'over' : ''} ${file && !file.error ? 'done' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) read(f); }}
    >
      <input ref={input} type="file" accept={ACCEPTED_FILES} hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); e.target.value = ''; }} />
      {file ? (
        <div className="row" style={{ gap: 10, width: '100%' }}>
          <span className="file-ico">{file.error ? '⚠️' : '📄'}</span>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="bold small file-name">{file.name}</div>
            <div className="tiny bold" style={{ color: file.error ? 'var(--red-dark)' : 'var(--green-deep)' }}>
              {file.error ?? `${file.words.length} kelime okundu`}
            </div>
          </div>
          <button className="link" onClick={() => input.current?.click()}>Değiştir</button>
          <button className="icon-btn" onClick={onClear} aria-label="Dosyayı kaldır"><IconTrash size={18} /></button>
        </div>
      ) : (
        <button className="file-pick" onClick={() => input.current?.click()}>
          <span className="file-ico">📥</span>
          <span className="bold small">Dosya seç ya da buraya sürükle</span>
          <span className="tiny muted bold">Kelime defteri (.json), Excel/CSV ya da .txt</span>
        </button>
      )}
    </div>
  );
}

/** Live preview of what will be added. */
function WordsPreview({ words, unreadLines, emptyHint }: { words: ImportWord[]; unreadLines: number; emptyHint: string }) {
  if (!words.length && !unreadLines) return <div className="tiny muted bold">{emptyHint}</div>;
  return (
    <div className="paste-preview">
      <div className="tiny bold" style={{ color: words.length ? 'var(--green-deep)' : 'var(--red-dark)' }}>
        Toplam {words.length} kelime eklenecek{unreadLines ? ` · ${unreadLines} satır okunamadı` : ''}
      </div>
      {words.slice(0, 4).map((w) => (
        <div key={w.en} className="small"><b>{w.en}</b> <span className="muted">→ {w.tr}{w.pos && POS_LABEL[w.pos] ? ` · ${POS_LABEL[w.pos]}` : ''}</span></div>
      ))}
      {words.length > 4 && <div className="tiny muted bold">ve {words.length - 4} kelime daha</div>}
    </div>
  );
}

function usePastedWords(text: string) {
  const words: ImportWord[] = parseWordList(text);
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).length;
  return { words, unread: Math.max(0, lines - words.length) };
}

export function NewDeckSheet({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (name: string) => void }) {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(DECK_EMOJI[0]);
  const [text, setText] = useState('');
  const [file, setFile] = useState<FileState | null>(null);
  const pasted = usePastedWords(text);
  const words = mergeWords(file?.words ?? [], pasted.words);
  const taken = state.decks.some((d) => d.name.toLowerCase() === name.trim().toLowerCase());

  const create = () => {
    const n = name.trim();
    if (!n || taken) return;
    update((s) => createDeck(s, n, emoji, words));
    sfx('plant'); burst();
    setName(''); setText(''); setFile(null); setEmoji(DECK_EMOJI[0]);
    onClose();
    onCreated?.(n);
  };

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2" style={{ marginBottom: 14 }}>Yeni Deste</h2>
      <div className="stack" style={{ gap: 14 }}>
        <FileDrop file={file} onClear={() => setFile(null)}
          onFile={(f, suggested) => { setFile(f); if (!name.trim() && suggested && !f.error) setName(suggested.slice(0, 30)); }} />
        <label className="field" htmlFor="deck-name">Deste adı
          <input id="deck-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="ör. İş İngilizcesi" maxLength={30} />
          {taken && <span className="tiny" style={{ color: 'var(--red-dark)' }}>Bu isimde bir desten zaten var.</span>}
        </label>
        <div className="field">Simge
          <div className="emoji-pick">
            {DECK_EMOJI.map((e) => (
              <button key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)} aria-label={`Simge ${e}`}>{e}</button>
            ))}
          </div>
        </div>
        <label className="field" htmlFor="deck-words">Ya da kelimeleri yapıştır (isteğe bağlı)
          <textarea id="deck-words" className="paste-box" value={text} onChange={(e) => setText(e.target.value)}
            placeholder={'apple - elma\nborrow - ödünç almak\nreliable - güvenilir'} rows={4} />
        </label>
        <WordsPreview words={words} unreadLines={pasted.unread} emptyHint="Her satıra bir kelime: apple - elma. Kelime eklemeden boş deste de oluşturabilirsin." />
        <button className="btn block" disabled={!name.trim() || taken} onClick={create}>
          <IconPlus size={20} /> {words.length ? `Desteyi ${words.length} kelimeyle oluştur` : 'Boş deste oluştur'}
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
  const [file, setFile] = useState<FileState | null>(null);
  const pasted = usePastedWords(text);
  const many = mergeWords(file?.words ?? [], pasted.words);
  const chosen = deck ?? target;
  const already = new Set(state.customWords.filter((w) => w.category === chosen).map((w) => w.en.toLowerCase()));
  const fresh = many.filter((w) => !already.has(w.en.toLowerCase()));
  const valid = mode === 'one' ? f.en.trim() && f.tr.trim() : fresh.length > 0;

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
      update((s) => addToDeck(ensureDeck(s), chosen, fresh));
      setText(''); setFile(null);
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
          <button className={mode === 'many' ? 'on' : ''} onClick={() => setMode('many')}>Dosya / liste</button>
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
            <label className="field" htmlFor="add-en">İngilizce<input id="add-en" value={f.en} onChange={(e) => setF({ ...f, en: e.target.value })} placeholder="ör. garden" /></label>
            <label className="field" htmlFor="add-tr">Türkçe anlamı<input id="add-tr" value={f.tr} onChange={(e) => setF({ ...f, tr: e.target.value })} placeholder="ör. bahçe" onKeyDown={(e) => e.key === 'Enter' && save()} /></label>
            <label className="field" htmlFor="add-ex">Örnek cümle (isteğe bağlı)<input id="add-ex" value={f.example} onChange={(e) => setF({ ...f, example: e.target.value })} placeholder="We have a small garden." /></label>
            <label className="field" htmlFor="add-extr">Cümlenin çevirisi (isteğe bağlı)<input id="add-extr" value={f.exampleTr} onChange={(e) => setF({ ...f, exampleTr: e.target.value })} placeholder="Küçük bir bahçemiz var." /></label>
          </>
        ) : (
          <>
            <FileDrop file={file} onFile={(fl) => setFile(fl)} onClear={() => setFile(null)} />
            <textarea className="paste-box" value={text} onChange={(e) => setText(e.target.value)} placeholder={'ya da yapıştır:\napple - elma\nborrow - ödünç almak'} rows={4} aria-label="Kelime listesi" />
            <WordsPreview words={fresh} unreadLines={pasted.unread} emptyHint="Dosya seç ya da her satıra bir kelime yapıştır: apple - elma." />
            {many.length > fresh.length && <div className="tiny muted bold">{many.length - fresh.length} kelime bu destede zaten var, atlanacak.</div>}
          </>
        )}
        <button className="btn block" disabled={!valid} onClick={save}>
          <IconPlus size={20} /> {mode === 'one' ? 'Kelimeyi Ekle' : `${fresh.length} Kelimeyi Ekle`}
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
  const isDeck = !!category && !favorites;
  const deckInfo = isDeck ? state.decks.find((d) => d.name === category) : undefined;
  const list = allWords(state).filter((w) =>
    (!level || w.level === level) && (!category || w.category === category) && (!favorites || state.favorites.includes(w.id)) &&
    (!q || w.en.toLowerCase().includes(q.toLowerCase()) || w.tr.toLowerCase().includes(q.toLowerCase())));
  const title = favorites ? 'Favoriler' : deckInfo ? `${deckInfo.emoji} ${deckInfo.name}` : category ?? 'Tüm Kelimeler';

  return (
    <div className="screen">
      <Header title={title} right={<button className="icon-btn" onClick={() => setAdding(true)} aria-label="Kelime ekle"><IconPlus /></button>} />
      <div className="pad stack">
        {isDeck && <div className="row tiny muted bold" style={{ justifyContent: 'center' }}>{list.length} kelime · sağ üstteki + ile ekle</div>}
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
            <p className="small muted bold">Bir dosya yükleyebilir, liste yapıştırabilir ya da kelimeleri tek tek ekleyebilirsin.</p>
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
                    <div className="grow" style={{ minWidth: 0 }}>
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

        {isDeck && deckInfo && (confirmDelete ? (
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
