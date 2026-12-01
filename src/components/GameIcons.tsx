/**
 * Illustrated duotone icons drawn in the app palette — replaces platform emoji
 * so every screen renders the same on iPhone, Android and desktop.
 * All share one 32px grid, a 2px dark outline and a soft highlight.
 */
import type { ReactNode } from 'react';

const INK = '#2c3627';

function Ico({ size = 28, children, label }: { size?: number; children: ReactNode; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </svg>
  );
}

type P = { size?: number };

export const ICards = ({ size }: P) => (
  <Ico size={size}>
    <rect x="5" y="8" width="15" height="19" rx="3" fill="#fff" transform="rotate(-8 12 17)" />
    <rect x="11" y="5" width="15" height="19" rx="3" fill="#8fd16a" />
    <path d="M15 11h7M15 15h5" stroke="#fff" />
  </Ico>
);
export const ITarget = ({ size }: P) => (
  <Ico size={size}>
    <circle cx="16" cy="16" r="11" fill="#fff" />
    <circle cx="16" cy="16" r="7" fill="#3fa7d6" />
    <circle cx="16" cy="16" r="3" fill="#fff" />
    <path d="M16 16l9-9M22 5v3h3" />
  </Ico>
);
export const IPuzzle = ({ size }: P) => (
  <Ico size={size}>
    <path d="M6 10h5a3 3 0 1 1 6 0h5v5a3 3 0 1 1 0 6v5h-5a3 3 0 1 0-6 0H6v-5a3 3 0 1 0 0-6z" fill="#fbc531" />
  </Ico>
);
export const ITree = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 28v-8" stroke="#8a5a35" strokeWidth="3" />
    <path d="M16 4c-5 0-8.5 3.6-8.5 7.6 0 1.2.3 2.2.8 3.1A4.8 4.8 0 0 0 11 23h10a4.8 4.8 0 0 0 2.7-8.3c.5-.9.8-1.9.8-3.1C24.5 7.6 21 4 16 4z" fill="#6cc04a" />
    <circle cx="12.5" cy="12" r="1.6" fill="#ef6b5b" stroke="none" /><circle cx="19" cy="16" r="1.6" fill="#ef6b5b" stroke="none" />
  </Ico>
);
export const ISprout = ({ size }: P) => (
  <Ico size={size}>
    <path d="M7 27h18" stroke="#8a5a35" strokeWidth="2.4" />
    <path d="M16 27V15" />
    <path d="M16 16c-1-5-5-7-9-6 0 4 4 7 9 6z" fill="#8fd16a" />
    <path d="M16 13c1-5 5-7 9-6 0 4-4 7-9 6z" fill="#58b847" />
  </Ico>
);
export const IGift = ({ size }: P) => (
  <Ico size={size}>
    <rect x="5" y="13" width="22" height="14" rx="2" fill="#ef6b5b" />
    <rect x="4" y="9" width="24" height="5" rx="1.5" fill="#ff8a7a" />
    <path d="M16 9v18" stroke="#fbc531" strokeWidth="3" />
    <path d="M16 9c-2-4-7-5-7-2s5 2 7 2zM16 9c2-4 7-5 7-2s-5 2-7 2z" fill="#fbc531" />
  </Ico>
);
export const IBook = ({ size }: P) => (
  <Ico size={size}>
    <path d="M5 7c4-1.5 8-1 11 1.5V27c-3-2.5-7-3-11-1.5z" fill="#8fd16a" />
    <path d="M27 7c-4-1.5-8-1-11 1.5V27c3-2.5 7-3 11-1.5z" fill="#6cc04a" />
  </Ico>
);
export const ICrown = ({ size }: P) => (
  <Ico size={size}>
    <path d="M5 24 4 10l7 5 5-8 5 8 7-5-1 14z" fill="#fbc531" />
    <path d="M6 24h20" />
    <circle cx="16" cy="18" r="1.8" fill="#ef6b5b" stroke="none" />
  </Ico>
);
export const IClock = ({ size }: P) => (
  <Ico size={size}>
    <circle cx="16" cy="17" r="10" fill="#fff" />
    <path d="M16 11v6l4 3" />
    <path d="M7 6 4 9M25 6l3 3" stroke="#ef6b5b" strokeWidth="2.6" />
  </Ico>
);
export const IRepeat = ({ size }: P) => (
  <Ico size={size}>
    <circle cx="16" cy="16" r="11" fill="#e2f3fb" />
    <path d="M10 14a6.5 6.5 0 0 1 11-3l1.5 1.5M22.5 8.5V12H19M22 18a6.5 6.5 0 0 1-11 3l-1.5-1.5M9.5 23.5V20H13" stroke="#2a88b4" />
  </Ico>
);
export const IFlag = ({ size }: P) => (
  <Ico size={size}>
    <path d="M8 28V5" />
    <path d="M8 6h15l-3.5 5 3.5 5H8z" fill="#ef6b5b" />
  </Ico>
);
export const ICheck = ({ size }: P) => (
  <Ico size={size}>
    <circle cx="16" cy="16" r="11" fill="#8fd16a" />
    <path d="M11 16.5l3.5 3.5 7-7.5" stroke="#fff" strokeWidth="3" />
  </Ico>
);
export const IBolt = ({ size }: P) => (
  <Ico size={size}>
    <path d="M18 3 7 18h8l-2 11 12-16h-8z" fill="#fbc531" />
  </Ico>
);
export const IHeadphones = ({ size }: P) => (
  <Ico size={size}>
    <path d="M6 19v-3a10 10 0 0 1 20 0v3" />
    <rect x="4" y="18" width="6" height="9" rx="2.5" fill="#3fa7d6" />
    <rect x="22" y="18" width="6" height="9" rx="2.5" fill="#3fa7d6" />
  </Ico>
);
export const IKeyboard = ({ size }: P) => (
  <Ico size={size}>
    <rect x="3" y="8" width="26" height="16" rx="3" fill="#efe6fb" />
    <path d="M8 13h1M12 13h1M16 13h1M20 13h1M24 13h0M8 17h1M24 17h0M11 20h10" stroke="#9b6bd3" strokeWidth="2.4" />
  </Ico>
);
export const IHundred = ({ size }: P) => (
  <Ico size={size}>
    <circle cx="16" cy="16" r="12" fill="#ffe6d6" />
    <path d="M8 12v8M12 16a2.2 4 0 1 0 4.4 0 2.2 4 0 1 0-4.4 0M18.5 16a2.2 4 0 1 0 4.4 0 2.2 4 0 1 0-4.4 0" stroke="#e66a1f" />
    <path d="M9 24h14" stroke="#e66a1f" />
  </Ico>
);
export const IFlame = ({ size, dim = false }: P & { dim?: boolean }) => (
  <Ico size={size}>
    <path d="M16 3c.8 4-2.1 6.1-4 8.5C10.1 13.9 8.7 16.4 8.7 19.6a7.3 7.3 0 0 0 14.6 0c0-3.4-1.7-5.7-3-7.4-.5 1.7-1.5 2.6-2.6 3 .8-4.1-.2-8.8-1.7-12.2z" fill={dim ? '#d7d2c3' : '#ff8a3d'} />
    {!dim && <path d="M16 16.2c-2 1.9-3.4 3.4-3.4 5.4a3.4 3.4 0 0 0 6.8 0c0-2-1.4-3.5-3.4-5.4z" fill="#ffd95c" stroke="none" />}
  </Ico>
);
export const IStar = ({ size }: P) => (
  <Ico size={size}>
    <path d="m16 4 3.6 7.4 8.2 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.3 3.8 1.4-8.1-5.9-5.7 8.2-1.2z" fill="#fbc531" />
  </Ico>
);
export const ITrophy = ({ size }: P) => (
  <Ico size={size}>
    <path d="M10 5h12v6a6 6 0 0 1-12 0z" fill="#fbc531" />
    <path d="M10 7H6a4 4 0 0 0 4 5M22 7h4a4 4 0 0 1-4 5M16 17v5M11 27h10l-1.5-5h-7z" />
  </Ico>
);
export const ISeed = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 5c5 4 7 9 7 13a7 7 0 0 1-14 0c0-4 2-9 7-13z" fill="#c79a5b" />
    <path d="M16 11v12" stroke="#8a5a35" />
  </Ico>
);
export const IDrop = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 4c4 6 8 10 8 14.5a8 8 0 0 1-16 0C8 14 12 10 16 4z" fill="#7cc7ea" />
  </Ico>
);
export const IFlower = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 28V18" stroke="#58b847" />
    <circle cx="16" cy="9" r="3.5" fill="#ff8fb1" /><circle cx="11" cy="13" r="3.5" fill="#ff8fb1" />
    <circle cx="21" cy="13" r="3.5" fill="#ff8fb1" /><circle cx="13" cy="18" r="3.5" fill="#ff8fb1" />
    <circle cx="19" cy="18" r="3.5" fill="#ff8fb1" /><circle cx="16" cy="14" r="2.5" fill="#fbc531" />
  </Ico>
);
export const IApple = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 10c-3-2-9-1.5-9 5.5C7 22 11 27 13.5 27c1.2 0 1.6-.6 2.5-.6s1.3.6 2.5.6C21 27 25 22 25 15.5 25 8.5 19 8 16 10z" fill="#ef6b5b" />
    <path d="M16 10c0-3 1-5 3-6" /><path d="M17 7c2-2 5-2 6 0-2 1.5-4 1.5-6 0z" fill="#58b847" />
  </Ico>
);
export const IHeart = ({ size }: P) => (
  <Ico size={size}>
    <path d="M16 27S5 20.5 5 12.6A6 6 0 0 1 16 9a6 6 0 0 1 11 3.6C27 20.5 16 27 16 27z" fill="#fbc531" />
  </Ico>
);
export const IPencil = ({ size }: P) => (
  <Ico size={size}>
    <path d="M6 26l1.5-6L21 6.5a3 3 0 0 1 4.5 4.5L12 24.5z" fill="#c4a8ec" />
    <path d="M18.5 9l4.5 4.5M6 26l6-1.5" />
  </Ico>
);

/** Mission id → icon, so mission definitions stay plain data. */
export const MISSION_ICON: Record<string, (p: P) => JSX.Element> = {
  new5: ISprout, new10: ISprout, rev10: IRepeat, quiz1: ITarget, quiz2: IFlag, cor15: ICheck,
  xp60: IBolt, listen1: IHeadphones, match1: IPuzzle, type1: IKeyboard, perfect1: IHundred,
};
