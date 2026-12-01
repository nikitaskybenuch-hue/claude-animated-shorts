import React, {useId} from 'react';
// One parametric character renderer: every hero is a PersonSpec, so looks never drift between scenes.
export type Look = {blink: number; smile: number; lookX: number; lookY: number; brow: number; turn: number};
export const L0: Look = {blink: 0, smile: 0.6, lookX: 0, lookY: 0, brow: 0, turn: 0};
export type Spec = {
  id: string; skin: [string, string, string]; hair: 'short' | 'side' | 'gray' | 'bald' | 'long' | 'bob' | 'wavy'; hairC: string; hairHl: string;
  eye: string; brow: string; browW: number; w: number; j: number; stubble: number; lips?: string; lash?: boolean; mustache?: boolean;
  cloth: 'tee' | 'police' | 'blazer' | 'cardigan' | 'sweater' | 'dark' | 'uniform' | 'suit'; c1: string; c2: string; earrings?: boolean;
};
export const SPECS: Record<string, Spec> = {
  dexter: {id: 'dexter', skin: ['#c98f76', '#e2ab8f', '#b57d68'], hair: 'short', hairC: '#1c1210', hairHl: '#5b4036', eye: '#3b2418', brow: '#150c0a', browW: 13, w: 145, j: 100, stubble: .28, cloth: 'tee', c1: '#b9c4d6', c2: '#ffffff'},
  debra: {id: 'debra', skin: ['#d9a58f', '#efc2a8', '#c48d78'], hair: 'long', hairC: '#6b4a32', hairHl: '#a77a52', eye: '#5a3a22', brow: '#4a3020', browW: 9, w: 133, j: 88, stubble: 0, lips: '#a8404a', lash: true, cloth: 'police', c1: '#1b2740', c2: '#e8ecf2'},
  harry: {id: 'harry', skin: ['#c8917a', '#dfa88f', '#b07a66'], hair: 'gray', hairC: '#8d8f94', hairHl: '#cfd2d8', eye: '#3a4a5a', brow: '#6b6c70', browW: 12, w: 150, j: 108, stubble: .08, mustache: true, cloth: 'blazer', c1: '#5a4030', c2: '#e7e1d6'},
  rita: {id: 'rita', skin: ['#e0ac95', '#f3c9b2', '#cc977f'], hair: 'bob', hairC: '#d8b261', hairHl: '#f2d68d', eye: '#4a6e8a', brow: '#a8803a', browW: 8, w: 134, j: 92, stubble: 0, lips: '#c4607a', lash: true, cloth: 'cardigan', c1: '#e6d6bd', c2: '#c9a8b8'},
  brian: {id: 'brian', skin: ['#cc937b', '#e6b194', '#b8806b'], hair: 'side', hairC: '#2a1a14', hairHl: '#6a4a3a', eye: '#3f2a1c', brow: '#1e130e', browW: 11, w: 143, j: 100, stubble: .2, cloth: 'sweater', c1: '#8f98a8', c2: '#ffffff'},
  doakes: {id: 'doakes', skin: ['#7a4a38', '#94604a', '#5f3628'], hair: 'bald', hairC: '#000', hairHl: '#fff', eye: '#201410', brow: '#0e0806', browW: 17, w: 160, j: 128, stubble: .2, cloth: 'uniform', c1: '#10151f', c2: '#c9a24a'},
  cooper: {id: 'cooper', skin: ['#c9a088', '#e0baa0', '#b58a74'], hair: 'side', hairC: '#1d1612', hairHl: '#4a3a30', eye: '#3a2a20', brow: '#1a120e', browW: 12, w: 140, j: 102, stubble: .06, cloth: 'blazer', c1: '#23232b', c2: '#f0efe9'},
  stew: {id: 'stew', skin: ['#e0ac95', '#f3c9b2', '#cc977f'], hair: 'bob', hairC: '#5a3a26', hairHl: '#8a5a3a', eye: '#4a3a2a', brow: '#4a2e1c', browW: 8, w: 134, j: 92, stubble: 0, lips: '#c4506a', lash: true, cloth: 'cardigan', c1: '#79b4d8', c2: '#ffffff'},
  laguerta: {id: 'laguerta', skin: ['#c9967e', '#e0b098', '#b3806a'], hair: 'wavy', hairC: '#1a0f0e', hairHl: '#5a3a38', eye: '#2a1810', brow: '#150c0a', browW: 9, w: 136, j: 92, stubble: 0, lips: '#c01830', lash: true, earrings: true, cloth: 'suit', c1: '#6a1620', c2: '#f1ebe6'},
};
const INK = 'transparent'; // v2: flat, outline-free look
const faceD = (w: number, j: number) => `M300 120C${255 - w + 45 + 0} 120 ${300 - w} 220 ${305 - w} 330C${310 - w} 430 ${300 - j} 520 300 565C${300 + j} 520 ${290 + w} 430 ${295 + w} 330C${300 + w} 220 ${345 + w - 45} 120 300 120Z`.replace(/(\d+)\.0+/g, '$1');
export const Person: React.FC<{who: string; look?: Partial<Look>; rimL?: string; rimR?: string; shadow?: number; dark?: boolean; full?: boolean; pants?: string}> = ({who, look, rimL = '#ff2a3a', rimR = '#2a6bff', shadow = 0, dark = false, full = false, pants = '#262c3a'}) => {
  const s = SPECS[who]; const k = {...L0, ...look}; const u = useId().replace(/:/g, '');
  const eyeH = 15 * (1 - k.blink) + 1.5; const tx = k.turn * 34;
  const ex = k.lookX * 7, ey = k.lookY * 4; const sm = k.smile;
  const fd = faceD(s.w, s.j);
  const darkC = (c: string) => c;
  const Eye = ({cx}: {cx: number}) => (
    <g>
      <clipPath id={`e${u}${cx}`}><ellipse cx={cx} cy={335} rx={34} ry={eyeH} /></clipPath>
      <ellipse cx={cx} cy={335} rx={34} ry={eyeH} fill="#ebe6df" stroke={INK} strokeWidth={4} />
      <g clipPath={`url(#e${u}${cx})`}>
        <circle cx={cx + ex} cy={335 + ey} r={15} fill={s.eye} /><circle cx={cx + ex} cy={335 + ey} r={7} fill="#0a0508" />
        <circle cx={cx + ex - 5} cy={335 + ey - 5} r={4} fill="#fff" opacity={0.9} />
        <rect x={cx - 40} y={300} width={80} height={13} fill="#000" opacity={0.28} />
      </g>
      <path d={`M${cx - 36} ${335 - eyeH} Q${cx} ${335 - eyeH - 10} ${cx + 36} ${335 - eyeH}`} fill="none" stroke={INK} strokeWidth={s.lash ? 8 : 6} strokeLinecap="round" />
      {s.lash && <path d={`M${cx + (cx < 300 ? -36 : 36)} ${335 - eyeH} l${cx < 300 ? -10 : 10} -8`} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
  // ----- hair
  const H = s.hairC, HL = s.hairHl;
  const backHair = () => {
    if (s.hair === 'long') return <path d="M148 300C105 150 200 50 305 58C410 50 505 150 452 300C474 430 486 570 505 730L95 730C114 570 126 430 148 300Z" fill={H} stroke={INK} strokeWidth={6} />;
    if (s.hair === 'bob') return <path d="M146 300C110 150 200 56 305 62C410 56 500 150 454 300C470 380 478 450 470 540C430 575 390 560 380 520L220 520C210 560 170 575 130 540C122 450 130 380 146 300Z" fill={H} stroke={INK} strokeWidth={6} />;
    if (s.hair === 'wavy') return <path d="M140 300C85 150 190 40 305 50C420 40 520 150 460 300C490 400 470 470 510 560C480 600 520 640 490 700C450 680 430 720 400 690L200 690C170 720 150 680 110 700C80 640 120 600 90 560C130 470 112 400 140 300Z" fill={H} stroke={INK} strokeWidth={6} />;
    return null;
  };
  const frontHair = () => {
    switch (s.hair) {
      case 'short': return (<g><path d="M150 310C132 150 215 62 305 70C405 66 470 160 450 310C446 255 430 215 400 200C370 218 335 205 300 190C262 204 222 206 202 228C176 248 160 272 150 310Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M215 118C255 92 335 92 392 126M240 150C275 128 330 130 370 152" fill="none" stroke={HL} strokeWidth={8} strokeLinecap="round" opacity={0.55} /></g>);
      case 'side': return (<g><path d="M150 305C128 150 222 56 312 62C410 60 472 156 450 305C444 250 428 210 396 196C350 160 275 168 232 186C190 204 160 250 150 305Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M232 186C290 150 360 160 396 196" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M200 120C250 84 340 84 402 130M235 150C280 120 340 124 380 150" fill="none" stroke={HL} strokeWidth={8} strokeLinecap="round" opacity={0.5} /></g>);
      case 'gray': return (<g><path d="M150 300C136 170 220 80 305 86C395 84 466 170 450 300C446 262 436 238 420 226C396 206 350 196 300 194C250 196 204 206 180 228C162 242 154 268 150 300Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M220 130C260 110 340 110 390 140" fill="none" stroke={HL} strokeWidth={8} strokeLinecap="round" opacity={0.6} /></g>);
      case 'long': return (<g><path d="M150 330C136 170 222 76 300 74C380 76 466 170 450 330C444 262 400 206 300 148C200 206 156 262 150 330Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M150 330C146 420 136 520 130 640L186 640C176 540 184 430 196 300Z M450 330C454 420 464 520 470 640L414 640C424 540 416 430 404 300Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M205 160C230 190 250 175 300 150M395 160C370 190 350 175 300 150" fill="none" stroke={HL} strokeWidth={6} strokeLinecap="round" opacity={0.6} /></g>);
      case 'bob': return (<g><path d="M146 340C130 170 220 70 305 74C395 72 472 170 454 340C446 280 400 214 330 190C268 200 186 236 146 340Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M146 340C140 410 140 470 150 520L192 520C182 450 188 390 200 300Z M454 340C460 410 460 470 450 520L408 520C418 450 412 390 400 300Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M200 130C240 100 320 100 380 140" fill="none" stroke={HL} strokeWidth={9} strokeLinecap="round" opacity={0.7} /></g>);
      case 'wavy': return (<g><path d="M146 340C120 160 220 60 305 64C400 60 480 160 454 340C446 270 410 220 340 186C280 214 190 226 146 340Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M146 340C132 430 150 480 126 560L188 560C176 480 190 420 200 300Z M454 340C468 430 450 480 474 560L412 560C424 480 410 420 400 300Z" fill={H} stroke={INK} strokeWidth={6} />
        <path d="M200 120C240 90 330 90 395 130M230 160C270 130 330 132 372 160" fill="none" stroke={HL} strokeWidth={8} strokeLinecap="round" opacity={0.5} /></g>);
      default: return <ellipse cx={270} cy={170} rx={60} ry={22} fill="#fff" opacity={0.12} transform="rotate(-18 270 170)" />;
    }
  };
  // ----- body
  const body = () => {
    const base = full ? (
      <g>
        <rect x={150} y={980} width={135} height={520} rx={40} fill={pants} /><rect x={315} y={980} width={135} height={520} rx={40} fill={pants} />
        <rect x={160} y={1470} width={125} height={56} rx={26} fill="#0c0e14" /><rect x={315} y={1470} width={125} height={56} rx={26} fill="#0c0e14" />
        <rect x={30} y={640} width={78} height={440} rx={38} fill={s.c1} /><rect x={492} y={640} width={78} height={440} rx={38} fill={s.c1} />
        <circle cx={69} cy={1090} r={40} fill={s.skin[1]} /><circle cx={531} cy={1090} r={40} fill={s.skin[2]} />
        <path d="M84 650Q150 606 235 596L365 596Q450 606 516 650L500 1020L100 1020Z" fill={s.c1} />
        <rect x={100} y={990} width={400} height={34} fill="#12141c" opacity={0.55} />
      </g>) : <path d="M40 800L84 650Q150 606 235 596L365 596Q450 606 516 650L560 800Z" fill={s.c1} stroke={INK} strokeWidth={5} />;
    const neck = <path d="M235 515L235 610L365 610L365 515Z" fill={s.skin[2]} stroke={INK} strokeWidth={5} />;
    const nshade = <path d="M235 556Q300 612 365 556L365 616L235 616Z" fill="#000" opacity={0.35} />;
    let det: React.ReactNode = null;
    switch (s.cloth) {
      case 'tee': det = <g><path d="M235 598L300 690L262 640ZM365 598L300 690L338 640Z" fill={s.c2} opacity={0.55} stroke={INK} strokeWidth={4} /><path d="M300 690L300 800" stroke={INK} strokeWidth={4} /></g>; break;
      case 'police': det = <g><path d="M245 596L300 740L355 596L300 640Z" fill={s.c2} stroke={INK} strokeWidth={4} /><path d="M235 598L300 760L262 640ZM365 598L300 760L338 640Z" fill="#0f1830" stroke={INK} strokeWidth={4} /><circle cx={420} cy={700} r={20} fill="#c9a24a" stroke={INK} strokeWidth={4} /></g>; break;
      case 'blazer': det = <g><path d="M255 596L300 700L345 596Z" fill={s.c2} stroke={INK} strokeWidth={4} /><path d="M300 640L284 700L300 780L316 700Z" fill="#2a1a2e" stroke={INK} strokeWidth={4} /><path d="M235 598L292 800L180 800ZM365 598L308 800L420 800Z" fill="#46301f" opacity={0.7} stroke={INK} strokeWidth={4} /></g>; break;
      case 'cardigan': det = <g><path d="M255 596Q300 650 345 596L345 800L255 800Z" fill={s.c2} stroke={INK} strokeWidth={4} /><path d="M255 596L262 800M345 596L338 800" stroke={INK} strokeWidth={4} /></g>; break;
      case 'sweater': det = <path d="M232 598Q300 660 368 598" fill="none" stroke={INK} strokeWidth={9} />; break;
      case 'dark': det = <path d="M300 600L300 800" stroke={INK} strokeWidth={5} />; break;
      case 'uniform': det = <g><path d="M235 598L300 680L262 630ZM365 598L300 680L338 630Z" fill="#1b2230" stroke={INK} strokeWidth={4} /><rect x={90} y={650} width={60} height={14} fill={s.c2} stroke={INK} strokeWidth={3} transform="rotate(-18 120 657)" /><rect x={450} y={650} width={60} height={14} fill={s.c2} stroke={INK} strokeWidth={3} transform="rotate(18 480 657)" /><path d="M410 700l14 -12l14 12l-6 18h-16z" fill={s.c2} stroke={INK} strokeWidth={3} /></g>; break;
      case 'suit': det = <g><path d="M245 596L300 730L355 596L300 640Z" fill={s.c2} stroke={INK} strokeWidth={4} /><path d="M235 598L300 760L262 640ZM365 598L300 760L338 640Z" fill="#521019" stroke={INK} strokeWidth={4} /></g>; break;
    }
    return <g>{neck}{nshade}{base}{det}</g>;
  };
  const mouthY = 495 + 6 * sm;
  return (
    <svg viewBox={`0 0 600 ${full ? 1560 : 800}`} width="100%" height="100%" style={{overflow: 'visible', filter: dark ? 'brightness(.14) contrast(1.2)' : undefined}}>
      <defs>
        <linearGradient id={`sk${u}`} x1="0" x2="1"><stop offset="0" stopColor={s.skin[0]} /><stop offset=".5" stopColor={s.skin[1]} /><stop offset="1" stopColor={s.skin[2]} /></linearGradient>
        <linearGradient id={`rm${u}`} x1="0" x2="1"><stop offset="0" stopColor={rimL} stopOpacity=".75" /><stop offset=".28" stopColor={rimL} stopOpacity="0" /><stop offset=".72" stopColor={rimR} stopOpacity="0" /><stop offset="1" stopColor={rimR} stopOpacity=".8" /></linearGradient>
        <linearGradient id={`vs${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1a0508" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`sh${u}`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity={shadow} /><stop offset=".55" stopColor="#000" stopOpacity={shadow * 0.15} /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
        <clipPath id={`fc${u}`}><path d={fd} /></clipPath>
      </defs>
      {backHair()}
      {body()}
      <ellipse cx={300 - s.w + 3} cy={350} rx={20} ry={36} fill={s.skin[0]} stroke={INK} strokeWidth={5} />
      <ellipse cx={300 + s.w - 3} cy={350} rx={20} ry={36} fill={s.skin[2]} stroke={INK} strokeWidth={5} />
      {s.earrings && <><circle cx={300 - s.w + 3} cy={400} r={8} fill="#d8b24a" stroke={INK} strokeWidth={3} /><circle cx={300 + s.w - 3} cy={400} r={8} fill="#d8b24a" stroke={INK} strokeWidth={3} /></>}
      <path d={fd} fill={`url(#sk${u})`} stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#fc${u})`}>
        <rect x={100} y={100} width={400} height={480} fill={`url(#vs${u})`} />
        {s.stubble > 0 && <path d="M180 430Q300 610 420 430L420 590L180 590Z" fill="#2a1612" opacity={s.stubble} />}
        <ellipse cx={235 + tx} cy={332} rx={52} ry={30} fill="#5a2a22" opacity={0.22} /><ellipse cx={365 + tx} cy={332} rx={52} ry={30} fill="#5a2a22" opacity={0.22} />
        <rect x={100} y={100} width={400} height={480} fill={`url(#rm${u})`} style={{mixBlendMode: 'screen'}} />
        {shadow > 0 && <rect x={100} y={100} width={400} height={480} fill={`url(#sh${u})`} />}
      </g>
      {frontHair()}
      <g transform={`translate(${tx} 0)`}>
        <path d={`M190 ${292 - k.brow * 6} Q235 ${272 - k.brow * 6} 278 ${292 + k.brow * 4}`} fill="none" stroke={s.brow} strokeWidth={s.browW} strokeLinecap="round" />
        <path d={`M322 ${292 + k.brow * 4} Q365 ${272 - k.brow * 6} 410 ${292 - k.brow * 6}`} fill="none" stroke={s.brow} strokeWidth={s.browW} strokeLinecap="round" />
        <Eye cx={235} /><Eye cx={365} />
        <path d="M300 340Q285 420 272 440Q300 458 330 440" fill="none" stroke="#7a4636" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M312 345Q320 400 326 436" fill="none" stroke="#fff" strokeWidth={5} opacity={0.12} strokeLinecap="round" />
        {s.mustache && <path d="M246 470Q300 450 354 470Q330 486 300 478Q270 486 246 470Z" fill={H} stroke={INK} strokeWidth={4} />}
        {s.lips ? (<g><path d={`M250 480Q300 ${mouthY + 22 * sm} 350 480Q300 ${470 + 10 * sm} 250 480Z`} fill={s.lips} stroke={INK} strokeWidth={4} /></g>)
          : (<g><path d={`M246 480Q300 ${mouthY + 18 * sm} 354 480`} fill="none" stroke="#3a1612" strokeWidth={8} strokeLinecap="round" />
            <path d={`M246 480Q244 476 240 ${472 - 6 * sm}M354 480Q356 476 360 ${472 - 6 * sm}`} fill="none" stroke="#3a1612" strokeWidth={5} strokeLinecap="round" opacity={Math.max(0, sm)} /></g>)}
      </g>
    </svg>
  );
};
