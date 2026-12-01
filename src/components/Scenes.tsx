/** Illustrated scenes: the home landscape and the interactive Word Forest. */
import { useMemo } from 'react';
import { TreeShape } from './TreeArt';
import { FOREST_SLOTS, SEASONS, stageOf, type EnvId, type Season, type Tree } from '../lib/forest';

export function Clouds({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="cloud" style={{ top: 18 + i * 34, width: 70 + i * 18, height: 22 + i * 4, animationDuration: `${48 + i * 22}s`, animationDelay: `${-i * 17}s` }} />
      ))}
    </>
  );
}

/** Rolling-hills backdrop for the home hero. Trees on the hills mirror the user's forest size. */
export function Landscape({ season, trees }: { season: Season; trees: number }) {
  const s = SEASONS[season];
  const hillTrees = Math.min(9, 2 + Math.floor(trees / 2));
  return (
    <div className="hero-scene">
      <svg width="100%" height="100%" viewBox="0 0 400 360" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="lsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient>
          <linearGradient id="lsHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.ground[0]} /><stop offset="1" stopColor={s.ground[1]} /></linearGradient>
        </defs>
        <rect width="400" height="360" fill="url(#lsSky)" />
        <circle cx="330" cy="70" r="30" fill="#fff6c9" opacity=".9" />
        <circle cx="330" cy="70" r="46" fill="#fff6c9" opacity=".25" />
        <path d="M0 220 Q90 170 190 205 T400 190 V360 H0Z" fill={s.ground[1]} opacity=".45" />
        {/* a little cottage on the far hill */}
        <g transform="translate(300 182)" opacity=".85">
          <rect x="-10" y="-14" width="20" height="16" rx="2" fill="#f7e7cf" />
          <path d="M-13 -13 L0 -25 L13 -13Z" fill="#e8846a" />
          <rect x="-3" y="-7" width="6" height="9" rx="1.5" fill="#b07b55" />
        </g>
        <path d="M0 250 Q110 205 220 238 T400 230 V360 H0Z" fill="url(#lsHill)" />
        {Array.from({ length: hillTrees }, (_, i) => {
          const x = 30 + i * 40 + (i % 2) * 12;
          const y = 246 - Math.sin((x / 400) * Math.PI) * 18 + (i % 3) * 4;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.32 + (i % 3) * 0.05})`}>
              <TreeShape species={i % 3 === 1 ? 'pine' : 'oak'} stage={4} season={season} seed={i} />
            </g>
          );
        })}
        <path d="M0 300 Q140 268 260 292 T400 285 V360 H0Z" fill={s.ground[0]} />
        <path d="M180 360 Q200 320 240 300 Q262 292 290 292" stroke="#f3e2bd" strokeWidth="16" fill="none" strokeLinecap="round" opacity=".85" />
      </svg>
      <Clouds count={2} />
    </div>
  );
}

// ─── Forest scene ──────────────────────────────────────────────────────────
const COLS = 6;
const ROWS = 5;

export function slotPos(slot: number) {
  const r = Math.floor(slot / COLS);
  const c = slot % COLS;
  const depth = r / (ROWS - 1);                 // 0 back → 1 front
  const scale = 0.5 + depth * 0.36;
  const width = 250 + depth * 110;
  const x = 200 - width / 2 + (c + 0.5) * (width / COLS) + ((r % 2) - 0.5) * 12;
  const y = 196 + r * 44 + depth * depth * 10;
  return { x, y, scale };
}

interface ForestProps {
  trees: Tree[];
  season: Season;
  env: EnvId;
  fruiting: Set<string>;
  decorations: number;           // grows with review count
  newTreeId?: string | null;
  onTree?: (t: Tree) => void;
  compact?: boolean;
}

export function ForestScene({ trees, season, env, fruiting, decorations, newTreeId, onTree, compact }: ForestProps) {
  const s = SEASONS[season];
  const used = new Set(trees.map((t) => t.slot));
  const decor = useMemo(() => {
    const n = Math.min(40, decorations);
    return Array.from({ length: n }, (_, i) => {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12543.123;
      const fx = a - Math.floor(a), fy = b - Math.floor(b);
      return { x: 40 + fx * 320, y: 200 + fy * 170, kind: i % 4, i };
    });
  }, [decorations]);
  const flowerColor = season === 'autumn' ? '#ffb347' : season === 'winter' ? '#e8f4ff' : ['#ff8fb1', '#ffd95c', '#fff', '#b49bff'];

  const sorted = [...trees].sort((a, b) => a.slot - b.slot);

  return (
    <svg width="100%" height="100%" viewBox={compact ? '30 120 340 280' : '0 0 400 430'} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient>
        <linearGradient id="fsGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.ground[0]} /><stop offset="1" stopColor={s.ground[1]} /></linearGradient>
        <radialGradient id="fsIsland" cx="50%" cy="35%" r="70%"><stop offset="0" stopColor={s.ground[0]} /><stop offset="1" stopColor={s.ground[1]} /></radialGradient>
      </defs>
      <rect width="400" height="430" fill="url(#fsSky)" />
      {season !== 'winter' && <circle cx="70" cy="70" r="26" fill="#fff6c9" opacity=".95" />}
      {env === 'valley' && (
        <g>
          <path d="M-20 200 L70 90 L130 160 L190 70 L270 170 L330 100 L420 200Z" fill="#a9bfd0" />
          <path d="M70 90 L52 112 L66 108 L78 118 L88 112Z M190 70 L170 96 L186 90 L198 100 L210 92Z M330 100 L314 120 L328 116 L340 124Z" fill="#fff" />
        </g>
      )}
      <path d="M-10 200 Q100 160 200 178 T410 172 V430 H-10Z" fill={s.ground[1]} opacity=".55" />
      {/* the island of land */}
      <path d="M20 214 Q40 178 200 174 Q360 178 382 214 Q400 300 370 372 Q300 410 200 412 Q100 410 30 372 Q2 300 20 214Z" fill="url(#fsIsland)" />
      <path d="M30 372 Q100 410 200 412 Q300 410 370 372 L364 392 Q300 428 200 430 Q100 428 36 392Z" fill="#8a6a45" opacity=".75" />
      {env === 'lake' && (
        <g>
          <ellipse cx="318" cy="356" rx="48" ry="18" fill={season === 'winter' ? '#dff1fb' : '#7cc7ea'} />
          <ellipse cx="310" cy="352" rx="30" ry="8" fill="#fff" opacity=".35" />
          {season !== 'winter' && <text x="300" y="360" fontSize="14">🦆</text>}
        </g>
      )}
      {/* path */}
      <path d="M200 430 Q190 380 214 340 Q236 300 206 260" stroke="#f3e2bd" strokeWidth="14" fill="none" strokeLinecap="round" opacity=".7" />

      {/* empty slots */}
      {Array.from({ length: FOREST_SLOTS }, (_, slot) => {
        if (used.has(slot)) return null;
        const p = slotPos(slot);
        return <ellipse key={`e${slot}`} cx={p.x} cy={p.y} rx={9 * p.scale} ry={3.5 * p.scale} fill="#000" opacity=".06" />;
      })}

      {/* decorations: flowers, bushes, mushrooms, rocks */}
      {decor.map((d) => (
        <g key={`d${d.i}`} transform={`translate(${d.x} ${d.y})`}>
          {d.kind === 0 && <g><circle r="3" fill={Array.isArray(flowerColor) ? flowerColor[d.i % 4] : flowerColor} /><circle r="1.2" fill="#ffd95c" /></g>}
          {d.kind === 1 && <g><circle cx="-4" r="6" fill={s.ground[1]} /><circle cx="4" r="7" fill={s.ground[1]} /><circle cx="0" cy="-4" r="6" fill={s.ground[0]} /></g>}
          {d.kind === 2 && <path d="M-1 0 v-4 M1 0 v-5 M-3 0 q-1 -3 -3 -4 M3 0 q1 -3 3 -4" stroke={s.ground[1]} strokeWidth="1.5" strokeLinecap="round" />}
          {d.kind === 3 && <g><rect x="-1" y="-4" width="2" height="4" fill="#f3e6cf" /><path d="M-4 -4 Q0 -9 4 -4Z" fill="#e8584a" /></g>}
        </g>
      ))}

      {sorted.map((t) => {
        const p = slotPos(t.slot);
        const stage = stageOf(t.growth);
        const isNew = t.id === newTreeId;
        return (
          <g key={t.id} transform={`translate(${p.x} ${p.y}) scale(${p.scale})`} className="tree-g" onClick={() => onTree?.(t)}>
            <g className={isNew ? 'tree-grow' : ''}>
              <g className="tree-sway" style={{ animationDelay: `${(t.slot % 7) * -0.7}s` }}>
                <TreeShape species={t.species} stage={stage} season={season} fruit={fruiting.has(t.id)} seed={t.slot + 1} />
              </g>
            </g>
          </g>
        );
      })}
      {trees.length === 0 && (
        <g transform="translate(200 280)">
          <ellipse rx="40" ry="10" fill="#8a6a45" opacity=".35" />
          <text y="-24" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5a6a4a">İlk kelimeni öğren, ilk ağacını dik!</text>
        </g>
      )}
    </svg>
  );
}

export function SeasonParticles({ season }: { season: Season }) {
  const glyph = season === 'winter' ? '❄' : season === 'autumn' ? '🍂' : season === 'spring' ? '🌸' : '';
  if (!glyph) return null;
  return (
    <div className="season-fx">
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 37) % 100}%`, fontSize: 10 + (i % 4) * 3,
          animationDuration: `${7 + (i % 5) * 2}s`, animationDelay: `${-i * 1.3}s`,
          color: '#fff', ['--dx' as string]: `${(i % 2 ? 1 : -1) * (20 + i * 3)}px`,
        }}>{glyph}</i>
      ))}
    </div>
  );
}
