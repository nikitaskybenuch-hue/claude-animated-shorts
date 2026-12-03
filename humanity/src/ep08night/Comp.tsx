// Episode 8: HOW HUMANS CONQUERED THE NIGHT (~30 min, 1920x1080). Scenes are chosen by each beat's scene spec.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Defs, Glow} from '../World';
import {BEATS, CHAPTERS, WORDS, FPS, TOTAL, C, SOLVED_AT, Beat} from './timeline';
import {clamp, ease, easeOut, pr, rnd, FONT, SkyGrad, StarField} from './kit';
import {SP, SkyScene, FireScene, CaveScene, ExhibitScene, StreetScene, BedScene, LabScene, RoomScene, HouseScene} from './scenesA';
import {StatScene, CompareScene, CostScene, QuestionScene, TitleScene, TimelineScene, SeaScene, StationScene, VsScene, FairScene, MapScene, EarthScene, FarmScene, FirehouseScene, SurgeryScene, TheaterScene, BlackoutScene, ConstScene, ParkScene, LighthouseScene, FactoryScene, RecapScene, NiagaraScene, TurtleScene, BirdsScene, LightIcon} from './scenesB';
import {makePages, SubsView, SW} from '../shared/SubsFromWords';

const SCENES: Record<string, React.FC<SP>> = {sky: SkyScene, fire: FireScene, cave: CaveScene, exhibit: ExhibitScene, street: StreetScene, bed: BedScene, lab: LabScene, room: RoomScene, house: HouseScene,
  stat: StatScene, compare: CompareScene, cost: CostScene, question: QuestionScene, title: TitleScene, timeline: TimelineScene, sea: SeaScene, station: StationScene, vs: VsScene, fair: FairScene, map: MapScene, earth: EarthScene,
  farm: FarmScene, firehouse: FirehouseScene, surgery: SurgeryScene, theater: TheaterScene, blackout: BlackoutScene, constellations: ConstScene, park: ParkScene, lighthouse: LighthouseScene, factory: FactoryScene, recap: RecapScene,
  niagara: NiagaraScene, turtles: TurtleScene, birds: BirdsScene};
const PAGES = makePages(WORDS as SW[]);
const TR = 0.55;
// one light source per part: fire, lamp, candle, lantern, gas, bulb, pylon, LED, planet, star
const PART_ICON = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const enterStyle = (type: string, k: number, role: 'in' | 'out'): React.CSSProperties => {
  switch (type) {
    case 'whip': return role === 'in' ? {transform: `translateX(${(1 - k) * 1920}px)`} : {transform: `translateX(${-k * 600}px)`, opacity: 1 - k * 0.6};
    case 'zoom': return role === 'in' ? {transform: `scale(${1.8 - 0.8 * k})`, opacity: k, transformOrigin: '50% 45%'} : {transform: `scale(${1 + 0.35 * k})`, opacity: 1 - k, transformOrigin: '50% 45%'};
    case 'iris': return role === 'in' ? {clipPath: `circle(${k * 1300}px at 960px 500px)`} : {};
    case 'dip': return role === 'in' ? {opacity: k > 0.5 ? (k - 0.5) * 2 : 0} : {opacity: k < 0.5 ? 1 - k * 2 : 0};
    default: return role === 'in' ? {opacity: k > 0.5 ? 1 : 0} : {opacity: k < 0.5 ? 1 : 0};
  }
};
const Embers: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{pointerEvents: 'none'}}>{Array.from({length: 40}).map((_, i) => {
  const sp = 12 + rnd(i, 1) * 30, sz = 3 + rnd(i, 2) * 6, x = rnd(i, 3) * 1920 + Math.sin(t * (0.4 + rnd(i, 6)) + i) * 24, y = 1100 - ((t * sp + rnd(i, 5) * 1100) % 1100);
  const o = clamp(Math.min(y / 200, (1080 - y) / 140)) * (0.1 + 0.25 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i, 7) * 2) + i)));
  return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: 'radial-gradient(circle, #fff2c8 0%, rgba(255,200,90,.7) 45%, rgba(255,190,70,0) 72%)', opacity: o}} />; })}</AbsoluteFill>;

