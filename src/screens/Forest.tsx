import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { learnedCount, level, masteredCount, plantSeed, setEnv, setSeason } from '../lib/engine';
import {
  currentSeason, ENVIRONMENTS, FOREST_SLOTS, fruitingIds, isSpeciesUnlocked, MATURE_GROWTH, RARITY_COLOR, RARITY_LABEL,
  SEASONS, SPECIES, STAGES, stageOf, WORDS_PER_TREE, type EnvId, type Season, type SpeciesId, type Tree,
} from '../lib/forest';
import { Clouds, ForestScene, SeasonParticles } from '../components/Scenes';
import { TreeIcon } from '../components/TreeArt';
import { AnimatedNumber, Bar, burst, Sheet } from '../components/ui';
import { Leaf } from '../components/Icons';
import { sfx } from '../lib/audio';
import { IApple, IDrop, IFlame, IFlower, ISeed, ISprout } from '../components/GameIcons';

export function Forest() {
  const { state, update, go } = useStore();
  const f = state.forest;
  const season: Season = f.season === 'auto' ? currentSeason() : f.season;
  const mastered = masteredCount(state);
  const fruiting = fruitingIds(f.trees, mastered);
  const learned = learnedCount(state);
  const lv = level(state).level;
  const [picked, setPicked] = useState<Tree | null>(null);
  const [wipe, setWipe] = useState(0);
  const [newTree, setNewTree] = useState<string | null>(null);
  const prevCount = useRef(f.trees.length);

  // highlight freshly planted trees with the grow animation
  useEffect(() => {
    if (f.trees.length > prevCount.current) setNewTree(f.trees[f.trees.length - 1].id);
    prevCount.current = f.trees.length;
  }, [f.trees]);

  const changeSeason = (s: Season | 'auto') => { update((st) => setSeason(st, s)); setWipe((w) => w + 1); sfx('flip'); };
  const seeds = (Object.entries(f.seeds) as [SpeciesId, number][]).filter(([, n]) => n > 0);
  const full = f.trees.length >= FOREST_SLOTS;
  const mature = f.trees.filter((t) => t.growth >= MATURE_GROWTH).length;

  return (
    <div className="screen">
      <div className="forest-view">
        <ForestScene trees={f.trees} season={season} env={f.env} fruiting={fruiting} decorations={Math.floor(state.totals.answers / 4)}
          newTreeId={newTree} onTree={(t) => { sfx('tap'); setPicked(t); }} />
        <Clouds count={3} />
        <SeasonParticles season={season} />
        {wipe > 0 && <div key={wipe} className="season-wipe" />}
        <div className="topbar" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <div className="stat-pill"><span style={{ fontSize: 18 }}>🌳</span> Ormanım</div>
          <div className="grow" />
          <div className="stat-pill"><Leaf /> <AnimatedNumber value={state.leaves} /></div>
          <div className="stat-pill">{SEASONS[season].emoji} {SEASONS[season].name}</div>
        </div>
      </div>

      <div className="pad stack" style={{ marginTop: -40, position: 'relative', zIndex: 2 }}>
        <div className="card" style={{ boxShadow: 'var(--shadow)' }}>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 52, height: 52, borderRadius: 16, background: "var(--green-soft)", display: "grid", placeItems: "center", flex: "none" }}><ISprout size={32} /></span>
            <div className="grow">
              <div className="bold">{full ? 'Ormanın dolu! Her yeni kelime yaprak kazandırır.' : 'Yeni ağaç için'}</div>
              {!full && <div className="small muted bold">{WORDS_PER_TREE - f.plantProgress} kelime daha öğren</div>}
              <Bar value={full ? 1 : f.plantProgress / WORDS_PER_TREE} className="yellow" style={{ marginTop: 8 }} />
            </div>
          </div>
          <div className="stat-grid" style={{ marginTop: 14 }}>
            <div className="stat-box"><div className="v">{f.trees.length}</div><div className="l">Ağaç</div></div>
            <div className="stat-box"><div className="v">{mature}</div><div className="l">Olgun</div></div>
            <div className="stat-box"><div className="v">{fruiting.size}</div><div className="l">Meyve veren</div></div>
          </div>
          <button className="btn block" style={{ marginTop: 14 }} onClick={() => go({ name: 'session', mode: 'learn' })}>🌱 Kelime Öğren, Ağaç Dik</button>
        </div>

        <div>
          <div className="section-title" style={{ marginTop: 8 }}><h2>Tohum Kesesi</h2><span className="tiny muted bold">Serilerle kazanılır</span></div>
          {seeds.length === 0 ? (
            <div className="card row" style={{ gap: 12 }}>
              <ISeed size={36} />
              <div className="small muted bold">Henüz nadir tohumun yok. 3 günlük seriye ulaşınca ilk Sakura tohumunu kazanırsın!</div>
            </div>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              {seeds.map(([id, n]) => (
                <div key={id} className="card row" style={{ gap: 12 }}>
                  <TreeIcon species={id} size={54} season={season} />
                  <div className="grow">
                    <div className="bold">{SPECIES[id].name} tohumu ×{n}</div>
                    <span className="badge" style={{ background: `${RARITY_COLOR[SPECIES[id].rarity]}22`, color: RARITY_COLOR[SPECIES[id].rarity] }}>{RARITY_LABEL[SPECIES[id].rarity]}</span>
                  </div>
                  <button className="btn sm yellow" disabled={full} onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    update((s) => plantSeed(s, id)); sfx('plant'); burst(r.left, r.top - 200, 28);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}>Dik</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="section-title"><h2>Mevsimler</h2></div>
          <div className="chips">
            <button className={`chip ${f.season === 'auto' ? 'on' : ''}`} onClick={() => changeSeason('auto')}>🗓️ Otomatik</button>
            {(Object.keys(SEASONS) as Season[]).map((s) => (
              <button key={s} className={`chip ${f.season === s ? 'on' : ''}`} onClick={() => changeSeason(s)}>{SEASONS[s].emoji} {SEASONS[s].name}</button>
            ))}
          </div>
        </div>

        <div>
          <div className="section-title" style={{ marginTop: 8 }}><h2>Ortamlar</h2></div>
          <div className="stack" style={{ gap: 10 }}>
            {(Object.keys(ENVIRONMENTS) as EnvId[]).map((id) => {
              const e = ENVIRONMENTS[id];
              const open = learned >= e.unlockWords;
              return (
                <button key={id} className={`quiz-type ${open ? '' : 'locked'}`} style={{ opacity: open ? 1 : 0.6, borderColor: f.env === id ? 'var(--green)' : undefined }}
                  onClick={() => { if (open) { update((s) => setEnv(s, id)); setWipe((w) => w + 1); sfx('tap'); } }}>
                  <span className="qt-ico" style={{ background: 'var(--green-mist)' }}>{open ? e.emoji : '🔒'}</span>
                  <div className="grow">
                    <div className="h3">{e.name}</div>
                    <div className="small muted bold">{open ? e.desc : `${e.unlockWords} kelime öğrenince açılır (${learned}/${e.unlockWords})`}</div>
                  </div>
                  {f.env === id && <span className="badge" style={{ background: 'var(--green-soft)', color: 'var(--green-deep)' }}>Aktif</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="section-title" style={{ marginTop: 8 }}><h2>Ağaç Koleksiyonu</h2><span className="tiny muted bold">{(Object.keys(SPECIES) as SpeciesId[]).filter((id) => isSpeciesUnlocked(id, learned, lv, f)).length}/{Object.keys(SPECIES).length}</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {(Object.keys(SPECIES) as SpeciesId[]).map((id) => {
              const sp = SPECIES[id];
              const open = isSpeciesUnlocked(id, learned, lv, f);
              return (
                <div key={id} className={`species-card ${open ? '' : 'locked'}`} title={sp.desc}>
                  {(f.seeds[id] ?? 0) > 0 && <span className="seed-count">×{f.seeds[id]}</span>}
                  <TreeIcon species={id} size={56} season={season} />
                  <div className="tiny bold">{sp.name}</div>
                  <div style={{ fontSize: 9, fontWeight: 800, color: RARITY_COLOR[sp.rarity] }}>{open ? RARITY_LABEL[sp.rarity] : sp.unlock}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="section-title" style={{ marginTop: 8 }}><h2>Ormanın Nasıl Büyür?</h2></div>
          <div className="card stack" style={{ gap: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
              {STAGES.map((st, i) => (
                <div key={st.name} className="center" style={{ flex: 1 }}>
                  <TreeIcon species="apple" stage={i} size={i < 2 ? 44 : 54} season={season} fruit={i === 4} />
                  <div style={{ fontSize: 10, fontWeight: 800 }} className="muted">{st.name}</div>
                </div>
              ))}
            </div>
            {[
              [<ISprout key="a" size={22} />, `Her ${WORDS_PER_TREE} yeni kelime yeni bir ağaç diker.`],
              [<IDrop key="b" size={22} />, 'Her tekrar ve doğru cevap, en genç ağacı sular ve büyütür.'],
              [<IApple key="c" size={22} />, 'Her 3 ustalaşılan kelime, olgun bir ağaca meyve verdirir.'],
              [<IFlame key="d" size={22} />, 'Seriler nadir tohumlar kazandırır: Sakura, Akçaağaç, Altın ve Kristal.'],
              [<IFlower key="e" size={22} />, 'Ne kadar çok pratik yaparsan ormanında o kadar çok çiçek ve çalı açar.'],
            ].map(([i, t]) => <div key={String(t)} className="row small bold" style={{ alignItems: 'flex-start' }}><span>{i}</span><span className="muted">{t}</span></div>)}
          </div>
        </div>
      </div>

      <Sheet open={!!picked} onClose={() => setPicked(null)}>
        {picked && <TreeDetail tree={f.trees.find((t) => t.id === picked.id) ?? picked} season={season} fruit={fruiting.has(picked.id)} />}
      </Sheet>
    </div>
  );
}

function TreeDetail({ tree, season, fruit }: { tree: Tree; season: Season; fruit: boolean }) {
  const sp = SPECIES[tree.species];
  const stage = stageOf(tree.growth);
  const next = STAGES[stage + 1];
  const curMin = STAGES[stage].min;
  return (
    <div className="stack center" style={{ alignItems: 'center' }}>
      <div style={{ background: `linear-gradient(180deg, ${SEASONS[season].sky[0]}, ${SEASONS[season].ground[0]})`, borderRadius: 24, width: '100%', display: 'grid', placeItems: 'center', padding: '10px 0' }}>
        <TreeIcon species={tree.species} stage={stage} season={season} size={150} fruit={fruit} />
      </div>
      <div>
        <div className="h2">{sp.name}</div>
        <span className="badge" style={{ background: `${RARITY_COLOR[sp.rarity]}22`, color: RARITY_COLOR[sp.rarity] }}>{RARITY_LABEL[sp.rarity]}</span>
      </div>
      <p className="small muted bold">{sp.desc}</p>
      <div className="card" style={{ width: '100%', textAlign: 'left' }}>
        <div className="row between bold small"><span>{STAGES[stage].name}</span><span className="muted">{next ? `→ ${next.name}` : fruit ? '🍎 Meyve veriyor' : 'Tam olgun'}</span></div>
        <Bar value={next ? (tree.growth - curMin) / (next.min - curMin) : 1} style={{ marginTop: 8 }} />
        <div className="tiny muted bold" style={{ marginTop: 8 }}>
          {next ? `${next.min - tree.growth} tekrar daha ile büyüyecek.` : fruit ? 'Ustalaştığın kelimelerle meyve verdi!' : 'Kelimelerde ustalaştıkça meyve verecek.'}
          {' '}Dikildi: {new Date(tree.plantedAt).toLocaleDateString('tr-TR')}
        </div>
      </div>
    </div>
  );
}
