import React from 'react';
// Dexter, drawn in code: one definition => identical look in every scene.
export type Look = {blink: number; smile: number; lookX: number; lookY: number; brow: number};
export const defaultLook: Look = {blink: 0, smile: 1, lookX: 0, lookY: 0, brow: 0};
const INK = '#0a0508';
export const Dexter: React.FC<{look?: Partial<Look>; rimL?: string; rimR?: string; shirt?: string}> = ({look, rimL = '#ff2a3a', rimR = '#2a6bff', shirt = '#b9c4d6'}) => {
  const l = {...defaultLook, ...look};
  const eyeH = 15 * (1 - l.blink) + 1.5;
  const mouthY = 495 + 6 * l.smile;
  const ex = l.lookX * 7, ey = l.lookY * 4;
  const Eye = ({cx}: {cx: number}) => (
    <g>
      <clipPath id={`ec${cx}`}><ellipse cx={cx} cy={335} rx={34} ry={eyeH} /></clipPath>
      <ellipse cx={cx} cy={335} rx={34} ry={eyeH} fill="#e9e4de" stroke={INK} strokeWidth={4} />
      <g clipPath={`url(#ec${cx})`}>
        <circle cx={cx + ex} cy={335 + ey} r={15} fill="#3b2418" />
        <circle cx={cx + ex} cy={335 + ey} r={7} fill="#0a0508" />
        <circle cx={cx + ex - 5} cy={335 + ey - 5} r={4} fill="#fff" opacity={0.9} />
        <rect x={cx - 40} y={300} width={80} height={14 + (1 - l.blink) * -2} fill="#000" opacity={0.28} />
      </g>
      <path d={`M${cx - 36} ${335 - eyeH} Q${cx} ${335 - eyeH - 10} ${cx + 36} ${335 - eyeH}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 600 800" width="100%" height="100%" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="skin" x1="0" x2="1">
          <stop offset="0" stopColor="#c98f76" /><stop offset="0.5" stopColor="#e2ab8f" /><stop offset="1" stopColor="#b57d68" />
        </linearGradient>
        <linearGradient id="rim" x1="0" x2="1">
          <stop offset="0" stopColor={rimL} stopOpacity="0.75" /><stop offset="0.28" stopColor={rimL} stopOpacity="0" />
          <stop offset="0.72" stopColor={rimR} stopOpacity="0" /><stop offset="1" stopColor={rimR} stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1a0508" stopOpacity="0.55" />
        </linearGradient>
        <clipPath id="face"><path d="M300 120C190 120 150 220 155 330C160 430 200 520 300 565C400 520 440 430 445 330C450 220 410 120 300 120Z" /></clipPath>
      </defs>
      {/* neck + shirt */}
      <path d="M235 520 L235 610 L365 610 L365 520 Z" fill="#b57d68" stroke={INK} strokeWidth={5} />
      <path d="M235 560 Q300 620 365 560 L365 620 L235 620Z" fill="#000" opacity={0.35} />
      <path d="M60 800 L90 650 Q150 610 235 598 L300 690 L365 598 Q450 610 510 650 L540 800 Z" fill={shirt} stroke={INK} strokeWidth={5} />
      <path d="M235 598 L300 690 L262 640 Z M365 598 L300 690 L338 640 Z" fill="#fff" opacity={0.55} stroke={INK} strokeWidth={4} />
      <path d="M300 690 L300 800" stroke={INK} strokeWidth={4} />
      {/* ears */}
      <ellipse cx={152} cy={350} rx={20} ry={36} fill="#c08873" stroke={INK} strokeWidth={5} />
      <ellipse cx={448} cy={350} rx={20} ry={36} fill="#b57d68" stroke={INK} strokeWidth={5} />
      {/* face */}
      <path d="M300 120C190 120 150 220 155 330C160 430 200 520 300 565C400 520 440 430 445 330C450 220 410 120 300 120Z" fill="url(#skin)" stroke={INK} strokeWidth={6} />
      <g clipPath="url(#face)">
        <rect x={140} y={100} width={320} height={480} fill="url(#vshade)" />
        {/* stubble */}
        <path d="M185 430 Q300 600 415 430 L415 580 L185 580Z" fill="#2a1612" opacity={0.28} />
        {/* eye socket shadow */}
        <ellipse cx={235} cy={332} rx={52} ry={30} fill="#5a2a22" opacity={0.22} />
        <ellipse cx={365} cy={332} rx={52} ry={30} fill="#5a2a22" opacity={0.22} />
        {/* cheek light */}
        <ellipse cx={245} cy={420} rx={40} ry={26} fill="#fff" opacity={0.07} />
        <rect x={140} y={100} width={320} height={480} fill="url(#rim)" style={{mixBlendMode: 'screen'}} />
      </g>
      {/* hair */}
      <path d="M150 310C132 150 215 62 305 70C405 66 470 160 450 310C442 245 405 185 300 178C200 182 160 245 150 310Z" fill="#1c1210" stroke={INK} strokeWidth={6} />
      <path d="M215 120C250 95 330 92 390 125" fill="none" stroke="#5b4036" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      {/* brows */}
      <path d={`M190 ${292 - l.brow * 6} Q235 ${272 - l.brow * 6} 278 ${292 + l.brow * 4}`} fill="none" stroke="#150c0a" strokeWidth={13} strokeLinecap="round" />
      <path d={`M322 ${292 + l.brow * 4} Q365 ${272 - l.brow * 6} 410 ${292 - l.brow * 6}`} fill="none" stroke="#150c0a" strokeWidth={13} strokeLinecap="round" />
      <Eye cx={235} /><Eye cx={365} />
      {/* nose */}
      <path d="M300 340 Q285 420 272 440 Q300 458 330 440" fill="none" stroke="#7a4636" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M312 345 Q320 400 326 436" fill="none" stroke="#fff" strokeWidth={5} opacity={0.12} strokeLinecap="round" />
      {/* mouth */}
      <path d={`M246 478 Q300 ${mouthY + 18 * l.smile} 354 478`} fill="none" stroke="#3a1612" strokeWidth={8} strokeLinecap="round" />
      <path d={`M246 478 Q244 ${474} 240 ${470 - 6 * l.smile}`} fill="none" stroke="#3a1612" strokeWidth={5} strokeLinecap="round" opacity={l.smile} />
      <path d={`M354 478 Q356 474 360 ${470 - 6 * l.smile}`} fill="none" stroke="#3a1612" strokeWidth={5} strokeLinecap="round" opacity={l.smile} />
    </svg>
  );
};
