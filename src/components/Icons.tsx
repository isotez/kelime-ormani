/** One consistent rounded-stroke icon set (24px grid, 2.2 stroke). */
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 24): SVGProps<SVGSVGElement> => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round',
});

export const IconHome = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z" fill="currentColor" fillOpacity=".15" /></svg>
);
export const IconBook = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" fill="currentColor" fillOpacity=".15" /></svg>
);
export const IconTarget = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity=".15" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>
);
export const IconTree = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 21v-6M12 15l-3-2.5M12 16.5l3-2.5" /><path d="M12 3c-3.6 0-6 2.7-6 5.6 0 .9.2 1.6.6 2.3A3.6 3.6 0 0 0 8.6 17h6.8a3.6 3.6 0 0 0 2-6.1c.4-.7.6-1.4.6-2.3C18 5.7 15.6 3 12 3z" fill="currentColor" fillOpacity=".15" /></svg>
);
export const IconUser = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="8.5" r="4" fill="currentColor" fillOpacity=".15" /><path d="M4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" /></svg>
);
export const IconGear = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
);
export const IconSpeaker = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
);
export const IconX = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const IconBack = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M15 5l-7 7 7 7" /></svg>;
export const IconArrow = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const IconCheck = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const IconPlus = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M12 5v14M5 12h14" /></svg>;
export const IconFlip = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" /></svg>
);
export const IconHeart = ({ size, filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base(size)} {...p}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" fill={filled ? 'currentColor' : 'none'} /></svg>
);
export const IconChart = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M5 20V11M12 20V5M19 20v-6" /></svg>;
export const IconTrash = ({ size, ...p }: P) => <svg {...base(size)} {...p}><path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7" /></svg>;
export const IconSearch = ({ size, ...p }: P) => <svg {...base(size)} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>;
export const IconShield = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6z" fill="currentColor" fillOpacity=".2" /></svg>
);

/** Filled, colourful game currencies/indicators. */
export const Flame = ({ size = 22, dim = false }: { size?: number; dim?: boolean }) => (
  <svg className={`flame ${dim ? 'dim' : ''}`} width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2.5c.6 3-1.6 4.6-3 6.4C7.6 10.7 6.5 12.6 6.5 15a5.5 5.5 0 0 0 11 0c0-2.6-1.3-4.3-2.3-5.6-.4 1.3-1.1 2-2 2.3.6-3.1-.1-6.6-1.2-9.2z" fill="#ff8a3d" />
    <path d="M12 12.2c-1.5 1.4-2.6 2.6-2.6 4.1a2.6 2.6 0 0 0 5.2 0c0-1.5-1.1-2.7-2.6-4.1z" fill="#ffd95c" />
  </svg>
);
export const Leaf = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M20 4C10 4 4.5 8.5 4.5 15c0 1.6.5 3 1.3 4.1C7.5 13.8 11 10.6 15 9c-3.4 2.2-6.2 5.6-7.6 10.4 1.1.6 2.4 1 3.9 1C17.6 20.4 20 14 20 4z" fill="#58b847" />
    <path d="M20 4c0 4-.6 7.4-1.9 10" stroke="#8fd16a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
  </svg>
);
export const Bolt = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M13.5 2 5 13.5h6L10 22l9-12h-6.2z" fill="#fbc531" stroke="#e3a514" strokeWidth="1.4" strokeLinejoin="round" /></svg>
);
export const Star = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="#fbc531" stroke="#e3a514" strokeWidth="1.4" strokeLinejoin="round" /></svg>
);
