import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore, type Route } from '../lib/store';
import { allWords, answerWord, toggleFavorite } from '../lib/engine';
import { buildLearnSession, buildReviewSession } from '../lib/session';
import { formatDue, schedule, statusOf, STATUS_COLOR, STATUS_LABEL, type Grade } from '../lib/srs';
import { POS_LABEL, wordTag, type Word } from '../data/types';
import { sfx, speak } from '../lib/audio';
import { Bar, burst, floatXp, highlight } from '../components/ui';
import { IconFlip, IconHeart, IconSpeaker, IconX } from '../components/Icons';
import { Mascot } from '../components/Mascot';
import { XP } from '../lib/gamification';

type SessionRoute = Extract<Route, { name: 'session' }>;

/** Scene palette per vocabulary category: [sky top, sky bottom, near hill, far hills, sun]. */
const SCENES: Record<string, [string, string, string, string, string]> = {
  'Ev ve Aile': ['#ffe3cf', '#fff6ea', '#f2b98f', '#f8d2b4', '#fff0b3'],
  'Yiyecek ve İçecek': ['#ffd9d2', '#fff3ea', '#f39d86', '#f8c4b4', '#ffe9a3'],
  'Hayvanlar': ['#d9f1d0', '#f4fbec', '#8fcf6e', '#b6e19a', '#fff6c9'],
  'Renkler ve Sıfatlar': ['#e6dcff', '#fbf5ff', '#b49bff', '#d4c6ff', '#ffd6ec'],
  'Günlük Eylemler': ['#d2ecff', '#f2f9ff', '#7cc0ea', '#b3dcf5', '#fff6c9'],
  'Şehir ve Ulaşım': ['#d8e2ef', '#f4f7fb', '#9fb3cc', '#c4d2e3', '#ffe9b0'],
  'Zaman': ['#c9d7ff', '#fde8de', '#9aa9e8', '#c2cbf3', '#ffd98a'],
  'Doğa': ['#cdeeff', '#eefbe6', '#6cc04a', '#a6dc84', '#fff6c9'],
  'Vücut': ['#ffdfe6', '#fff4f2', '#f2a0b4', '#f8c8d3', '#fff0b3'],
  'Okul ve İş': ['#fff0c4', '#fffbec', '#e8c25a', '#f3dc95', '#ffffff'],
};
function sceneFor(category: string): React.CSSProperties {
  // each deck gets a stable scene picked from its name
  const palettes = Object.values(SCENES);
  let h = 0;
  for (const ch of category) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const s = SCENES[category] ?? palettes[h % palettes.length];
  return { ['--sky1' as string]: s[0], ['--sky2' as string]: s[1], ['--hill' as string]: s[2], ['--hill2' as string]: s[3], ['--sun' as string]: s[4] };
}

const GRADES: { g: Grade; label: string; ico: string; c: string; d: string }[] = [
  { g: 'again', label: 'Bilmedim', ico: '😣', c: '#ffc9bf', d: '#f0a596' },
  { g: 'hard', label: 'Zorlandım', ico: '🤔', c: '#ffe3a3', d: '#efc566' },
  { g: 'good', label: 'Bildim', ico: '🙂', c: '#cdeebc', d: '#a6d98e' },
  { g: 'easy', label: 'Kolaydı', ico: '😎', c: '#c4e6f7', d: '#93cbe6' },
];

