import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Defs} from '../World';
import {Defs2, SH, e3} from '../ep01hq/kit';
import {clamp} from '../theme';
import {Dust, HookCard, NextCard} from '../shared/Polish';
import {makePages, SubsView, SW} from '../shared/SubsFromWords';
import {SCENES as S1, Transition as T1, TrEdge as E1, Push as P1, D as D1} from '../ep01hq/Comp';
import {SCENES as S2, Transition as T2, TrEdge as E2, Push as P2, D as D2} from '../ep02rome/Comp';
import {Cave, Pyramid, Steam, Flight, Tables, Aqueduct, Pax, Vax, LP} from './newScenes';
import l1 from './layout1.json';
import l2 from './layout2.json';

const FPS = 30;
const NEWS: Record<string, React.FC<LP>> = {cave: Cave, pyramid: Pyramid, steam: Steam, flight: Flight, tables: Tables, aqueduct: Aqueduct, pax: Pax, vax: Vax};
const mk = (L: any, SCENES: any[], Tr: any, Edge: any, Push: any, D: number, hook: [string, string], next: [string, string], titleEp: string, ep: 1 | 2) => {
  const PAGES = makePages(L.words as SW[]);
  const TOTAL: number = L.total;
  const items: any[] = [];
  SCENES.forEach((s: any, i: number) => { const info = L.orig[s.id]; const fromO = Math.round(s.a * FPS) - (i ? D : 0); const seq = fromO + Math.round(info.shift * FPS); const end = Math.round((info.end ?? (s.b + info.shift)) * FPS); items.push({kind: 'orig', s, i, fromO, seq, dur: Math.max(1, end - seq)}); });
  L.news.forEach((n: any) => { const seq = Math.round(n.a * FPS) - D; items.push({kind: 'new', n, seq, dur: Math.round(n.b * FPS) - seq, tr: n.tr}); });
  items.sort((x, y) => x.seq - y.seq);
  const Comp: React.FC = () => {
    const f = useCurrentFrame(); const t = f / FPS; const tl = t - L.tailShift;
    const titleIn = e3((tl - L.titleAt) / 1.1), subIn = e3((tl - L.titleAt - (ep === 1 ? 0.9 : 0.9)) / 1.0);
    const fadeOut = clamp((t - (TOTAL - 0.9)) / 0.9);
    return (
      <AbsoluteFill style={{background: ep === 1 ? '#02050f' : 'linear-gradient(to bottom, #0a1646 0%, #071035 55%, #050b26 100%)'}}>
        <Audio src={staticFile(L.audio)} />
        {items.map((it, k) => {
          if (it.kind === 'orig') { const C = it.s.C; return (
            <Sequence key={'o' + k} from={it.seq} durationInFrames={it.dur} layout="none">
              <Tr tr={it.s.tr}><Push dur={it.dur}><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs /><Defs2 /><g transform={`translate(0 ${SH})`}><C from={it.fromO} /></g></svg></Push></Tr><Edge tr={it.s.tr} />
            </Sequence>); }
          const N = NEWS[it.n.id]; return (
            <Sequence key={'n' + k} from={it.seq} durationInFrames={it.dur} layout="none">
              <Tr tr={it.tr}><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs /><Defs2 /><g transform={`translate(0 ${SH})`}><N from={it.seq} a={it.n.a} b={it.n.b} m={it.n.m} /></g></svg></Tr><Edge tr={it.tr} />
            </Sequence>);
        })}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(2,4,16,.6) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(2,4,16,0) 66%, rgba(2,4,16,.5) 100%)'}} />
        <Dust t={t} />
        <SubsView t={t} PAGES={PAGES} />
        <HookCard t={t} lines={hook} y={300} />
        <NextCard t={t} at={L.nextAt} title={next} y={1000} />
        {titleIn > 0 && (
          <AbsoluteFill style={{alignItems: 'center', top: 360, height: 400}}>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 132, letterSpacing: 18 - titleIn * 4, color: '#ffe6a3', opacity: titleIn, marginLeft: 18, textShadow: '0 0 60px rgba(255,190,60,.95), 0 0 150px rgba(255,160,40,.55)'}}>HUMANITY</div>
            <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 7, color: '#ffffff', marginTop: 20, opacity: subIn, textShadow: '0 4px 14px rgba(2,5,15,.9)'}}>{titleEp}</div>
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{background: '#02050f', opacity: fadeOut}} />
      </AbsoluteFill>
    );
  };
  return {Comp, TOTAL};
};
const E1R = mk(l1, S1 as any, T1 as any, E1 as any, P1 as any, D1, ['EIGHT BILLION PEOPLE.', 'ONE STORY.'], ['HOW ROME BUILT', 'AN EMPIRE'], 'EPISODE 1 · THE STORY OF HUMANITY', 1);
const E2R = mk(l2, S2 as any, T2 as any, E2 as any, P2 as any, D2, ['ONE SMALL CITY.', 'THREE CONTINENTS.'], ['THE MACHINE THAT', 'WENT SILENT'], 'EPISODE 2 · HOW ROME BUILT AN EMPIRE', 2);
export const Episode1Long = E1R.Comp; export const TOTAL1L = E1R.TOTAL;
export const Episode2Long = E2R.Comp; export const TOTAL2L = E2R.TOTAL;
