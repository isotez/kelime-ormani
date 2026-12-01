import { useEffect, useState } from 'react';
import { useStore } from '../lib/store';
import { finishOnboarding, shiftEvent, type GameEvent } from '../lib/engine';
import { ACHIEVEMENTS, GOAL_OPTIONS, GOAL_REWARD, STREAK_REWARDS } from '../lib/gamification';
import { RARITY_COLOR, RARITY_LABEL, SPECIES } from '../lib/forest';
import { Mascot } from '../components/Mascot';
import { TreeIcon } from '../components/TreeArt';
import { burst } from '../components/ui';
import { Flame } from '../components/Icons';
import { sfx } from '../lib/audio';

/** Shows queued game events (level-ups, streaks, achievements…) — never during an active lesson or quiz. */
export function EventLayer() {
  const { state, update, route, go } = useStore();
  const busy = route.name === 'session' || route.name === 'quizRun';
  const ev = busy ? undefined : state.events[0];
  const [toast, setToast] = useState<GameEvent | null>(null);

  useEffect(() => {
    if (!ev) return;
    if (ev.kind === 'tree') {
      // planting is celebrated with a light toast, not a blocking modal
      setToast(ev);
      sfx('plant');
      update(shiftEvent);
      return;
    }
    sfx(ev.kind === 'levelup' ? 'level' : 'complete');
    setTimeout(() => burst(window.innerWidth / 2, window.innerHeight / 3, 48), 150);
  }, [ev]); // eslint-disable-line react-hooks/exhaustive-deps

  // the toast owns its own timer so dequeuing the event doesn't cancel it
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const close = () => update(shiftEvent);

  return (
    <>
      {toast?.kind === 'tree' && (
        <div className="toast" onClick={() => go({ name: 'forest' })}>
          <TreeIcon species={toast.species} stage={1} size={36} />
          <span className="grow">Ormanına yeni bir {SPECIES[toast.species].name} fidanı dikildi!</span>
          <span>🌱</span>
        </div>
      )}
      {ev && ev.kind !== 'tree' && (
        <div className="overlay" onClick={close}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="rays" />
            <EventBody ev={ev} />
            <button className="btn block" style={{ marginTop: 18 }} onClick={close}>Devam Et</button>
          </div>
        </div>
      )}
    </>
  );
}