// full-screen part card: "PART 3 OF 10" + title + the ladder of light sources
const Card: React.FC<{t: number}> = ({t}) => {
  const c = CHAPTERS.find((c) => t >= c.a - 0.4 && t < c.b + 0.45); if (!c) return null;
  const kin = ease((t - (c.a - 0.4)) / 0.5), kout = 1 - ease((t - (c.b - 0.05)) / 0.5), k = Math.min(kin, kout); const lt = t - c.a;
  const tk = easeOut((lt - 0.35) / 0.6), sk = easeOut((lt - 0.8) / 0.6);
  return <AbsoluteFill style={{opacity: k}}><svg width={1920} height={1080} viewBox="0 0 1920 1080"><Defs /><SkyGrad id="cardsky" /><StarField t={t} n={200} vis={0.5} />
    <Glow x={960} y={420} r={520 + lt * 20} o={0.4} />
    <g transform={`translate(960 400) scale(${2.6 + 0.2 * easeOut(lt / 0.8)})`}><LightIcon i={PART_ICON[c.n]} x={0} y={0} t={t} on={1} /></g>
    <text x={960} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={14} fill={C.gold} opacity={easeOut(lt / 0.5)}>{`PART ${c.n} OF 10`}</text>
    <text x={960} y={650 + (1 - tk) * 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} letterSpacing={4} fill={C.white} stroke={C.navy0} strokeWidth={8} paintOrder="stroke" opacity={tk}>{c.title}</text>
    {Array.from({length: 10}).map((_, i) => <g key={i} opacity={sk}><LightIcon i={PART_ICON[i + 1]} x={960 + (i - 4.5) * 120} y={820} s={0.8} t={t} on={i + 1 <= c.n ? 1 : 0} />{i + 1 === c.n && <circle cx={960 + (i - 4.5) * 120} cy={820} r={52} fill="none" stroke={C.goldHot} strokeWidth={3} />}</g>)}
  </svg></AbsoluteFill>;
};
// top HUD: part + progress (left), three mysteries (right)
const Hud: React.FC<{t: number}> = ({t}) => {
  const first = CHAPTERS[0]; if (!first || t < first.b) return null;
  const idx = CHAPTERS.filter((c) => t >= c.b).length; const c = CHAPTERS[idx - 1]; const inCard = CHAPTERS.some((q) => t >= q.a - 0.4 && t < q.b + 0.4);
  const k = inCard ? 0 : 0.92; const p = clamp(t / TOTAL);
  return <AbsoluteFill style={{pointerEvents: 'none', opacity: k}}>
    <div style={{position: 'absolute', left: 50, top: 26, fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 14, color: C.gold, fontWeight: 800, fontSize: 22, letterSpacing: 4}}>
      <span>{`PART ${c.n}/10`}</span><span style={{color: '#c9d4ff'}}>{c.title}</span></div>
    <div style={{position: 'absolute', left: 50, top: 62, width: 420, height: 4, borderRadius: 2, background: 'rgba(42,63,138,.8)'}}><div style={{width: `${p * 100}%`, height: 4, borderRadius: 2, background: 'linear-gradient(90deg,#ff9a3d,#ffe6a3)', boxShadow: '0 0 10px rgba(255,201,90,.8)'}} /></div>
    <div style={{position: 'absolute', right: 50, top: 20, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontWeight: 800, fontSize: 20, letterSpacing: 4, color: '#c9d4ff'}}>
      <span>MYSTERIES</span>{[0, 1, 2].map((i) => { const s = t >= SOLVED_AT[i]; const pop = s ? 1 + 0.4 * Math.max(0, 1 - (t - SOLVED_AT[i]) / 0.5) : 1;
        return <div key={i} style={{width: 40, height: 40, borderRadius: 20, border: `3px solid ${s ? C.gold : '#4a5fa8'}`, background: s ? C.gold : 'transparent', color: s ? C.navy0 : '#4a5fa8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, transform: `scale(${pop})`, boxShadow: s ? '0 0 14px rgba(255,201,90,.8)' : 'none'}}>{s ? '✓' : '?'}</div>; })}</div>
  </AbsoluteFill>;
};

export const Episode8Night: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const live = BEATS.map((b, i) => ({b, i})).filter(({b, i}) => t >= b.a - (i ? 0.4 : 0) && t < (BEATS[i + 1] ? BEATS[i + 1].a + 0.2 : 1e9));
  const fade = clamp((t - (TOTAL - 1.2)) / 1.2);
  return (
    <AbsoluteFill style={{background: C.navy0}}>
      <Audio src={staticFile('ep08night/audio.m4a')} />
      {live.map(({b, i}) => {
        const next = BEATS[i + 1]; const kIn = i ? ease((t - (b.a - 0.4)) / TR) : 1; const kOut = next ? ease((t - (next.a - 0.4)) / TR) : 0;
        const u = clamp((t - b.a) / Math.max(0.1, b.b - b.a)); const z = 1 + 0.045 * ease(u); const dx = Math.sin(i * 1.7) * 14 * (u - 0.5);
        const style = {...(kIn < 1 ? enterStyle(b.tr, kIn, 'in') : {}), ...(next && kOut > 0 ? enterStyle(next.tr, kOut, 'out') : {})};
        const Sc = SCENES[b.sc.type];
        return (
          <AbsoluteFill key={b.id} style={style}>
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
              <Defs /><g transform={`translate(960 540) scale(${z}) translate(${-960 + dx} -540)`}>{Sc ? <Sc t={t} b={b} /> : null}</g>
            </svg>
          </AbsoluteFill>
        );
      })}
      {BEATS.map((b, i) => { if (!i) return null; const k = clamp((t - (b.a - 0.4)) / TR); if (k <= 0 || k >= 1) return null; const m = Math.sin(k * Math.PI);
        if (b.tr === 'flash') return <AbsoluteFill key={b.id} style={{background: 'radial-gradient(circle at 50% 45%, #fff3cf, rgba(255,201,90,0) 70%)', opacity: m * 0.9}} />;
        if (b.tr === 'dip') return <AbsoluteFill key={b.id} style={{background: C.navy0, opacity: m}} />;
        if (b.tr === 'whip') return <AbsoluteFill key={b.id} style={{opacity: m * 0.7}}>{Array.from({length: 9}).map((_, j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: j * 120 + (j % 3) * 18, height: 4 + (j % 4) * 3, background: 'linear-gradient(90deg, rgba(255,230,163,0), rgba(255,230,163,.85), rgba(255,230,163,0))', transform: `translateX(${(0.5 - k) * 2600}px)`}} />)}</AbsoluteFill>;
        if (b.tr === 'glitch') return <AbsoluteFill key={b.id} style={{opacity: m}}>{Array.from({length: 14}).map((_, j) => <div key={j} style={{position: 'absolute', left: ((j * 97 + Math.floor(t * 30) * 53) % 900) - 200, width: 1300 + (j % 5) * 160, top: (j * 79) % 1060, height: 8 + (j % 4) * 10, background: j % 2 ? 'rgba(143,166,224,.65)' : 'rgba(255,201,90,.6)'}} />)}</AbsoluteFill>;
        if (b.tr === 'iris') return <AbsoluteFill key={b.id}><svg width={1920} height={1080}><circle cx={960} cy={500} r={k * 1300} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={(1 - k) * 0.9} /></svg></AbsoluteFill>;
        return null; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(2,4,16,.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(2,4,16,0) 76%, rgba(2,4,16,.6) 100%)'}} />
      <Embers t={t} />
      <Hud t={t} />
      <SubsView t={t} PAGES={PAGES} left={260} width={1400} top={895} height={160} maxFs={64} />
      <Card t={t} />
      <AbsoluteFill style={{background: C.navy0, opacity: fade}} />
    </AbsoluteFill>
  );
};

// cover / thumbnail (1280x720)
export const Ep8Cover: React.FC = () => {
  const t = 3;
  return <AbsoluteFill style={{background: C.navy0}}><svg width={1280} height={720} viewBox="0 0 1920 1080"><Defs />
    <SkyGrad id="cov" /><StarField t={t} n={380} band={1} vis={1} />
    <g transform="translate(0 0)">{[...Array(26)].map((_, i) => <circle key={i} cx={980 + (i % 13) * 72} cy={830 + Math.floor(i / 13) * 40 + (i % 3) * 8} r={5} fill={C.goldHot} opacity={0.9} />)}</g>
    <path d="M -200 1300 L -200 900 Q 400 820 960 880 Q 1500 830 2120 900 L 2120 1300 Z" fill="#050b26" />
    <g transform="translate(360 900)"><Glow x={0} y={-120} r={520} o={0.9} /><path d="M -60 0 C -70 -70 -10 -110 0 -200 C 30 -120 80 -90 64 0 Z" fill="#ff9a2e" /><path d="M -30 0 C -36 -50 -6 -80 0 -130 C 18 -80 44 -60 34 0 Z" fill="#ffe08a" /></g>
    <g transform="translate(1600 640)"><Glow x={0} y={-60} r={420} k="glowW" o={0.9} /><path d="M -34 -12 Q -100 -80 -92 -140 Q -80 -220 0 -220 Q 80 -220 92 -140 Q 100 -80 34 -12 Z" fill="#fff4d0" opacity={0.9} /><rect x={-34} y={-10} width={68} height={50} rx={6} fill="#3a3f5a" /></g>
    <text x={960} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} letterSpacing={2} fill={C.goldHot} stroke={C.navy0} strokeWidth={14} paintOrder="stroke">HOW HUMANS</text>
    <text x={960} y={460} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} letterSpacing={2} fill={C.white} stroke={C.navy0} strokeWidth={14} paintOrder="stroke">CONQUERED</text>
    <text x={960} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} letterSpacing={2} fill={C.white} stroke={C.navy0} strokeWidth={14} paintOrder="stroke">THE NIGHT</text>
    <g transform="translate(960 760)"><rect x={-330} y={-46} width={660} height={92} rx={46} fill={C.gold} /><text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} letterSpacing={3} fill="#050a1e">FIRE → LED · 30 MIN</text></g>
  </svg></AbsoluteFill>;
};
