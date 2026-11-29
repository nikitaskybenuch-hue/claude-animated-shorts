import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import phrases from './phrases.json';
import {FPS, clamp, backOut} from './theme';

type Word = {w: string; s: number; e: number};
const EMPH = new Set(['enormous.', 'tribes.', 'cities.', 'stars.', 'oceans.', 'ideas', 'glow.', 'story.', 'writing', 'small...', 'stories', 'seeds,', 'electricity...', 'billions', 'window']);
// split each phrase into pages of up to 3 words -> big readable subtitles
const pages = (() => {
  const out: {words: Word[]; s: number; e: number}[] = [];
  (phrases as any[]).forEach((p) => {
    const ws: Word[] = p.words; const n = ws.length; const per = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 4;
    for (let i = 0; i < n; i += per) { const g = ws.slice(i, i + per); out.push({words: g, s: g[0].s, e: g[g.length - 1].e}); }
  });
  return out;
})();

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const idx = pages.findIndex((p, i) => t >= p.s - 0.04 && t < Math.max(p.e + 0.22, (pages[i + 1]?.s ?? 999) - 0.02) && t < (pages[i + 1]?.s ?? 999) - 0.02 + 0.0);
  const page = pages[idx]; if (!page || t > page.e + 0.55) return null;
  const tail = clamp((t - page.e - 0.05) / 0.2);
  const pin = clamp((t - page.s + 0.04) / 0.12);
  const big = page.words.length <= 2 ? 150 : page.words.length === 3 ? 128 : 112;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1470, height: 330, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '0 44px', opacity: 1 - tail * 0.9, transform: `translateY(${(1 - pin) * 20}px)`}}>
      {page.words.map((w, i) => {
        const k = backOut((t - w.s + 0.05) / 0.22); const shown = t >= w.s - 0.05;
        const cur = t >= w.s && t < w.e + 0.03; const em = EMPH.has(w.w.toLowerCase());
        const col = cur || em ? '#ffd21f' : '#ffffff';
        return (
          <span key={i} style={{
            fontFamily: 'Inter, "Inter Display", sans-serif', fontWeight: 900, fontSize: Math.min(big * (em ? 1.08 : 1), 930 / (w.w.length * 0.66)), lineHeight: 1.04, letterSpacing: -2, textTransform: 'uppercase',
            color: col, WebkitTextStroke: '14px #050b26', paintOrder: 'stroke fill', opacity: shown ? 1 : 0,
            transform: `scale(${shown ? 0.55 + 0.45 * k + (cur ? 0.07 : 0) : 0.5}) translateY(${(1 - clamp(k)) * 30}px)`, display: 'inline-block',
            textShadow: cur || em ? '0 0 38px rgba(255,200,60,0.65), 0 10px 0 rgba(3,6,22,.55)' : '0 10px 0 rgba(3,6,22,.55)',
          }}>{w.w.replace(/\.\.\.$/, '…')}</span>
        );
      })}
    </div>
  );
};