function EventBody({ ev }: { ev: GameEvent }) {
  const { state } = useStore();
  switch (ev.kind) {
    case 'levelup':
      return (
        <>
          <div style={{ display: 'flex', justifyContent: 'center' }}><Mascot size={130} mood="cheer" /></div>
          <div className="bold" style={{ color: 'var(--yellow-dark)', letterSpacing: 2, fontSize: 13 }}>SEVİYE ATLADIN!</div>
          <div className="big-num" style={{ color: 'var(--green-dark)' }}>{ev.level}</div>
          <p className="muted bold small" style={{ marginTop: 8 }}>Her seviye yeni ağaç türlerinin kapısını aralar. Böyle devam!</p>
        </>
      );
    case 'streak': {
      const next = STREAK_REWARDS.find((r) => r.days > ev.days);
      return (
        <>
          <div className="row" style={{ justifyContent: 'center', gap: 4 }}>
            <Flame size={86} />
            <span className="big-num" style={{ color: 'var(--orange)' }}>{ev.days}</span>
          </div>
          <div className="h2" style={{ color: 'var(--orange-dark)' }}>Günlük Seri!</div>
          <p className="muted bold small" style={{ marginTop: 6 }}>
            {ev.days === 1 ? 'Yeni bir seri başladı. Yarın da gel, alevi büyütelim!' : 'Harika gidiyorsun! Bu seriyi sürdürmeye devam et.'}
          </p>
          <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 14 }}>
            {STREAK_REWARDS.slice(0, 5).map((r) => {
              const got = state.streak.rewarded.includes(r.days);
              return (
                <div key={r.days} className="center" style={{ opacity: got ? 1 : 0.5 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 14, background: got ? 'var(--yellow-soft)' : '#fff', display: 'grid', placeItems: 'center', border: '2px solid var(--line)' }}>
                    {r.seed ? <TreeIcon species={r.seed} size={36} /> : '🎁'}
                  </div>
                  <div className="tiny bold" style={{ color: 'var(--orange-dark)', marginTop: 3 }}>{r.days}</div>
                </div>
              );
            })}
          </div>
          {next && <div className="tiny muted bold" style={{ marginTop: 10 }}>{next.days - ev.days} gün sonra: {next.label} + {next.leaves} 🍃</div>}
        </>
      );
    }
    case 'achievement': {
      const a = ACHIEVEMENTS.find((x) => x.id === ev.id)!;
      return (
        <>
          <div className="bold" style={{ color: 'var(--yellow-dark)', letterSpacing: 2, fontSize: 13, marginBottom: 12 }}>YENİ BAŞARI</div>
          <div className="ach"><div className="ach-medal" style={{ ['--mc' as string]: a.color, width: 110, height: 110, fontSize: 52 }}>{a.icon}</div></div>
          <div className="h2" style={{ marginTop: 12 }}>{a.title}</div>
          <p className="muted bold small">{a.desc}</p>
          <div className="badge" style={{ background: 'var(--green-soft)', color: 'var(--green-deep)', marginTop: 10, fontSize: 13 }}>+{a.reward} 🍃 yaprak</div>
        </>
      );
    }
    case 'seed': {
      const sp = SPECIES[ev.species];
      return (
        <>
          <div className="bold" style={{ color: RARITY_COLOR[sp.rarity], letterSpacing: 2, fontSize: 13 }}>{RARITY_LABEL[sp.rarity].toUpperCase()} TOHUM!</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}><TreeIcon species={ev.species} size={150} /></div>
          <div className="h2">{sp.name} tohumu</div>
          <p className="muted bold small">{ev.from} ödülü! Ormanına gidip hemen dikebilirsin.</p>
        </>
      );
    }
    case 'goal':
      return (
        <>
          <div style={{ display: 'flex', justifyContent: 'center' }}><Mascot size={130} mood="cheer" /></div>
          <div className="h2">Günlük hedef tamam! 🎉</div>
          <p className="muted bold small">Bugün {state.dailyGoal} kelime çalıştın.</p>
          <div className="badge" style={{ background: 'var(--yellow-soft)', color: 'var(--yellow-dark)', marginTop: 10, fontSize: 13 }}>+{GOAL_REWARD.xp} XP · +{GOAL_REWARD.leaves} 🍃</div>
        </>
      );
    default:
      return null;
  }
}

export function Onboarding() {
  const { update } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(10);
  return (
    <div className="screen no-tabs pad stack" style={{ paddingTop: 40, background: 'linear-gradient(180deg, #dff3cf, var(--cream) 50%)' }}>
      {step === 0 ? (
        <div key="s0" className="stack center page" style={{ alignItems: 'center', gap: 16 }}>
          <Mascot size={180} mood="wave" />
          <h1 className="h1">Kelime Ormanı'na hoş geldin!</h1>
          <p className="muted bold">Ben Filiz. Öğrendiğin her İngilizce kelime, birlikte büyüteceğimiz ormana yeni bir fidan olacak.</p>
          <div className="card stack" style={{ textAlign: 'left', width: '100%', gap: 10 }}>
            {[['🃏', 'Kartlarla öğren, akıllı tekrarla unutma'], ['🎯', 'Quizlerle pekiştir, XP kazan'], ['🔥', 'Seriyi koru, nadir tohumlar topla'], ['🌳', 'Kelimelerle kendi ormanını büyüt']].map(([i, t]) => (
              <div key={t} className="row bold small"><span style={{ fontSize: 22 }}>{i}</span>{t}</div>
            ))}
          </div>
          <button className="btn block" onClick={() => setStep(1)}>Başlayalım</button>
        </div>
      ) : (
        <div key="s1" className="stack page" style={{ gap: 16 }}>
          <div className="row"><Mascot size={80} mood="think" /><div className="speech" style={{ flex: 1 }}><b>Seni tanıyalım</b>Sana nasıl seslenelim, günde kaç kelime çalışmak istersin?</div></div>
          <label className="field">Adın<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Adını yaz" maxLength={20} autoFocus /></label>
          <div className="field">Günlük hedefin
            <div className="stack" style={{ gap: 8 }}>
              {GOAL_OPTIONS.map((g) => (
                <button key={g.value} className={`option ${goal === g.value ? 'sel' : ''}`} onClick={() => setGoal(g.value)}>
                  <span className="grow">{g.label}</span><span className="small muted bold">{g.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <button className="btn block" onClick={() => { update((s) => finishOnboarding(s, name, goal)); sfx('complete'); burst(); }}>Ormanımı Kur 🌱</button>
        </div>
      )}
    </div>
  );
}
