import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import {
  achievementProgress, allWords, buyFreeze, lastDays, learnedCount, level, levelStats, liveStreak, masteredCount, setGoal, setName, setSetting,
} from '../lib/engine';
import { FREEZE_PRICE, GOAL_OPTIONS, STREAK_REWARDS } from '../lib/gamification';
import { currentSeason, SPECIES, type SpeciesId } from '../lib/forest';
import { dueQueue, statusOf, STATUS_COLOR, STATUS_LABEL, type WordStatus } from '../lib/srs';
import { LEVEL_INFO } from '../data/types';
import { Mascot } from '../components/Mascot';
import { TreeIcon } from '../components/TreeArt';
import { AnimatedNumber, Bar, Header, Sheet, Switch, TopBar } from '../components/ui';
import { Flame, IconGear, IconShield, Leaf } from '../components/Icons';
import { sfx } from '../lib/audio';
import { IBolt, IBook, ICrown, ITarget, ITree } from '../components/GameIcons';

export function Profile() {
  const { state, update, go, reset } = useStore();
  const lv = level(state);
  const streak = liveStreak(state);
  const achievements = achievementProgress(state);
  const unlocked = achievements.filter((a) => a.unlockedAt);
  const [settings, setSettings] = useState(false);
  const species = [...new Set(state.forest.trees.map((t) => t.species))] as SpeciesId[];
  const season = state.forest.season === 'auto' ? currentSeason() : state.forest.season;
  const days = lastDays(state, 7);
  const maxXp = Math.max(20, ...days.map((d) => d.stats.xp));

  return (
    <div className="screen">
      <div style={{ background: 'linear-gradient(180deg, #dff3cf 0%, var(--cream) 100%)', paddingBottom: 6 }}>
        <TopBar transparent />
        <div className="center stack" style={{ alignItems: 'center', gap: 6, marginTop: -6 }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: 112, height: 112, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow)' }}>
              <Mascot size={86} mood="happy" />
            </div>
            <button className="icon-btn" style={{ position: 'absolute', right: -6, bottom: 0, background: '#fff', boxShadow: 'var(--shadow-sm)' }} onClick={() => setSettings(true)} aria-label="Ayarlar"><IconGear size={20} /></button>
          </div>
          <h1 className="h1">{state.name}</h1>
          <div className="bold" style={{ color: 'var(--green-dark)' }}>Seviye {lv.level}</div>
          <div style={{ width: 220 }}><Bar value={lv.pct} /></div>
          <div className="tiny muted bold">{lv.into} / {lv.need} XP</div>
        </div>
      </div>

      <div className="pad stack" style={{ marginTop: 10 }}>
        <div className="stat-grid">
          <div className="stat-box"><Flame size={24} dim={!streak} /><div className="v"><AnimatedNumber value={streak} /></div><div className="l">Günlük seri</div></div>
          <div className="stat-box"><IBolt size={26} /><div className="v"><AnimatedNumber value={state.xp} /></div><div className="l">Toplam XP</div></div>
          <div className="stat-box"><IBook size={26} /><div className="v"><AnimatedNumber value={learnedCount(state)} /></div><div className="l">Öğrenilen</div></div>
          <div className="stat-box"><ICrown size={26} /><div className="v">{masteredCount(state)}</div><div className="l">Ustalaşılan</div></div>
          <div className="stat-box"><ITarget size={26} /><div className="v">{state.totals.quizzes}</div><div className="l">Quiz</div></div>
          <div className="stat-box"><ITree size={26} /><div className="v">{state.forest.trees.length}</div><div className="l">Ağaç</div></div>
        </div>

        <div className="card" style={{ background: 'linear-gradient(135deg, #fff1e4, #fffdf8)' }}>
          <div className="row">
            <Flame size={46} dim={!streak} />
            <div className="grow">
              <div className="h2">{streak} günlük seri</div>
              <div className="tiny muted bold">En uzun serin: {state.streak.best} gün</div>
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
            {STREAK_REWARDS.slice(0, 5).map((r) => {
              const got = state.streak.rewarded.includes(r.days);
              return (
                <div key={r.days} className="center" style={{ opacity: got ? 1 : 0.55 }} title={r.label}>
                  <div style={{ width: 50, height: 50, borderRadius: 16, background: got ? 'var(--yellow-soft)' : 'var(--cream-2)', display: 'grid', placeItems: 'center', border: got ? '2px solid var(--yellow)' : '2px solid transparent' }}>
                    {r.seed ? <TreeIcon species={r.seed} size={40} /> : '🎁'}
                  </div>
                  <div className="tiny bold" style={{ marginTop: 4, color: got ? 'var(--orange-dark)' : 'var(--ink-3)' }}>{got ? '✓ ' : ''}{r.days} gün</div>
                </div>
              );
            })}
          </div>
          <div className="row" style={{ marginTop: 14, padding: 12, borderRadius: 16, background: '#fff', gap: 12 }}>
            <span style={{ color: 'var(--blue)' }}><IconShield size={34} /></span>
            <div className="grow">
              <div className="bold small">Seri Koruma ×{state.streak.freezes}</div>
              <div className="tiny muted bold">Bir gün kaçırırsan bile serin korunur.</div>
            </div>
            <button className="btn sm blue" disabled={state.leaves < FREEZE_PRICE || state.streak.freezes >= 2}
              onClick={() => { update(buyFreeze); sfx('complete'); }}>{FREEZE_PRICE} <Leaf size={14} /></button>
          </div>
        </div>

        <div>
          <div className="section-title"><h2>Başarılarım</h2><button className="link" onClick={() => go({ name: 'achievements' })}>Tümünü Gör ({unlocked.length}/{achievements.length}) →</button></div>
          <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {(unlocked.length ? unlocked.slice(-4).reverse() : achievements.slice(0, 4)).map((a) => (
              <div key={a.id} className={`ach ${a.unlockedAt ? '' : 'locked'}`}>
                <div className="ach-medal" style={{ ['--mc' as string]: a.color, width: 56, height: 56, fontSize: 26 }}>{a.icon}</div>
                <div className="tiny bold">{a.title}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="section-title"><h2>Öğrenme Geçmişi</h2><button className="link" onClick={() => go({ name: 'stats' })}>İstatistikler →</button></div>
          <div className="card">
            <div className="tiny muted bold">Son 7 gün · kazanılan XP</div>
            <div className="chart">
              {days.map((d, i) => (
                <div key={d.key} className={`col ${i === 6 ? 'today' : ''}`}>
                  <span style={{ color: 'var(--ink-2)' }}>{d.stats.xp || ''}</span>
                  <i style={{ height: `${(d.stats.xp / maxXp) * 80}%` }} />
                  <span>{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="section-title"><h2>Orman Koleksiyonu</h2><button className="link" onClick={() => go({ name: 'forest' })}>Ormana git →</button></div>
          <div className="card row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {species.length === 0 && <div className="small muted bold">İlk ağacın için kelime öğrenmeye başla 🌱</div>}
            {species.map((id) => (
              <div key={id} className="center" style={{ width: 70 }}>
                <TreeIcon species={id} size={56} season={season} />
                <div className="tiny bold">{SPECIES[id].name}</div>
                <div className="tiny muted">×{state.forest.trees.filter((t) => t.species === id).length}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Sheet open={settings} onClose={() => setSettings(false)}>
        <SettingsPanel onReset={() => { reset(); setSettings(false); }} />
      </Sheet>
    </div>
  );
}

function SettingsPanel({ onReset }: { onReset: () => void }) {
  const { state, update } = useStore();
  const [name, setNameV] = useState(state.name);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="stack">
      <h2 className="h2">Ayarlar</h2>
      <label className="field">Adın
        <input value={name} onChange={(e) => setNameV(e.target.value)} onBlur={() => update((s) => setName(s, name))} maxLength={20} />
      </label>
      <div className="field">Günlük hedef
        <div className="seg">
          {GOAL_OPTIONS.map((g) => (
            <button key={g.value} className={state.dailyGoal === g.value ? 'on' : ''} onClick={() => update((s) => setGoal(s, g.value))}>{g.value}</button>
          ))}
        </div>
        <span className="tiny">{GOAL_OPTIONS.find((g) => g.value === state.dailyGoal)?.label} · günde {state.dailyGoal} kelime (yeni + tekrar)</span>
      </div>
      <div className="card" style={{ padding: '0 16px' }}>
        <Switch label="🔊 Ses efektleri" on={state.settings.sound} onChange={(v) => update((s) => setSetting(s, 'sound', v))} />
        <Switch label="🗣️ Telaffuzu otomatik oynat" on={state.settings.autoplay} onChange={(v) => update((s) => setSetting(s, 'autoplay', v))} />
      </div>
      {confirm ? (
        <div className="card stack" style={{ background: 'var(--red-soft)', borderColor: '#f5c2ba' }}>
          <div className="bold small">Tüm ilerlemen, ormanın ve başarıların silinecek. Bu işlem geri alınamaz.</div>
          <div className="row">
            <button className="btn ghost sm grow" onClick={() => setConfirm(false)}>Vazgeç</button>
            <button className="btn red sm grow" onClick={onReset}>Evet, sıfırla</button>
          </div>
        </div>
      ) : (
        <button className="btn ghost block" onClick={() => setConfirm(true)} style={{ color: 'var(--red-dark)' }}>İlerlemeyi Sıfırla</button>
      )}
    </div>
  );
}

export function Stats() {
  const { state } = useStore();
  const days = lastDays(state, 14);
  const week = days.slice(-7);
  const maxW = Math.max(5, ...week.map((d) => d.stats.newWords + d.stats.reviews));
  const words = allWords(state);
  const levels = levelStats(state);
  const counts = useMemo(() => {
    const c: Record<WordStatus, number> = { new: 0, learning: 0, review: 0, mastered: 0, difficult: 0 };
    words.forEach((w) => { c[statusOf(state.progress[w.id])] += 1; });
    return c;
  }, [words, state.progress]);
  const now = Date.now();
  const dueNow = dueQueue(state.progress, now).length;
  const dueDay = Object.values(state.progress).filter((p) => p.due > now && p.due <= now + 86_400_000).length;
  const dueWeek = Object.values(state.progress).filter((p) => p.due > now + 86_400_000 && p.due <= now + 7 * 86_400_000).length;
  const acc = state.totals.answers ? Math.round((state.totals.correct / state.totals.answers) * 100) : 0;
  const weekXp = week.reduce((a, d) => a + d.stats.xp, 0);

  return (
    <div className="screen">
      <Header title="İstatistikler" />
      <div className="pad stack">
        <div className="stat-grid">
          <div className="stat-box"><div className="l">Doğruluk</div><div className="v" style={{ color: 'var(--green-dark)' }}>{acc}%</div></div>
          <div className="stat-box"><div className="l">Bu hafta</div><div className="v" style={{ color: 'var(--yellow-dark)' }}>{weekXp} XP</div></div>
          <div className="stat-box"><div className="l">Cevaplar</div><div className="v" style={{ color: 'var(--blue)' }}>{state.totals.answers}</div></div>
        </div>

        <div className="card">
          <div className="bold">Haftalık aktivite</div>
          <div className="tiny muted bold">Günlük çalışılan kelime (yeni + tekrar)</div>
          <div className="chart">
            {week.map((d, i) => {
              const v = d.stats.newWords + d.stats.reviews;
              return (
                <div key={d.key} className={`col ${i === 6 ? 'today' : ''}`}>
                  <span style={{ color: 'var(--ink-2)' }}>{v || ''}</span>
                  <i style={{ height: `${(v / maxW) * 80}%` }} />
                  <span>{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card stack" style={{ gap: 10 }}>
          <div className="bold">Tekrar planı</div>
          <div className="stat-grid">
            <div className="stat-box"><div className="v" style={{ color: 'var(--red)' }}>{dueNow}</div><div className="l">Şimdi</div></div>
            <div className="stat-box"><div className="v" style={{ color: 'var(--orange)' }}>{dueDay}</div><div className="l">24 saat içinde</div></div>
            <div className="stat-box"><div className="v" style={{ color: 'var(--blue)' }}>{dueWeek}</div><div className="l">Bu hafta</div></div>
          </div>
          {(Object.keys(counts) as WordStatus[]).map((k) => (
            <div key={k}>
              <div className="row between small bold"><span className="row" style={{ gap: 8 }}><span className="dot" style={{ background: STATUS_COLOR[k] }} />{STATUS_LABEL[k]}</span><span className="muted">{counts[k]}</span></div>
              <div className="bar thin" style={{ marginTop: 4 }}><i style={{ width: `${(counts[k] / words.length) * 100}%`, background: STATUS_COLOR[k] }} /></div>
            </div>
          ))}
        </div>

        <div className="card stack" style={{ gap: 12 }}>
          <div className="bold">Seviye ilerlemesi</div>
          {levels.map((l) => (
            <div key={l.level} className="row">
              <div className="level-badge" style={{ background: LEVEL_INFO[l.level].color, width: 40, height: 40, fontSize: l.level === 'TOP' || l.level === 'MY' ? 10 : 14, borderRadius: 12 }}>{LEVEL_INFO[l.level].short}</div>
              <div className="grow">
                <div className="row between small bold"><span>{LEVEL_INFO[l.level].name}</span><span className="muted">{l.learned}/{l.total} · {Math.round(l.pct * 100)}%</span></div>
                <Bar value={l.pct} className="thin" style={{ marginTop: 6 }} />
                <div className="tiny muted bold" style={{ marginTop: 4 }}>{l.mastered} ustalaşıldı · {l.remaining} kaldı</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="bold" style={{ marginBottom: 6 }}>Son 14 gün</div>
          {days.slice().reverse().filter((d) => d.stats.xp > 0).map((d) => (
            <div key={d.key} className="word-row" style={{ padding: '10px 0' }}>
              <div className="w-emoji" style={{ fontSize: 13, fontWeight: 900 }}>{d.key.slice(8)}</div>
              <div className="grow small bold">{d.stats.newWords} yeni · {d.stats.reviews} tekrar · {d.stats.quizzes} quiz</div>
              <span className="badge" style={{ background: 'var(--yellow-soft)', color: 'var(--yellow-dark)' }}>+{d.stats.xp} XP</span>
            </div>
          ))}
          {days.every((d) => d.stats.xp === 0) && <div className="empty">Henüz bir aktivite yok. İlk dersinle geçmişin burada görünecek.</div>}
        </div>
      </div>
    </div>
  );
}

export function Achievements() {
  const { state } = useStore();
  const list = achievementProgress(state);
  return (
    <div className="screen">
      <Header title="Başarılar" />
      <div className="pad">
        <div className="tiny muted bold center" style={{ marginBottom: 14 }}>{list.filter((a) => a.unlockedAt).length} / {list.length} başarı açıldı · her başarı yaprak kazandırır</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {list.map((a, i) => (
            <div key={a.id} className={`card ach page ${a.unlockedAt ? '' : 'locked'}`} style={{ animationDelay: `${i * 0.03}s` }}>
              <div className="ach-medal" style={{ ['--mc' as string]: a.color }}>{a.icon}</div>
              <div className="bold small">{a.title}</div>
              <div className="tiny muted bold">{a.desc}</div>
              {a.unlockedAt ? (
                <span className="badge" style={{ background: 'var(--green-soft)', color: 'var(--green-deep)' }}>✓ {new Date(a.unlockedAt).toLocaleDateString('tr-TR')}</span>
              ) : (
                <div style={{ width: '100%' }}>
                  <Bar value={a.current / a.target} className="thin" />
                  <div className="tiny muted bold" style={{ marginTop: 4 }}>{a.current}/{a.target} · +{a.reward} 🍃</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
