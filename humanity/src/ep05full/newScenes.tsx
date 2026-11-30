// New scenes for "VOYAGER: THE FULL STORY": cold open, Druyan reveal, Pale Blue Dot, ending.
// t is ABSOLUTE film time; m holds absolute word times from the real transcript (layout.json marks).
import React from 'react';
import {Glow} from '../World';
import {Probe, Earth, Signal, RecordDisc, Txt, clamp, lerp, ease, easeOut} from '../ep03voyager/art';

const GOLD = '#ffc95a', HOT = '#ffe6a3';
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export type NP = {t: number; a: number; b: number; m: Record<string, number>};

export const NewHook: React.FC<NP> = ({t, a, m}) => {
  const tl = t - a; const dead = pr(t, m.nothing, m.nothing + 0.25); const rec = ease(pr(t, m.record - 0.1, m.record + 0.9));
  const blink = Math.sin(t * 7) > 0;
  const lab = (k: string, nx: string | null, y: number, txt: string) => { const u = easeOut(pr(t, m[k], m[k] + 0.3)) * (nx ? 1 - clamp((t - m[nx] + 0.12) / 0.12) : 1); return u > 0 ? <Txt x={540} y={y} size={58} spacing={8} op={u}>{txt}</Txt> : null; };
  return (
    <g>
      <Txt x={540} y={250} size={40} spacing={8} fill={GOLD} op={easeOut(tl / 0.6)}>VOYAGER 1 · ~26 BILLION KM</Txt>
      <g transform={`translate(0 ${Math.sin(t * 0.8) * 8})`}>
        <Probe x={540} y={700} s={1.5} t={t} power={1 - dead * 0.85} rot={-8 + Math.sin(t * 0.5) * 3} record />
      </g>
      <Signal x={540} y={430} w={760} amp={dead > 0.5 ? 0 : 90} t={t} flat={dead} col={dead > 0.5 ? '#8fa6e0' : HOT} />
      {dead > 0.5 && rec < 0.3 && blink && <Txt x={540} y={1010} size={60} fill={GOLD} spacing={12}>NO SIGNAL</Txt>}
      {rec > 0 && <g opacity={rec}><Glow x={540} y={1010} r={420} o={0.6} /><RecordDisc x={540} y={1010} r={150 + 20 * rec} spin={t * 40} /></g>}
      {lab('voices', 'music', 1190, 'OUR VOICES')}{lab('music', 'thoughts', 1190, 'OUR MUSIC')}{lab('thoughts', null, 1190, 'A THOUGHT')}
    </g>
  );
};

