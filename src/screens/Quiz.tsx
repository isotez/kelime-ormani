import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { IBolt, IHeadphones, IKeyboard, IPuzzle, ITrophy } from '../components/GameIcons';
import { useStore } from '../lib/store';
import { allWords, answerWord, completeQuiz, today, type ActivityKind } from '../lib/engine';
import { buildChoiceQuestions, checkTyped, quizPool, shuffle, type ChoiceQuestion, type QuizKind } from '../lib/session';
import { POS_LABEL, type CEFR, type Word } from '../data/types';
import { sfx, speak } from '../lib/audio';
import { XP } from '../lib/gamification';
import { Bar, burst, floatXp, TopBar } from '../components/ui';
import { IconCheck, IconSpeaker, IconX } from '../components/Icons';
import { Mascot } from '../components/Mascot';

const LangPair = ({ from, to, c }: { from: string; to: string; c: string }) => (
  <span className="lang-pair" style={{ color: c }}><b>{from}</b><i>→</i><b>{to}</b></span>
);

export const QUIZ_TYPES: { kind: QuizKind; title: string; desc: string; ico: ReactNode; bg: string; xp: string }[] = [
  { kind: 'en-tr', title: 'İngilizce → Türkçe', desc: 'Kelimenin Türkçe karşılığını seç', ico: <LangPair from="EN" to="TR" c="var(--green-deep)" />, bg: 'var(--green-soft)', xp: '+60 XP' },
  { kind: 'tr-en', title: 'Türkçe → İngilizce', desc: 'Doğru İngilizce kelimeyi bul', ico: <LangPair from="TR" to="EN" c="var(--red-dark)" />, bg: 'var(--red-soft)', xp: '+60 XP' },
  { kind: 'listening', title: 'Dinleme', desc: 'Duyduğun kelimenin anlamını seç', ico: <IHeadphones size={32} />, bg: 'var(--blue-soft)', xp: '+60 XP' },
  { kind: 'typing', title: 'Yazma', desc: 'Türkçesi verilen kelimeyi İngilizce yaz', ico: <IKeyboard size={32} />, bg: '#efe6fb', xp: '+60 XP' },
  { kind: 'matching', title: 'Eşleştirme', desc: 'Kelimeleri anlamlarıyla eşleştir', ico: <IPuzzle size={32} />, bg: 'var(--yellow-soft)', xp: '+60 XP' },
  { kind: 'speed', title: 'Hız Turu', desc: 'Her soru için 8 saniye, hızlı ol!', ico: <IBolt size={32} />, bg: '#ffe6d6', xp: '+75 XP' },
];

