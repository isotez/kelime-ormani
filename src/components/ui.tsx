/** Shared UI primitives. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStore, type Route } from '../lib/store';
import { liveStreak, level } from '../lib/engine';
import { Bolt, Flame, IconBack, IconBook, IconHome, IconTarget, IconTree, IconUser, Leaf } from './Icons';
import { sfx } from '../lib/audio';

export function Bar({ value, className = '', style }: { value: number; className?: string; style?: React.CSSProperties }) {
  const [w, setW] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setW(value)); return () => cancelAnimationFrame(id); }, [value]);
  return <div className={`bar ${className}`} style={style}><i style={{ width: `${Math.max(0, Math.min(1, w)) * 100}%` }} /></div>;
}

/** Counts up/down smoothly whenever the value changes. */
export function AnimatedNumber({ value, duration = 900 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(a + (value - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value, duration]);
  return <>{shown.toLocaleString('tr-TR')}</>;
}

export function TopBar({ transparent = false }: { transparent?: boolean }) {
  const { state, go } = useStore();
  const streak = liveStreak(state);
  const lv = level(state);
  return (
    <div className="topbar" style={transparent ? {} : { background: 'var(--cream)' }}>
      <button className="avatar" onClick={() => go({ name: 'profile' })} aria-label="Profil">{state.name.charAt(0).toUpperCase()}</button>
      <div className="grow" />
      <button className="stat-pill" onClick={() => go({ name: 'profile' })} title="Günlük seri"><Flame dim={streak === 0} /><span style={{ color: streak ? 'var(--orange)' : 'var(--ink-3)' }}><AnimatedNumber value={streak} /></span></button>
      <button className="stat-pill" onClick={() => go({ name: 'forest' })} title="Yapraklar"><Leaf /><span style={{ color: 'var(--green-dark)' }}><AnimatedNumber value={state.leaves} /></span></button>
      <button className="stat-pill" onClick={() => go({ name: 'stats' })} title="Seviye"><Bolt /><span style={{ color: 'var(--yellow-dark)' }}>Sv {lv.level}</span></button>
    </div>
  );
}

const TABS: { name: Route['name']; label: string; Icon: typeof IconHome }[] = [
  { name: 'home', label: 'Ana Sayfa', Icon: IconHome },
  { name: 'learn', label: 'Öğren', Icon: IconBook },
  { name: 'quiz', label: 'Quiz', Icon: IconTarget },
  { name: 'forest', label: 'Ormanım', Icon: IconTree },
  { name: 'profile', label: 'Profil', Icon: IconUser },
];

export function TabBar() {
  const { route, go } = useStore();
  const active = (['stats', 'achievements'] as string[]).includes(route.name) ? 'profile' : route.name === 'words' ? 'learn' : route.name;
  return (
    <nav className="tabbar">
      {TABS.map(({ name, label, Icon }) => (
        <button key={name} className={`tab ${active === name ? 'on' : ''}`} onClick={() => { sfx('tap'); go({ name } as Route); }}>
          <Icon size={25} />
          {label}
        </button>
      ))}
    </nav>
  );
}

export function Header({ title, right, onBack }: { title: ReactNode; right?: ReactNode; onBack?: () => void }) {
  const { back } = useStore();
  return (
    <div className="topbar" style={{ background: 'var(--cream)', position: 'sticky', top: 0, zIndex: 10 }}>
      <button className="icon-btn" onClick={onBack ?? back} aria-label="Geri"><IconBack /></button>
      <h1 className="h2 grow" style={{ textAlign: 'center' }}>{title}</h1>
      <div style={{ minWidth: 42, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
    </div>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="grip" />
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className="row between" style={{ width: '100%', padding: '12px 0' }} onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <span className="bold">{label}</span>
      <span className={`switch ${on ? 'on' : ''}`} />
    </button>
  );
}

// ─── Celebration effects (imperative, DOM-based so any screen can fire them) ──
const COLORS = ['#58b847', '#fbc531', '#ff8a3d', '#3fa7d6', '#ef6b5b', '#9b6bd3', '#8fd16a'];

export function burst(x = window.innerWidth / 2, y = window.innerHeight / 2.5, count = 36) {
  const host = document.createElement('div');
  host.className = 'particles';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const ang = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 180;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = COLORS[i % COLORS.length];
    p.style.setProperty('--x', `${Math.cos(ang) * dist}px`);
    p.style.setProperty('--y', `${Math.sin(ang) * dist + 160}px`);
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    p.style.setProperty('--d', `${1 + Math.random() * 0.8}s`);
    if (i % 3 === 0) p.style.borderRadius = '50%';
    host.appendChild(p);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 2000);
}

export function floatXp(amount: number, x = window.innerWidth / 2, y = window.innerHeight / 2) {
  const el = document.createElement('div');
  el.className = 'xp-float';
  el.textContent = `+${amount} XP`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function Ring({ value, size = 64, stroke = 8, color = 'var(--green)', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [v, setV] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setV(value)); return () => cancelAnimationFrame(id); }, [value]);
  return (
    <div className="goal-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#ede7d5" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, v))} />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function highlight(sentence: string, word: string) {
  const i = sentence.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return sentence;
  return <>{sentence.slice(0, i)}<mark>{sentence.slice(i, i + word.length)}</mark>{sentence.slice(i + word.length)}</>;
}