export function Session({ route }: { route: SessionRoute }) {
  const { state, update, back, go } = useStore();
  const [queue, setQueue] = useState<Word[]>(() => {
    const words = allWords(state);
    if (route.mode === 'review') return buildReviewSession(words, state.progress);
    return buildLearnSession(words, state.progress, {
      level: route.level, category: route.category, favorites: route.favorites ? state.favorites : undefined,
    });
  });
  const [total] = useState(queue.length);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dir, setDir] = useState<'en-tr' | 'tr-en'>(route.direction ?? 'en-tr');
  const [doneCount, setDoneCount] = useState(0);
  const [stats, setStats] = useState({ known: 0, missed: 0, fresh: 0 });
  const requeued = useRef<Record<string, number>>({});
  const startXp = useRef(state.xp);
  const [finished, setFinished] = useState(queue.length === 0);
  const word = queue[idx];

  const say = useCallback((text: string) => { speak(text); }, []);

  useEffect(() => {
    if (word && !flipped && dir === 'en-tr' && state.settings.autoplay) say(word.en);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, dir]);

  const flip = () => {
    if (!word) return;
    sfx('flip');
    setFlipped((f) => !f);
    if (!flipped && dir === 'tr-en' && state.settings.autoplay) setTimeout(() => say(word.en), 250);
  };

  const grade = (g: Grade, e?: React.MouseEvent) => {
    if (!word || !flipped) return;
    const isNew = !state.progress[word.id];
    update((s) => answerWord(s, word.id, g));
    if (g === 'again') sfx('wrong'); else sfx('correct');
    const gained = isNew ? XP.newWord : g === 'again' ? XP.reviewWrong : XP.reviewCorrect;
    if (e) floatXp(gained, e.clientX, e.clientY - 20);
    setStats((s) => ({ known: s.known + (g !== 'again' ? 1 : 0), missed: s.missed + (g === 'again' ? 1 : 0), fresh: s.fresh + (isNew ? 1 : 0) }));

    let q = queue;
    if (g === 'again' && (requeued.current[word.id] ?? 0) < 2) {
      requeued.current[word.id] = (requeued.current[word.id] ?? 0) + 1;
      q = [...queue, word];
      setQueue(q);
    } else {
      setDoneCount((c) => c + 1);
    }
    setFlipped(false);
    if (idx + 1 >= q.length) {
      setTimeout(() => { setFinished(true); sfx('complete'); burst(); }, 250);
    } else {
      setTimeout(() => setIdx((i) => i + 1), 120);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && flipped) grade(GRADES[n - 1].g);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (finished) {
    const earned = state.xp - startXp.current;
    return (
      <div className="screen no-tabs pad stack center" style={{ paddingTop: 40 }}>
        {total === 0 ? (
          <>
            <Mascot size={150} mood="think" className="" />
            <h1 className="h1">{route.mode === 'review' ? 'Tekrar edilecek kelime yok!' : 'Bu bölüm tamamlandı!'}</h1>
            <p className="muted bold">{route.mode === 'review' ? 'Tüm kelimelerin zamanında. Yeni kelimeler öğrenmeye ne dersin?' : 'Bu gruptaki tüm kelimeleri öğrendin. Tekrarlar zamanı gelince burada olacak.'}</p>
            <button className="btn block" onClick={() => go({ name: 'learn' })}>Kelime Gruplarına Göz At</button>
            <button className="btn ghost block" onClick={back}>Geri Dön</button>
          </>
        ) : (
          <>
            <div style={{ margin: '0 auto' }}><Mascot size={160} mood="cheer" /></div>
            <h1 className="h1">Ders tamamlandı!</h1>
            <p className="muted bold">Ormanın biraz daha yeşerdi 🌱</p>
            <div className="stat-grid">
              <div className="stat-box"><div className="l">Kazanılan</div><div className="v" style={{ color: 'var(--yellow-dark)' }}>+{earned} XP</div></div>
              <div className="stat-box"><div className="l">Yeni kelime</div><div className="v" style={{ color: 'var(--green-dark)' }}>{stats.fresh}</div></div>
              <div className="stat-box"><div className="l">Doğruluk</div><div className="v" style={{ color: 'var(--blue)' }}>{Math.round((stats.known / Math.max(1, stats.known + stats.missed)) * 100)}%</div></div>
            </div>
            <button className="btn block" onClick={() => go({ name: 'quizRun', kind: 'en-tr', level: route.level })}>🎯 Quiz ile Pekiştir</button>
            <button className="btn ghost block" onClick={() => go({ name: 'forest' })}>🌳 Ormanıma Bak</button>
            <button className="link" style={{ marginTop: 6 }} onClick={() => go({ name: 'home' })}>Ana sayfaya dön</button>
          </>
        )}
      </div>
    );
  }

  const fav = state.favorites.includes(word.id);
  const prog = state.progress[word.id];
  const st = statusOf(prog);
  const front = dir === 'en-tr';
  const now = Date.now();

  return (
    <div className="screen no-tabs" style={{ background: 'linear-gradient(180deg, var(--cream) 0%, #e3f3d4 60%, #cfe9b9 100%)' }}>
      <div className="session-head">
        <button className="icon-btn" onClick={back} aria-label="Kapat"><IconX /></button>
        <Bar value={doneCount / total} className="grow" />
        <span className="bold small">{Math.min(doneCount + 1, total)} / {total}</span>
      </div>
      <div className="pad row between" style={{ marginTop: 4 }}>
        <div className="seg" style={{ width: 190 }}>
          <button className={dir === 'en-tr' ? 'on' : ''} onClick={() => { setDir('en-tr'); setFlipped(false); }}>EN → TR</button>
          <button className={dir === 'tr-en' ? 'on' : ''} onClick={() => { setDir('tr-en'); setFlipped(false); }}>TR → EN</button>
        </div>
        <span className="badge" style={{ background: `${STATUS_COLOR[st]}22`, color: STATUS_COLOR[st] }}>● {STATUS_LABEL[st]}</span>
      </div>

      <div className="flash-wrap">
        <div key={`${word.id}-${idx}`} className="card-enter"><div className={`flash ${flipped ? 'flipped' : ''}`} onClick={flip} role="button" aria-label="Kartı çevir">
          {/* FRONT */}
          <div className="face front">
            <div className="art" style={sceneFor(word.category)}>
              <svg className="hills" viewBox="0 0 340 58" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 30 Q60 6 130 26 T260 18 T340 24 V58 H0Z" fill="var(--hill2)" />
                <path d="M0 44 Q90 20 180 38 T340 34 V58 H0Z" fill="var(--hill)" />
              </svg>
              <i className="shadow" />
              {word.emoji ? <span>{word.emoji}</span> : <span className="letter">{word.en.charAt(0).toUpperCase()}</span>}
            </div>
            <button className="icon-btn" style={{ position: 'absolute', top: 10, right: 10, color: fav ? '#ef6b5b' : '#fff', zIndex: 2 }}
              onClick={(e) => { e.stopPropagation(); update((s) => toggleFavorite(s, word.id)); sfx('tap'); }} aria-label="Favori">
              <IconHeart filled={fav} size={26} />
            </button>
            <div className="stack center" style={{ padding: '18px 16px 0', alignItems: 'center', gap: 10, flex: 1 }}>
              <span className="badge" style={{ background: 'var(--cream-2)', color: 'var(--ink-2)' }}>{wordTag(word)}</span>
              <div className="word-big">{front ? word.en : word.tr}</div>
              {front && (
                <div className="phon">{word.phonetic}
                  <button className="speaker" onClick={(e) => { e.stopPropagation(); say(word.en); e.currentTarget.classList.remove('ping'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('ping'); }} aria-label="Dinle"><IconSpeaker size={20} /></button>
                </div>
              )}
              {!front && <div className="muted bold small">İngilizcesini hatırlıyor musun?</div>}
            </div>
            <div className="row" style={{ justifyContent: 'center', gap: 6, padding: 16, color: 'var(--ink-3)', fontWeight: 800, fontSize: 14 }}><IconFlip size={18} /> Kartı çevir</div>
          </div>
          {/* BACK */}
          <div className="face back">
            <div className="stack center" style={{ padding: '30px 18px 0', alignItems: 'center', gap: 10, flex: 1, justifyContent: word.example ? undefined : 'center' }}>
              <button className="speaker big" onClick={(e) => { e.stopPropagation(); say(word.en); }} aria-label="Dinle"><IconSpeaker size={28} /></button>
              <div className="word-big" style={{ color: 'var(--green-deep)' }}>{front ? word.tr : word.en}</div>
              <div className="muted bold">{[front ? word.en : word.phonetic, POS_LABEL[word.pos]].filter(Boolean).join(' · ')}</div>
            </div>
            {word.example && <div className="example-box">
              <div className="tiny muted bold" style={{ marginBottom: 4 }}>Örnek Cümle</div>
              <div onClick={(e) => { e.stopPropagation(); say(word.example); }} style={{ cursor: 'pointer' }}>{highlight(word.example, word.en)} 🔊</div>
              <div className="small muted" style={{ marginTop: 4, fontWeight: 600 }}>{word.exampleTr}</div>
            </div>}
          </div>
        </div></div>
      </div>

      {flipped ? (
        <div className="grade-row">
          {GRADES.map((g, i) => (
            <button key={g.g} className="grade" style={{ ['--c' as string]: g.c, ['--d' as string]: g.d }} onClick={(e) => grade(g.g, e)}>
              <span className="g-ico">{g.ico}</span>{g.label}
              <small>{formatDue(schedule(prog, word.id, g.g, now), now)} · {i + 1}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="pad" style={{ paddingTop: 18 }}>
          <button className="btn block" onClick={flip}>Cevabı Göster</button>
          <div className="center tiny muted bold" style={{ marginTop: 10 }}>Boşluk tuşu ile çevir · 1-4 ile değerlendir</div>
        </div>
      )}
    </div>
  );
}
