/**
 * Procedural tree illustrations. Drawn upward from the origin (0,0) = ground point,
 * so they can be placed in any scene with a translate.
 */
import { SPECIES, type Season, type SpeciesId } from '../lib/forest';

interface Props { species: SpeciesId; stage: number; season: Season; fruit?: boolean; seed?: number }

const rnd = (n: number) => {
  const x = Math.sin(n * 999) * 10000;
  return x - Math.floor(x);
};

export function TreeShape({ species, stage, season, fruit = false, seed = 1 }: Props) {
  const sp = SPECIES[species];
  const [light, dark] = sp.leaf[season];
  const snow = season === 'winter';

  if (stage === 0) {
    return (
      <g>
        <ellipse cx="0" cy="0" rx="14" ry="5" fill="#8a6a45" />
        <ellipse cx="0" cy="-2" rx="10" ry="4" fill="#a8845a" />
        <ellipse cx="0" cy="-5" rx="4" ry="5" fill={sp.rarity === 'common' ? '#c79a5b' : light} stroke="#6e4a2a" strokeWidth="1" />
      </g>
    );
  }
  if (stage === 1) {
    return (
      <g>
        <ellipse cx="0" cy="0" rx="12" ry="4" fill="#8a6a45" opacity=".8" />
        <path d="M0 0 Q-1 -10 0 -16" stroke="#4f9a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M0 -14 C-8 -22 -15 -18 -14 -14 C-10 -10 -4 -11 0 -14Z" fill={light} />
        <path d="M0 -15 C6 -25 14 -21 13 -17 C10 -12 4 -12 0 -15Z" fill={dark} />
      </g>
    );
  }

  const scale = stage === 2 ? 0.48 : stage === 3 ? 0.74 : 1;
  const h = 60 * scale; // trunk height
  const w = 7 * scale + 2;
  const trunk = (
    <path d={`M${-w / 2} 0 Q${-w / 3} ${-h / 2} ${-w / 4} ${-h} L${w / 4} ${-h} Q${w / 3} ${-h / 2} ${w / 2} 0 Z`} fill={sp.trunk} />
  );
  const shadow = <ellipse cx="0" cy="1" rx={30 * scale + 6} ry={6 * scale + 2} fill="#1d3a12" opacity=".16" />;
  const fruits = fruit && stage === 4
    ? Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={(rnd(seed + i) - 0.5) * 50} cy={-h - 14 - rnd(seed + i * 3) * 36} r="4.2" fill={sp.fruit} stroke="rgba(0,0,0,.15)" strokeWidth="1" />
      ))
    : null;

  let crown: JSX.Element;
  if (sp.shape === 'cone') {
    const layers = stage === 2 ? 2 : 3;
    crown = (
      <g>
        {Array.from({ length: layers }, (_, i) => {
          const y = -h * 0.55 - i * 22 * scale;
          const half = (34 - i * 8) * scale + 6;
          const top = y - 34 * scale - 6;
          return (
            <g key={i}>
              <path d={`M${-half} ${y} Q0 ${y + 8 * scale} ${half} ${y} L0 ${top} Z`} fill={i % 2 ? light : dark} />
              <path d={`M0 ${top} L${half} ${y} Q${half / 2} ${y + 4} 0 ${y + 4 * scale} Z`} fill="#000" opacity=".08" />
              {snow && <path d={`M${-half * 0.45} ${top + (y - top) * 0.45} L0 ${top} L${half * 0.45} ${top + (y - top) * 0.45} Q0 ${top + (y - top) * 0.55} ${-half * 0.45} ${top + (y - top) * 0.45}Z`} fill="#fff" />}
            </g>
          );
        })}
      </g>
    );
  } else if (sp.shape === 'droop') {
    crown = (
      <g>
        <ellipse cx="0" cy={-h - 12 * scale} rx={36 * scale} ry={26 * scale} fill={dark} />
        {Array.from({ length: 9 }, (_, i) => {
          const x = -32 * scale + i * 8 * scale;
          return <path key={i} d={`M${x} ${-h - 14 * scale} Q${x + 3} ${-h + 10 * scale} ${x - 1} ${-h + 26 * scale}`} stroke={i % 2 ? light : dark} strokeWidth={5 * scale + 1} strokeLinecap="round" fill="none" />;
        })}
        <ellipse cx={-6 * scale} cy={-h - 20 * scale} rx={22 * scale} ry={14 * scale} fill={light} />
        {snow && <ellipse cx="0" cy={-h - 32 * scale} rx={26 * scale} ry={7 * scale} fill="#fff" />}
      </g>
    );
  } else {
    const tall = sp.shape === 'tall';
    const blobs = [
      [0, -h - 18, 30], [-20, -h - 6, 20], [20, -h - 6, 20], [-12, -h - 34, 22], [14, -h - 32, 22],
      ...(tall ? [[0, -h - 50, 22], [-6, -h - 64, 15]] : [[0, -h - 44, 18]]),
    ];
    crown = (
      <g>
        {blobs.map(([x, y, r], i) => <circle key={`d${i}`} cx={x * scale} cy={y * scale + (1 - scale) * h * 0} r={r * scale + 2} fill={dark} />)}
        {blobs.map(([x, y, r], i) => <circle key={`l${i}`} cx={x * scale - 3 * scale} cy={y * scale - 4 * scale} r={(r - 6) * scale + 1} fill={light} />)}
        <circle cx={-10 * scale} cy={(-h - 36) * scale} r={6 * scale} fill="#fff" opacity=".25" />
        {snow && blobs.slice(3).map(([x, y, r], i) => (
          <ellipse key={`s${i}`} cx={x * scale} cy={(y - r * 0.6) * scale} rx={r * 0.8 * scale} ry={r * 0.32 * scale + 1} fill="#fff" />
        ))}
        {species === 'golden' && Array.from({ length: 5 }, (_, i) => (
          <path key={`g${i}`} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#fff" transform={`translate(${(rnd(seed + i * 7) - 0.5) * 60 * scale} ${(-h - 10 - rnd(seed + i * 5) * 60) * scale}) scale(${1 + rnd(i) * 0.6})`} opacity=".9" />
        ))}
      </g>
    );
  }
  // crystal adds glints, cherry petals
  const extra = species === 'crystal' && stage >= 3
    ? Array.from({ length: 4 }, (_, i) => <circle key={i} cx={(rnd(seed + i * 11) - 0.5) * 40 * scale} cy={(-h - 20 - rnd(seed + i) * 40) * scale} r="2.5" fill="#fff" />)
    : null;

  return (
    <g>
      {shadow}
      {trunk}
      {stage >= 3 && <path d={`M0 ${-h * 0.6} L${10 * scale} ${-h * 0.85}`} stroke={sp.trunk} strokeWidth={3 * scale + 1} strokeLinecap="round" />}
      {crown}
      {fruits}
      {extra}
    </g>
  );
}

/** Standalone tree badge for lists/sheets. */
export function TreeIcon({ species, stage = 4, season = 'summer', size = 64, fruit = false }: Partial<Props> & { species: SpeciesId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-50 -118 100 124" aria-hidden>
      <TreeShape species={species} stage={stage} season={season} fruit={fruit} seed={3} />
    </svg>
  );
}
