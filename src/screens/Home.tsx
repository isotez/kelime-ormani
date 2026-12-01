import { useStore } from '../lib/store';
import { claimMission, dayKey, learnedCount, level, levelStats, liveStreak, masteredCount, today } from '../lib/engine';
import { missionsFor } from '../lib/gamification';
import { dueQueue } from '../lib/srs';
import { currentSeason, fruitingIds } from '../lib/forest';
import { Mascot } from '../components/Mascot';
import { ForestScene, Landscape } from '../components/Scenes';
import { AnimatedNumber, Bar, burst, floatXp, Ring, TopBar } from '../components/ui';
import { IconArrow, Leaf } from '../components/Icons';
import { sfx } from '../lib/audio';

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
  const nextLevel = levelStats(state).find((l) => l.remaining > 0)?.level ?? 'A1';

  const message =
    d.goalClaimed ? 'Bugünkü hedefini tamamladın! Ormanın sana teşekkür ediyor 🌳'
      : due > 0 ? `${due} kelime tekrar zamanını bekliyor. Hadi onları sulayalım!`
        : done > 0 ? `Harika gidiyorsun! Hedefe ${Math.max(0, state.dailyGoal - done)} kelime kaldı.`
          : learnedCount(state) === 0 ? 'Ben Filiz! Her öğrendiğin kelimeyle ormanımıza bir fidan dikeceğiz.'
            : `Bugün ${state.dailyGoal} kelime ile ormanını büyütelim.`;

  const startLearning = () => go({ name: 'session', mode: 'learn', level: nextLevel });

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
          <Ring value={goalPct}>{d.goalClaimed ? '🎁' : '🌱'}</Ring>
          <div className="grow">
            <div className="muted bold small">Günlük Hedef</div>
            <div className="h2"><AnimatedNumber value={Math.min(done, state.dailyGoal)} /> / {state.dailyGoal} <span className="small muted">kelime</span></div>
            <Bar value={goalPct} className="yellow thin" style={{ marginTop: 8 }} />
          </div>
          <div className="center" style={{ minWidth: 54 }}>
            <div style={{ fontSize: 30 }} className={streak ? 'flame' : ''}>{streak ? '🔥' : '🪵'}</div>
            <div className="tiny bold" style={{ color: streak ? 'var(--orange)' : 'var(--ink-3)' }}>{streak} gün</div>
          </div>
        </div>

        <button className="btn block" onClick={startLearning}>
          {learnedCount(state) === 0 ? 'Derslere Başla' : 'Öğrenmeye Devam Et'} <IconArrow size={20} />
        </button>
        {due > 0 && (
          <button className="btn yellow block" onClick={() => go({ name: 'session', mode: 'review' })}>
            🔁 Günlük Tekrar · {due} kelime
          </button>
        )}

        <div className="quick-grid">
          {[
            { ico: '🃏', label: 'Kartlar', bg: 'var(--green-soft)', on: () => go({ name: 'learn' }) },
            { ico: '🎯', label: 'Quiz', bg: 'var(--blue-soft)', on: () => go({ name: 'quiz' }) },
            { ico: '🧩', label: 'Eşleştir', bg: 'var(--yellow-soft)', on: () => go({ name: 'quizRun', kind: 'matching' }) },
            { ico: '🌳', label: 'Ormanım', bg: '#e9f4e3', on: () => go({ name: 'forest' }) },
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
            return (
              <div key={m.id} className="mission">
                <div className="m-ico">{m.icon}</div>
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
          <div className="row between">
            <div className="row"><span style={{ fontSize: 26 }}>⭐</span><div><div className="bold">Seviye {lv.level}</div><div className="tiny muted bold">{lv.into} / {lv.need} XP</div></div></div>
            <div className="tiny bold muted">Toplam <AnimatedNumber value={state.xp} /> XP</div>
          </div>
          <Bar value={lv.pct} />
          <div className="stat-grid">
            <div className="stat-box"><div style={{ fontSize: 20 }}>📗</div><div className="v"><AnimatedNumber value={learnedCount(state)} /></div><div className="l">Öğrenilen</div></div>
            <div className="stat-box"><div style={{ fontSize: 20 }}>👑</div><div className="v"><AnimatedNumber value={masteredCount(state)} /></div><div className="l">Ustalaşılan</div></div>
            <div className="stat-box"><div style={{ fontSize: 20 }}>⏰</div><div className="v">{due}</div><div className="l">Tekrar bekliyor</div></div>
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