const Head: React.FC<{x: number; y: number; s: number; glow: number}> = ({x, y, s, glow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={20} y={-40} r={260} o={0.25 + 0.4 * glow} />
    <path d="M -70 160 L -70 60 Q -140 40 -130 -30 Q -125 -120 -40 -150 Q 60 -175 110 -110 Q 135 -70 125 -25 L 150 5 Q 155 15 138 22 L 126 26 Q 130 45 118 60 Q 112 90 90 100 L 90 160 Z" fill="#12245e" stroke={GOLD} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={92} cy={-30} r={5} fill={HOT} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-80 + i * 14} ${-70 + i * 22} q 35 -28 70 0 t 70 0`} fill="none" stroke={HOT} strokeWidth={3.5} opacity={0.5 + 0.5 * glow} />)}
  </g>
);

export const NewReveal: React.FC<NP> = ({t, a, b, m}) => {
  const tl = t - a; const wave = pr(t, m.hour - 0.2, m.hour + 1.2); const minute = ease(pr(t, m.minute - 0.1, m.minute + 0.5)); const out = ease(pr(t, m.out - 0.2, m.out + 0.8));
  const x0 = 360, x1 = 800; const N = 90;
  const pts = Array.from({length: N}, (_, i) => { const u = i / (N - 1); const x = lerp(x0, x1, u); const k = clamp(wave * 1.4 - u * 0.4, 0, 1); const amp = 55 * k * (0.6 + 0.4 * Math.sin(u * 18 + t * 5)); return `${x},${760 + Math.sin(u * 40 - t * 9) * amp}`; }).join(' ');
  return (
    <g>
      <Txt x={540} y={300} size={64} spacing={10} op={easeOut(tl / 0.5)}>JUNE 1977</Txt>
      <Txt x={540} y={380} size={36} spacing={8} fill={GOLD} op={easeOut((tl - 0.3) / 0.5)}>ANN DRUYAN · BRAINWAVES</Txt>
      <Head x={250} y={780} s={1.15} glow={wave} />
      <polyline points={pts} fill="none" stroke={HOT} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
      <RecordDisc x={850} y={760} r={110 + 12 * out} spin={t * 30} />
      <Glow x={850} y={760} r={260} o={0.3 + 0.5 * out} />
      <Txt x={540} y={1100} size={54} spacing={6} op={minute}>1 HOUR → ~1 MINUTE</Txt>
      <Txt x={540} y={1190} size={40} spacing={8} fill={GOLD} op={out}>NOW ON THE RECORD</Txt>
    </g>
  );
};

export const NewDot: React.FC<NP> = ({t, a, b, m}) => {
  const k = pr(t, a, b); const z = 1 + 1.6 * ease(pr(t, m.pixel - 1, m.dot + 0.5)); const off = ease(pr(t, m.off - 0.1, m.off + 0.9));
  const lab = easeOut(pr(t, m.dot, m.dot + 0.5));
  const cx = 700, cy = 790;
  return (
    <g>
      <Txt x={540} y={300} size={60} spacing={8} op={easeOut(pr(t, a, a + 0.6))}>FEBRUARY 14, 1990</Txt>
      <Txt x={540} y={375} size={36} spacing={8} fill={GOLD} op={easeOut(pr(t, a + 0.3, a + 0.9))}>~6 BILLION KM FROM THE SUN</Txt>
      <g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-200 + i * 170} y={200 + i * 40} width={34 + (i % 3) * 22} height={1100} fill="#ffcf7a" opacity={0.09 + 0.04 * (i % 3)} transform={`rotate(-24 ${cx} ${cy})`} />)}
        <Glow x={cx} y={cy} r={150} o={0.8 + 0.2 * Math.sin(t * 2.4)} k="glowB" />
        <circle cx={cx} cy={cy} r={5.5} fill="#e6f2ff" />
      </g>
      <g opacity={lab}>
        <line x1={cx - 70} y1={cy + 70} x2={cx - 10} y2={cy + 12} stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
        <Txt x={cx - 170} y={cy + 125} size={50} spacing={6}>PALE BLUE DOT</Txt>
      </g>
      <rect x={-50} y={0} width={1180} height={1920} fill="#02050f" opacity={off * 0.9} />
      {off > 0.4 && <Txt x={540} y={980} size={46} fill={GOLD} spacing={10} op={off}>CAMERAS OFF · FOREVER</Txt>}
    </g>
  );
};

export const NewEnd: React.FC<NP> = ({t, a, b, m}) => {
  const tl = t - a; const built = easeOut(pr(t, m.built, m.built + 0.5)); const logo = ease(pr(t, m.follow - 1.2, m.follow));
  const chip = 1 + 0.045 * Math.sin((t - m.follow) * 5.2);
  return (
    <g>
      <g opacity={1 - logo * 0.35} transform={`translate(0 ${-logo * 60})`}>
        <Glow x={540} y={760} r={500} o={0.35} />
        <Probe x={540} y={760} s={1.1 - 0.15 * pr(tl, 0, 14)} t={t} rot={-12} record />
      </g>
      <g opacity={built} transform={`translate(0 ${(1 - built) * 24})`}>
        <Txt x={540} y={1090} size={50} spacing={6}>BUILT TO LAST</Txt>
        <Txt x={540} y={1160} size={64} spacing={6} fill={GOLD}>A BILLION YEARS</Txt>
      </g>
      {logo > 0 && <g opacity={logo}>
        <text x={540} y={300} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={128} letterSpacing={16} fill={HOT} style={{filter: 'drop-shadow(0 0 40px rgba(255,190,60,.9))'}}>HUMANITY</text>
        <g transform={`translate(540 410) scale(${chip})`}><rect x={-170} y={-36} width={340} height={72} rx={36} fill={GOLD} /><text x={0} y={14} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} letterSpacing={5} fill="#050a1e">FOLLOW ▸</text></g>
      </g>}
    </g>
  );
};
