import React from 'react';
import {clamp, ease, FONT} from '../ep03voyager/art';
export type SW = {w: string; s: number; e: number; key: boolean; beat: string};
const C = {navy0: '#02050f', gold: '#ffc95a', goldHot: '#ffe6a3', white: '#ffffff'};
export const makePages = (WORDS: SW[]) => {
  const pages: SW[][] = []; const byBeat: SW[][] = []; let last = '';
  WORDS.forEach((w) => { if (w.beat !== last) { byBeat.push([]); last = w.beat; } byBeat[byBeat.length - 1].push(w); });
  byBeat.forEach((ws) => {
    let cur: SW[] = []; const flush = () => { if (cur.length) { pages.push(cur); cur = []; } };
    ws.forEach((w) => { if (cur.length && ([...cur, w].map((x) => x.w).join(' ').length > 26 || cur.length >= 5)) flush(); cur.push(w); if (/[.?!…]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush(); }); flush();
  });
  for (let k = 1; k < pages.length; k++) if (pages[k].length === 1 && !/[.?!…]$/.test(pages[k - 1][pages[k - 1].length - 1].w) && pages[k - 1].length >= 3) {
    const mv = Math.min(2, pages[k - 1].length - 2); pages[k] = [...pages[k - 1].slice(-mv), ...pages[k]]; pages[k - 1] = pages[k - 1].slice(0, -mv);
  }
  return pages.map((p, k) => { const nxt = k + 1 < pages.length ? pages[k + 1][0].s - 0.08 : 99; return {s: p[0].s - 0.08, e: Math.min(p[p.length - 1].e + 0.35, nxt), words: p}; });
};
export type Pages = ReturnType<typeof makePages>;
export const SubsView: React.FC<{t: number; PAGES: Pages; left?: number; width?: number; top?: number; height?: number; maxFs?: number}> = ({t, PAGES, left = 90, width = 900, top = 1325, height = 250, maxFs = 100}) => {
  const k = PAGES.findIndex((p) => t >= p.s && t < p.e); const p = PAGES[k]; if (!p) return null;
  const inK = ease((t - p.s) / 0.14), nx = PAGES[k + 1], abut = nx && nx.s - p.e < 0.12, outK = abut ? 1 : clamp((p.e - t) / 0.14);
  const CW = 0.76, GAP = 0.42, Wd = width; const lines = (fs: number) => { let n = 1, cur = 0; for (const w of p.words) { const wd = w.w.length * CW * fs; const add = cur === 0 ? wd : cur + GAP * fs + wd; if (add > Wd && cur > 0) { n++; cur = wd; } else cur = add; } return n; };
  const maxw = Math.max(...p.words.map((w) => w.w.length)); let fs = maxFs; while (fs > 40 && (lines(fs) > 2 || maxw * CW * fs > Wd)) fs -= 2;
  return (
    <div style={{position: 'absolute', left, width, top, height, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', columnGap: fs * 0.42, rowGap: 4, opacity: Math.min(inK, outK), transform: `translateY(${(1 - inK) * 22}px) scale(${0.95 + 0.05 * inK})`}}>
      {p.words.map((w, i) => { const spoken = t >= w.s, cur = t >= w.s && t < w.e; const pop = cur ? 1 + 0.08 * Math.sin(clamp((t - w.s) / 0.16) * Math.PI) : 1;
        return <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: fs * (w.key ? 1.06 : 1), lineHeight: 1.06, letterSpacing: -1.5, textTransform: 'uppercase', color: w.key ? C.gold : cur ? C.goldHot : C.white, opacity: spoken ? 1 : 0.5, WebkitTextStroke: `${Math.round(fs * 0.13)}px ${C.navy0}`, paintOrder: 'stroke fill', display: 'inline-block', whiteSpace: 'nowrap', transform: `scale(${pop})`, textShadow: w.key || cur ? '0 0 34px rgba(255,190,60,.55), 0 8px 0 rgba(2,5,15,.5)' : '0 8px 0 rgba(2,5,15,.5)'}}>{w.w}</span>; })}
    </div>
  );
};
