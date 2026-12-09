import { useStore } from '../lib/store';
import { claimMission, dayKey, learnedCount, level, liveStreak, masteredCount, MY_LEVEL, today } from '../lib/engine';
import { missionsFor } from '../lib/gamification';
import { dueQueue } from '../lib/srs';
import { currentSeason, fruitingIds } from '../lib/forest';
import { Mascot } from '../components/Mascot';
import { ForestScene, Landscape } from '../components/Scenes';
import { AnimatedNumber, Bar, burst, floatXp, Ring, TopBar } from '../components/ui';
import { IconArrow, Leaf } from '../components/Icons';
import { sfx } from '../lib/audio';
import { IBook, ICards, IClock, ICrown, IFlame, IGift, IPuzzle, IRepeat, ISprout, IStar, ITarget, ITree, MISSION_ICON } from '../components/GameIcons';

function greeting(name: string) {
  const h = new Date().getHours();
  const part = h < 6 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  return `${part}, ${name}!`;
}

export function Home() {
  const { state, update, go } = useStore();
  const d = today(state);
  const done = d.newWords + d.reviews;
  const goalPct = done / state.dailyGoal;
  const due = dueQueue(state.progress).length;
  const streak = liveStreak(state);
  const lv = level(state);
  const missions = missionsFor(dayKey());
  const season = state.forest.season === 'auto' ? currentSeason() : state.forest.season;
  const hasWords = state.customWords.length > 0;

  const message =
    !hasWords ? 'Ben Filiz! Önce bir deste oluştur. Öğrendiğin her kelimeyle ormanımıza bir fidan dikeceğiz.'
      : d.goalClaimed ? 'Bugünkü hedefini tamamladın! Ormanın sana teşekkür ediyor.'
        : due > 0 ? `${due} kelime tekrar zamanını bekliyor. Hadi onları sulayalım!`
          : done > 0 ? `Harika gidiyorsun! Hedefe ${Math.max(0, state.dailyGoal - done)} kelime kaldı.`
            : learnedCount(state) === 0 ? 'Destelerin hazır. İlk kartını çevir, ilk fidanını dik!'
              : `Bugün ${state.dailyGoal} kelime ile ormanını büyütelim.`;

  const startLearning = () => (hasWords ? go({ name: 'session', mode: 'learn', level: MY_LEVEL }) : go({ name: 'learn' }));

  return (
    <div className="screen">
      <div className="hero" style={{ height: 330 }}>
        <Landscape season={season} trees={state.forest.trees.length} />
        <div className="hero-content">
          <TopBar transparent />
          <div className="pad" style={{ display: 'flex', alignItems: 'flex-end', gap: 6, marginTop: 6 }}>
            <div style={{ width: 132, flex: 'none', marginTop: 70 }}><Mascot size={128} mood={d.goalClaimed ? 'cheer' : 'wave'} /></div>
            <div className="speech" style={{ marginBottom: 100 }}>
              <b>{greeting(state.name)}</b>
              {message}
            </div>
          </div>
        </div>
      </div>

      <div className="pad stack" style={{ marginTop: -64, position: 'relative', zIndex: 2 }}>
        <div className="card goal-card" style={{ boxShadow: 'var(--shadow)' }}>
          <Ring value={goalPct}>{d.goalClaimed ? <IGift size={30} /> : <ISprout size={30} />}</Ring>
          <div className="grow">
            <div className="muted bold small">Günlük Hedef</div>
            <div className="h2"><AnimatedNumber value={Math.min(done, state.dailyGoal)} /> / {state.dailyGoal} <span className="small muted">kelime</span></div>
            <Bar value={goalPct} className="yellow thin" style={{ marginTop: 8 }} />
          </div>
          <div className="center" style={{ minWidth: 54 }}>
            <div className={streak ? 'flame' : ''} style={{ display: 'flex', justifyContent: 'center' }}><IFlame size={34} dim={!streak} /></div>
            <div className="tiny bold" style={{ color: streak ? 'var(--orange)' : 'var(--ink-3)' }}>{streak} gün</div>
          </div>
        </div>

        <button className="btn block" onClick={startLearning}>
          {!hasWords ? 'İlk Desteni Oluştur' : learnedCount(state) === 0 ? 'Derslere Başla' : 'Öğrenmeye Devam Et'} <IconArrow size={20} />
        </button>
        {due > 0 && (
          <button className="btn yellow block" onClick={() => go({ name: 'session', mode: 'review' })}>
            <IRepeat size={24} /> Günlük Tekrar · {due} kelime
          </button>
        )}

        <div className="quick-grid">
          {[
            { ico: <ICards />, label: 'Kartlar', bg: 'var(--green-soft)', on: () => go({ name: 'learn' }) },
            { ico: <ITarget />, label: 'Quiz', bg: 'var(--blue-soft)', on: () => go({ name: 'quiz' }) },
            { ico: <IPuzzle />, label: 'Eşleştir', bg: 'var(--yellow-soft)', on: () => go({ name: 'quizRun', kind: 'matching' }) },
            { ico: <ITree />, label: 'Ormanım', bg: '#e9f4e3', on: () => go({ name: 'forest' }) },
          ].map((q) => (
            <button key={q.label} className="quick" onClick={q.on}>
              <span className="q-ico" style={{ background: q.bg }}>{q.ico}</span>{q.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pad">
        <div className="section-title"><h2>Günlük Görevler</h2><span className="tiny muted bold">Her gün yenilenir</span></div>
        <div className="card" style={{ padding: '4px 16px' }}>
          {missions.map((m) => {
            const cur = Math.min(d[m.stat] as number, m.target);
            const complete = cur >= m.target;
            const claimed = d.claimed.includes(m.id);
            const MIcon = MISSION_ICON[m.id] ?? ISprout;
            return (
              <div key={m.id} className="mission">
                <div className="m-ico"><MIcon size={26} /></div>
                <div className="grow">
                  <div className="bold small">{m.title}</div>
                  <div className="row" style={{ gap: 8, marginTop: 6 }}>
                    <Bar value={cur / m.target} className="thin grow" />
                    <span className="tiny bold muted">{cur}/{m.target}</span>
                  </div>
                </div>
                {claimed ? (
                  <span className="badge" style={{ background: 'var(--green-soft)', color: 'var(--green-deep)' }}>✓ Alındı</span>
                ) : (
                  <button className={`btn sm ${complete ? 'yellow' : ''}`} disabled={!complete}
                    onClick={(e) => {
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      update((s) => claimMission(s, m.id));
                      sfx('complete'); burst(r.left + r.width / 2, r.top); floatXp(m.xp, r.left + r.width / 2, r.top);
                    }}>
                    +{m.leaves} <Leaf size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="section-title"><h2>İlerlemen</h2><button className="link" onClick={() => go({ name: 'stats' })}>İstatistikler →</button></div>
        <div className="card stack" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 12 }}>
            <div className="lv-badge"><IStar size={22} /><span>{lv.level}</span></div>
            <div className="grow">
              <div className="row between"><span className="bold">Seviye {lv.level}</span><span className="tiny bold muted">{lv.into} / {lv.need} XP</span></div>
              <Bar value={lv.pct} className="thin" style={{ marginTop: 7 }} />
            </div>
          </div>
          <div className="mini-stats">
            <span><IBook size={20} /><b><AnimatedNumber value={learnedCount(state)} /></b> öğrenilen</span>
            <span><ICrown size={20} /><b>{masteredCount(state)}</b> usta</span>
            <span><IClock size={20} /><b>{due}</b> tekrar</span>
          </div>
        </div>

        <div className="section-title"><h2>Kelime Ormanın</h2><button className="link" onClick={() => go({ name: 'forest' })}>Ormana git →</button></div>
        <button className="card tap" style={{ padding: 0, overflow: 'hidden', width: '100%', display: 'block' }} onClick={() => go({ name: 'forest' })}>
          <div style={{ height: 190 }}>
            <ForestScene compact trees={state.forest.trees} season={season} env={state.forest.env}
              fruiting={fruitingIds(state.forest.trees, masteredCount(state))} decorations={Math.floor(state.totals.answers / 4)} />
          </div>
          <div className="row between" style={{ padding: '12px 16px' }}>
            <div style={{ textAlign: 'left' }}>
              <div className="bold">{state.forest.trees.length} ağaç</div>
              <div className="tiny muted bold">Yeni ağaç için {3 - (state.forest.plantProgress % 3)} kelime daha öğren</div>
            </div>
            <span className="btn sm">Git <IconArrow size={16} /></span>
          </div>
        </button>
      </div>
    </div>
  );
}