export function QuizHub() {
  const { state, go } = useStore();
  const [deck, setDeck] = useState<string | undefined>();
  const d = today(state);
  return (
    <div className="screen">
      <TopBar />
      <div className="pad">
        <div className="row" style={{ margin: '8px 0 14px', alignItems: 'flex-end' }}>
          <div className="grow">
            <h1 className="h1">Quiz</h1>
            <p className="muted bold small">Öğrendiklerini test et, ekstra XP kazan.</p>
          </div>
          <Mascot size={74} mood="think" />
        </div>
        <div className="card row" style={{ gap: 14, background: 'linear-gradient(135deg, #fff7dc, #fffdf8)' }}>
          <ITrophy size={38} />
          <div className="grow">
            <div className="bold">Bugün {d.quizzes} quiz tamamladın</div>
            <div className="tiny muted bold">Toplam {state.totals.quizzes} quiz · {state.totals.perfect} hatasız</div>
          </div>
        </div>
        <div className="chips" style={{ marginTop: 14 }}>
          <button className={`chip ${!deck ? 'on' : ''}`} onClick={() => setDeck(undefined)}>Tüm destelerim</button>
          {state.decks.map((dk) => (
            <button key={dk.name} className={`chip ${deck === dk.name ? 'on' : ''}`} onClick={() => setDeck(dk.name)}>{dk.emoji} {dk.name}</button>
          ))}
        </div>
        <div className="stack" style={{ marginTop: 8 }}>
          {QUIZ_TYPES.map((t, i) => (
            <button key={t.kind} className="quiz-type page" style={{ animationDelay: `${i * 0.04}s` }} onClick={() => go({ name: 'quizRun', kind: t.kind, category: deck })}>
              <span className="qt-ico" style={{ background: t.bg }}>{t.ico}</span>
              <div className="grow"><div className="h3">{t.title}</div><div className="small muted bold">{t.desc}</div></div>
              <span className="badge" style={{ background: 'var(--yellow-soft)', color: 'var(--yellow-dark)' }}>{t.xp}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Runner ────────────────────────────────────────────────────────────────
const N = 10;
const SPEED_SECONDS = 8;

interface Result { word: Word; ok: boolean }

export function QuizRun({ kind, level, category }: { kind: QuizKind; level?: CEFR; category?: string }) {
  const { state, update, back, go } = useStore();
  const [runId, setRunId] = useState(0);
  const words = useMemo(() => allWords(state), []); // eslint-disable-line react-hooks/exhaustive-deps
  const targets = useMemo(() => quizPool(words, state.progress, N, { level, category }), [runId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [results, setResults] = useState<Result[] | null>(null);
  const startXp = useRef(state.xp);

  const record = (w: Word, ok: boolean, close = false) => update((s) => answerWord(s, w.id, ok ? (close ? 'hard' : 'good') : 'again'));

  const finish = (res: Result[]) => {
    const correct = res.filter((r) => r.ok).length;
    const activity: ActivityKind = kind === 'listening' ? 'listening' : kind === 'typing' ? 'typing' : kind === 'matching' ? 'matching' : 'choice';
    update((s) => completeQuiz(s, activity, correct, res.length));
    setResults(res);
    sfx('complete');
    if (correct / res.length >= 0.7) setTimeout(() => burst(), 200);
  };

  const restart = () => { setResults(null); startXp.current = state.xp; setRunId((r) => r + 1); };

  if (results) {
    const correct = results.filter((r) => r.ok).length;
    const pct = correct / results.length;
    const earned = state.xp - startXp.current;
    const wrong = results.filter((r) => !r.ok);
    return (
      <div className="screen no-tabs pad stack center" style={{ paddingTop: 30 }}>
        <div style={{ margin: '0 auto' }}><Mascot size={140} mood={pct >= 0.7 ? 'cheer' : pct >= 0.4 ? 'happy' : 'sad'} /></div>
        <h1 className="h1">{pct === 1 ? 'Kusursuz! 💯' : pct >= 0.7 ? 'Harika iş!' : pct >= 0.4 ? 'İyi deneme!' : 'Pratik yapmaya devam!'}</h1>
        <div className="stat-grid">
          <div className="stat-box"><div className="l">Doğru</div><div className="v" style={{ color: 'var(--green-dark)' }}>{correct}/{results.length}</div></div>
          <div className="stat-box"><div className="l">Kazanılan</div><div className="v" style={{ color: 'var(--yellow-dark)' }}>+{earned} XP</div></div>
          <div className="stat-box"><div className="l">Başarı</div><div className="v" style={{ color: 'var(--blue)' }}>{Math.round(pct * 100)}%</div></div>
        </div>
        {wrong.length > 0 && (
          <div className="card" style={{ textAlign: 'left', padding: '6px 14px' }}>
            <div className="bold small" style={{ padding: '8px 0' }}>Tekrar etmen gerekenler</div>
            {wrong.map((r, i) => (
              <div key={i} className="word-row">
                <div className="w-emoji">{r.word.emoji || r.word.en.charAt(0).toUpperCase()}</div>
                <div className="grow"><div className="bold">{r.word.en}</div><div className="small muted bold">{r.word.tr}</div></div>
                <button className="icon-btn" onClick={() => speak(r.word.en)}><IconSpeaker size={20} /></button>
              </div>
            ))}
            <div className="tiny muted bold" style={{ padding: '6px 0 10px' }}>Bu kelimeler daha sık karşına çıkacak.</div>
          </div>
        )}
        <button className="btn block" onClick={restart}>Tekrar Oyna</button>
        <button className="btn ghost block" onClick={() => go({ name: 'quiz' })}>Başka Quiz Seç</button>
        <button className="link" onClick={() => go({ name: 'home' })}>Ana sayfaya dön</button>
      </div>
    );
  }

  if (targets.length < 4) {
    return (
      <div className="screen no-tabs pad stack center" style={{ paddingTop: 60 }}>
        <Mascot size={140} mood="think" />
        <h1 className="h2">Quiz için en az 4 kelime gerekli</h1>
        <p className="muted bold small">Bu destede {targets.length} kelime var. Biraz daha kelime ekleyip tekrar dene.</p>
        <button className="btn block" onClick={() => go({ name: 'learn' })}>Destelerime Git</button>
        <button className="btn ghost block" onClick={back}>Geri Dön</button>
      </div>
    );
  }

  const common = { targets, all: words, record, finish, onClose: back, autoplay: state.settings.autoplay };
  if (kind === 'matching') return <MatchingQuiz key={runId} {...common} />;
  if (kind === 'typing') return <TypingQuiz key={runId} {...common} />;
  return <ChoiceQuiz key={runId} {...common} kind={kind} />;
}

interface RunnerProps {
  targets: Word[];
  all: Word[];
  record: (w: Word, ok: boolean, close?: boolean) => void;
  finish: (r: Result[]) => void;
  onClose: () => void;
  autoplay: boolean;
}

function RunHead({ value, label, onClose, extra }: { value: number; label: string; onClose: () => void; extra?: React.ReactNode }) {
  return (
    <div className="session-head">
      <button className="icon-btn" onClick={onClose} aria-label="Kapat"><IconX /></button>
      <Bar value={value} className="grow" />
      {extra}
      <span className="bold small">{label}</span>
    </div>
  );
}

function Combo({ n }: { n: number }) {
  if (n < 2) return null;
  return <span key={n} className="badge page" style={{ background: '#ffe6d6', color: 'var(--orange-dark)' }}>🔥 {n} seri</span>;
}

function Feedback({ ok, word, note, onNext }: { ok: boolean; word: Word; note?: string; onNext: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); onNext(); } };
    const t = setTimeout(() => window.addEventListener('keydown', onKey), 50);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [onNext]);
  return (
    <div className={`feedback ${ok ? 'ok' : 'bad'}`}>
      <div className="row" style={{ marginBottom: 12 }}>
        <span style={{ width: 40, height: 40, borderRadius: '50%', background: ok ? 'var(--green)' : 'var(--red)', color: '#fff', display: 'grid', placeItems: 'center' }}>{ok ? <IconCheck /> : <IconX />}</span>
        <div className="grow">
          <div className="h3">{ok ? (note ?? 'Doğru! Harika!') : 'Doğru cevap:'}</div>
          <div className="bold small">{word.en} = {word.tr}</div>
        </div>
        <button className="icon-btn" onClick={() => speak(word.en)} style={{ color: 'inherit' }}><IconSpeaker /></button>
      </div>
      <button className={`btn block ${ok ? '' : 'red'}`} onClick={onNext}>Devam Et</button>
    </div>
  );
}

function ChoiceQuiz({ targets, all, record, finish, onClose, autoplay, kind }: RunnerProps & { kind: QuizKind }) {
  const questions: (ChoiceQuestion & { mode: 'en-tr' | 'tr-en' | 'listening' })[] = useMemo(() =>
    buildChoiceQuestions(targets, all).map((q, i) => ({
      ...q, mode: kind === 'speed' ? (i % 2 ? 'tr-en' : 'en-tr') : (kind as 'en-tr' | 'tr-en' | 'listening'),
    })), [targets, all, kind]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [combo, setCombo] = useState(0);
  const [time, setTime] = useState(SPEED_SECONDS);
  const q = questions[i];
  const speed = kind === 'speed';

  useEffect(() => {
    if ((q.mode === 'listening' || (q.mode === 'en-tr' && autoplay)) && !checked) setTimeout(() => speak(q.word.en), 250);
    setTime(SPEED_SECONDS);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!speed || checked) return;
    if (time <= 0) { check(null); return; }
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [time, speed, checked]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = (choice: string | null, ev?: { x: number; y: number }) => {
    if (checked) return;
    const ok = choice === q.word.id;
    setSel(choice);
    setChecked(true);
    record(q.word, ok);
    setResults((r) => [...r, { word: q.word, ok }]);
    setCombo((c) => (ok ? c + 1 : 0));
    if (ok) { sfx('correct'); if (ev) floatXp(XP.reviewCorrect, ev.x, ev.y); } else sfx('wrong');
  };

  const next = () => {
    if (i + 1 >= questions.length) { finish(results); return; }
    setI(i + 1); setSel(null); setChecked(false);
  };

  const label = (w: Word) => (q.mode === 'tr-en' ? w.en : w.tr);

  return (
    <div className="screen no-tabs" style={{ paddingBottom: 200 }}>
      <RunHead value={(i + (checked ? 1 : 0)) / questions.length} label={`${i + 1} / ${questions.length}`} onClose={onClose}
        extra={speed ? (
          <div className="timer">
            <svg width="44" height="44"><circle cx="22" cy="22" r="18" stroke="#ede7d5" strokeWidth="5" fill="none" />
              <circle cx="22" cy="22" r="18" stroke={time <= 3 ? 'var(--red)' : 'var(--orange)'} strokeWidth="5" fill="none" strokeLinecap="round"
                strokeDasharray={113} strokeDashoffset={113 * (1 - time / SPEED_SECONDS)} style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
            <span style={{ color: time <= 3 ? 'var(--red)' : undefined }}>{time}</span>
          </div>
        ) : null} />
      <div key={i} className="pad stack page" style={{ gap: 16, marginTop: 6 }}>
        <div className="row between"><span className="small bold muted">{q.mode === 'listening' ? 'Dinle ve anlamını seç' : q.mode === 'tr-en' ? 'İngilizcesini seç' : 'Türkçe karşılığını seç'}</span><Combo n={combo} /></div>
        <div className="card center stack" style={{ alignItems: 'center', padding: '22px 16px', gap: 8 }}>
          {q.mode === 'listening' ? (
            <>
              <button className="speaker big" style={{ width: 90, height: 90 }} onClick={() => speak(q.word.en)} aria-label="Tekrar dinle"><IconSpeaker size={40} /></button>
              <button className="link" onClick={() => speak(q.word.en, 0.6)}>🐢 Yavaş dinle</button>
              {checked && <div className="h2 page">{q.word.en}</div>}
            </>
          ) : (
            <>
              {q.word.emoji && <div style={{ fontSize: 54 }}>{q.word.emoji}</div>}
              <div className="h2" style={{ fontSize: 26 }}>“{q.mode === 'tr-en' ? q.word.tr : q.word.en}”</div>
              <div className="row tiny bold muted">{POS_LABEL[q.word.pos]}
                {q.mode === 'en-tr' && <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => speak(q.word.en)}><IconSpeaker size={18} /></button>}
              </div>
            </>
          )}
        </div>
        <div className="stack" style={{ gap: 10 }}>
          {q.options.map((o, k) => {
            const cls = checked ? (o.id === q.word.id ? 'right' : o.id === sel ? 'wrong' : '') : sel === o.id ? 'sel' : '';
            return (
              <button key={o.id} className={`option ${cls}`} disabled={checked}
                onClick={(e) => { sfx('tap'); if (speed) check(o.id, { x: e.clientX, y: e.clientY }); else setSel(o.id); }}>
                <span className="key">{k + 1}</span>
                <span className="grow">{label(o)}</span>
                {checked && o.id === q.word.id && <IconCheck />}
              </button>
            );
          })}
        </div>
        {!speed && !checked && <button className="btn block" disabled={!sel} onClick={(e) => check(sel, { x: e.clientX, y: e.clientY })}>Kontrol Et</button>}
      </div>
      {checked && <Feedback ok={sel === q.word.id} word={q.word} onNext={next} note={combo >= 3 ? `${combo} doğru üst üste! 🔥` : undefined} />}
    </div>
  );
}

function TypingQuiz({ targets, record, finish, onClose }: RunnerProps) {
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [verdict, setVerdict] = useState<null | 'exact' | 'close' | 'wrong'>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [hint, setHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const w = targets[i];

  useEffect(() => { inputRef.current?.focus(); }, [i]);

  const check = () => {
    if (!val.trim() || verdict) return;
    const v = checkTyped(val, w.en);
    setVerdict(v);
    const ok = v !== 'wrong';
    record(w, ok, v === 'close' || hint);
    setResults((r) => [...r, { word: w, ok }]);
    sfx(ok ? 'correct' : 'wrong');
    speak(w.en);
  };
  const next = () => {
    if (i + 1 >= targets.length) { finish(results); return; }
    setI(i + 1); setVal(''); setVerdict(null); setHint(false);
  };

  return (
    <div className="screen no-tabs" style={{ paddingBottom: 200 }}>
      <RunHead value={(i + (verdict ? 1 : 0)) / targets.length} label={`${i + 1} / ${targets.length}`} onClose={onClose} />
      <div key={i} className="pad stack page" style={{ gap: 16, marginTop: 6 }}>
        <span className="small bold muted">İngilizcesini yaz</span>
        <div className="card center stack" style={{ alignItems: 'center', padding: '22px 16px', gap: 6 }}>
          {w.emoji && <div style={{ fontSize: 54 }}>{w.emoji}</div>}
          <div className="h2" style={{ fontSize: 26 }}>{w.tr}</div>
          <div className="tiny bold muted">{POS_LABEL[w.pos]}</div>
          <div className="small muted" style={{ marginTop: 6 }}>{w.exampleTr}</div>
        </div>
        <input ref={inputRef} className="typing-input" value={val} disabled={!!verdict} placeholder="Cevabını yaz…"
          autoCapitalize="off" autoCorrect="off" spellCheck={false}
          onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()} />
        {!verdict && (
          <div className="row">
            <button className="btn ghost sm" onClick={() => setHint(true)} disabled={hint}>💡 İpucu</button>
            {hint && <span className="bold" style={{ letterSpacing: 3 }}>{w.en[0]}{w.en.slice(1).replace(/[a-z]/gi, '_')}</span>}
          </div>
        )}
        {!verdict && <button className="btn block" disabled={!val.trim()} onClick={check}>Kontrol Et</button>}
      </div>
      {verdict && <Feedback ok={verdict !== 'wrong'} word={w} onNext={next} note={verdict === 'close' ? `Neredeyse! Doğrusu: ${w.en}` : undefined} />}
    </div>
  );
}

function MatchingQuiz({ targets, record, finish, onClose }: RunnerProps) {
  const rounds = useMemo(() => [targets.slice(0, 5), targets.slice(5, 10)].filter((r) => r.length >= 2), [targets]);
  const [round, setRound] = useState(0);
  const words = rounds[round];
  const [left] = useState(() => rounds.map((r) => shuffle(r)));
  const [right] = useState(() => rounds.map((r) => shuffle(r)));
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const [good, setGood] = useState<string[]>([]);
  const missed = useRef(new Set<string>());
  const [seconds, setSeconds] = useState(0);
  const done = useRef<Result[]>([]);

  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      const w = words.find((x) => x.id === selL)!;
      sfx('correct');
      setGood([selL]);
      const ok = !missed.current.has(w.id);
      record(w, ok);
      done.current.push({ word: w, ok });
      setTimeout(() => {
        setMatched((m) => [...m, selL]);
        setGood([]);
      }, 350);
    } else {
      sfx('wrong');
      missed.current.add(selL);
      setBad([`l-${selL}`, `r-${selR}`]);
      setTimeout(() => setBad([]), 450);
    }
    setSelL(null); setSelR(null);
  }, [selL, selR]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (matched.length && matched.length === words.length) {
      setTimeout(() => {
        if (round + 1 < rounds.length) { setRound(round + 1); setMatched([]); }
        else finish(done.current);
      }, 450);
    }
  }, [matched]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = rounds.reduce((a, r) => a + r.length, 0);
  const progress = (rounds.slice(0, round).reduce((a, r) => a + r.length, 0) + matched.length) / total;

  const tile = (w: Word, side: 'l' | 'r') => {
    const id = `${side}-${w.id}`;
    const sel = side === 'l' ? selL === w.id : selR === w.id;
    const cls = matched.includes(w.id) ? 'done' : good.includes(w.id) ? 'good' : bad.includes(id) ? 'bad' : sel ? 'sel' : '';
    return (
      <button key={id} className={`match-tile ${cls}`} onClick={() => {
        sfx('tap');
        if (side === 'l') { setSelL(w.id); if (side === 'l') speak(w.en); } else setSelR(w.id);
      }}>{side === 'l' ? w.en : w.tr}</button>
    );
  };

  return (
    <div className="screen no-tabs">
      <RunHead value={progress} label={`⏱ ${seconds}s`} onClose={onClose} />
      <div key={round} className="pad stack page" style={{ gap: 14, marginTop: 6 }}>
        <div className="row between"><span className="small bold muted">Eşleri bul</span><span className="badge" style={{ background: 'var(--yellow-soft)', color: 'var(--yellow-dark)' }}>Tur {round + 1}/{rounds.length}</span></div>
        <div className="match-grid">
          <div className="stack" style={{ gap: 10 }}>{left[round].map((w) => tile(w, 'l'))}</div>
          <div className="stack" style={{ gap: 10 }}>{right[round].map((w) => tile(w, 'r'))}</div>
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}><Mascot size={90} mood={bad.length ? 'sad' : good.length ? 'cheer' : 'think'} /></div>
      </div>
    </div>
  );
}
