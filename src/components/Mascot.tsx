/**
 * "Filiz" — the app's original mascot: a round sprout-seed with two leaves.
 * Moods change eyes, mouth, arms and motion.
 */
export type Mood = 'happy' | 'cheer' | 'think' | 'sad' | 'wave';

export function Mascot({ size = 120, mood = 'happy', className = '' }: { size?: number; mood?: Mood; className?: string }) {
  const closedEyes = mood === 'cheer';
  return (
    <svg className={`mascot ${mood} ${className}`} width={size} height={size * 1.08} viewBox="0 0 120 130" aria-hidden>
      <defs>
        <radialGradient id="mBody" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#a6e07c" />
          <stop offset=".6" stopColor="#6cc04a" />
          <stop offset="1" stopColor="#47a035" />
        </radialGradient>
        <linearGradient id="mLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9be06e" />
          <stop offset="1" stopColor="#3e9a31" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="124" rx="34" ry="5" fill="#000" opacity=".08" />
      <g className="body">
        {/* stem + leaves */}
        <path d="M60 38 Q59 28 62 20" stroke="#3e8f2e" strokeWidth="4" strokeLinecap="round" fill="none" />
        <g className="leafL"><path d="M61 22 C50 8 34 10 30 16 C38 26 52 28 61 22Z" fill="url(#mLeaf)" /><path d="M58 21 C50 18 42 17 35 17" stroke="#c8f0a8" strokeWidth="1.6" fill="none" strokeLinecap="round" /></g>
        <g className="leafR"><path d="M62 21 C70 5 88 6 92 12 C85 23 71 27 62 21Z" fill="url(#mLeaf)" /><path d="M65 20 C72 15 80 13 87 13" stroke="#c8f0a8" strokeWidth="1.6" fill="none" strokeLinecap="round" /></g>

        {/* arms */}
        {mood === 'cheer' || mood === 'wave' ? (
          <>
            <path d={mood === 'wave' ? 'M22 82 Q12 76 14 66' : 'M22 78 Q10 66 14 54'} stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M98 78 Q110 66 106 54" stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
          </>
        ) : mood === 'think' ? (
          <>
            <path d="M22 88 Q14 96 20 104" stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M98 86 Q100 74 88 76" stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <path d="M22 86 Q12 94 18 104" stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M98 86 Q108 94 102 104" stroke="#4fa83c" strokeWidth="9" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* feet */}
        <ellipse cx="45" cy="118" rx="11" ry="6" fill="#f2a93b" />
        <ellipse cx="75" cy="118" rx="11" ry="6" fill="#f2a93b" />

        {/* body */}
        <path d="M60 36 C88 36 102 60 102 82 C102 106 84 118 60 118 C36 118 18 106 18 82 C18 60 32 36 60 36Z" fill="url(#mBody)" />
        <ellipse cx="60" cy="96" rx="26" ry="18" fill="#e9f8d8" opacity=".9" />
        <path d="M48 98 q4 3 8 0 M58 104 q4 3 8 0 M66 95 q3 2 6 0" stroke="#c4e6a4" strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="40" cy="52" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 40 52)" />

        {/* face */}
        <g className={closedEyes ? '' : 'eyes'}>
          {closedEyes ? (
            <>
              <path d="M36 70 q8 -9 16 0" stroke="#2c3627" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M68 70 q8 -9 16 0" stroke="#2c3627" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="44" cy="68" rx="11" ry="12.5" fill="#fff" />
              <ellipse cx="76" cy="68" rx="11" ry="12.5" fill="#fff" />
              <circle cx={mood === 'think' ? 47 : 45} cy={mood === 'sad' ? 71 : mood === 'think' ? 65 : 69} r="6.5" fill="#2c3627" />
              <circle cx={mood === 'think' ? 79 : 75} cy={mood === 'sad' ? 71 : mood === 'think' ? 65 : 69} r="6.5" fill="#2c3627" />
              <circle cx={mood === 'think' ? 49 : 47} cy={mood === 'think' ? 62 : 66} r="2.4" fill="#fff" />
              <circle cx={mood === 'think' ? 81 : 77} cy={mood === 'think' ? 62 : 66} r="2.4" fill="#fff" />
            </>
          )}
        </g>
        {mood === 'sad' && (
          <>
            <path d="M34 54 l14 4" stroke="#2c3627" strokeWidth="3" strokeLinecap="round" />
            <path d="M86 54 l-14 4" stroke="#2c3627" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        <ellipse cx="32" cy="84" rx="6" ry="4" fill="#ff9e9e" opacity=".55" />
        <ellipse cx="88" cy="84" rx="6" ry="4" fill="#ff9e9e" opacity=".55" />
        {mood === 'sad' ? (
          <path d="M53 88 q7 -5 14 0" stroke="#2c3627" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        ) : mood === 'think' ? (
          <path d="M55 86 h10" stroke="#2c3627" strokeWidth="3.4" strokeLinecap="round" />
        ) : mood === 'cheer' ? (
          <path d="M50 81 q10 14 20 0 z" fill="#2c3627" stroke="#2c3627" strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <path d="M52 82 q8 8 16 0" stroke="#2c3627" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
