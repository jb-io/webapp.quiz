import { useMemo } from 'react';
import type { CSSProperties } from 'react';

const COLORS = ['#ffd23f', '#1f5fe0', '#d42a78', '#ffffff', '#35c46a'];

/** Pure CSS animation; switched off by `prefers-reduced-motion` in styles.css. */
export default function Confetti({ count = 40 }: { count?: number }) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, i): CSSProperties => ({
    left: `${Math.random() * 100}%`,
    background: COLORS[i % COLORS.length],
    animationDelay: `${Math.random() * 0.5}s`,
    animationDuration: `${1.8 + Math.random() * 1.6}s`,
    '--drift': `${Math.random() * 160 - 80}px`,
    '--spin': `${Math.random() * 900 - 450}deg`,
  } as CSSProperties)), [count]);
  return <div className="confetti" aria-hidden>{pieces.map((style, i) => <i key={i} style={style} />)}</div>;
}
