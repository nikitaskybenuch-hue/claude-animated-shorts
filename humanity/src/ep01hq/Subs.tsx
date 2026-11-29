import React from 'react';
import {useCurrentFrame} from 'remotion';
import {PAGES, FPS, e3} from './kit';
import {clamp} from '../theme';

// Two-line max, safe margins (90 px), above the platform UI zone. Word-level sync from the transcript.
export const Subs: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = PAGES.findIndex((p) => t >= p.s && t < p.e);
  const p = PAGES[k]; if (!p) return null;
  const nx = PAGES[k + 1]; const abut = nx && nx.s - p.e < 0.12; // hand off cleanly: no fade-out dip when the next page follows at once
  const inK = e3((t - p.s) / 0.14), outK = abut ? 1 : clamp((p.e - t) / 0.14);
  // pick the largest font size whose greedy wrap fits the page into at most two lines (900 px wide)
  const CW = 0.76, GAP = 0.42, WIDTH = 900;
  const lines = (fs: number) => { let n = 1, cur = 0; for (const w of p.words) { const wd = w.w.replace(/\.\.\./, '…').length * CW * fs; const add = cur === 0 ? wd : cur + GAP * fs + wd; if (add > WIDTH && cur > 0) { n++; cur = wd; } else cur = add; } return n; };
  let fs = 100; while (fs > 60 && lines(fs) > 2) fs -= 2;
  return (
    <div style={{position: 'absolute', left: 90, width: 900, top: 1325, height: 250, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', columnGap: fs * 0.42, rowGap: 4, opacity: Math.min(inK, outK), transform: `translateY(${(1 - inK) * 22}px) scale(${0.95 + 0.05 * inK})`}}>
      {p.words.map((w: any, i: number) => {
        const spoken = t >= w.s, cur = t >= w.s && t < w.e;
        const pop = cur ? 1 + 0.08 * Math.sin(clamp((t - w.s) / 0.16) * Math.PI) : 1;
        const col = w.key ? '#ffc93c' : cur ? '#fff2c4' : '#ffffff';
        return (
          <span key={i} style={{
            fontFamily: 'Inter, "Inter Display", sans-serif', fontWeight: 900, fontSize: fs * (w.key ? 1.06 : 1), lineHeight: 1.06, letterSpacing: -1.5, textTransform: 'uppercase',
            color: col, opacity: spoken ? 1 : 0.5, WebkitTextStroke: `${Math.round(fs * 0.13)}px #050b26`, paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${pop})`,
            textShadow: w.key || cur ? '0 0 34px rgba(255,190,50,.55), 0 8px 0 rgba(3,6,22,.5)' : '0 8px 0 rgba(3,6,22,.5)',
          }}>{w.w.replace(/\.\.\.$/, '…')}</span>
        );
      })}
    </div>
  );
};
