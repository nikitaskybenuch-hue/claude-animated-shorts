import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {Canvas, Moon, Stars} from './props';
import {useShot} from './fx';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Grad: React.FC<{id: string; stops: [number, string][]; x2?: number; y2?: number}> = ({id, stops, x2 = 0, y2 = 1}) => <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>;
export const Bg: React.FC<{a: string; b: string; c?: string}> = ({a, b, c}) => <AbsoluteFill style={{background: c ? `linear-gradient(180deg,${a},${c} 55%,${b})` : `linear-gradient(180deg,${a},${b})`}} />;
/** standing figure from the back/front as a clean flat silhouette-with-colour (no outline) */
export const Standing: React.FC<{x: number; y: number; h: number; body?: string; legs?: string; hair?: string; skin?: string; back?: boolean; dark?: number; arms?: 'down' | 'hands-behind'}> = ({x, y, h, body = '#3a4254', legs = '#232a3a', hair = '#3a2418', skin = '#c98f76', back = true, dark = 0, arms = 'down'}) => {
  const s = h / 560; const f = dark ? `brightness(${1 - dark})` : undefined;
  return <g transform={`translate(${x} ${y}) scale(${s})`} style={{filter: f}}>
    <rect x={-52} y={250} width={44} height={290} rx={14} fill={legs} /><rect x={8} y={250} width={44} height={290} rx={14} fill={legs} />
    <rect x={-60} y={520} width={56} height={26} rx={10} fill="#10121a" /><rect x={4} y={520} width={56} height={26} rx={10} fill="#10121a" />
    <path d="M-92 120C-92 96 -60 84 0 84C60 84 92 96 92 120L96 290L-96 290Z" fill={body} />
    {arms === 'down' ? <><rect x={-124} y={110} width={34} height={190} rx={16} fill={body} /><rect x={90} y={110} width={34} height={190} rx={16} fill={body} /><circle cx={-107} cy={312} r={18} fill={skin} /><circle cx={107} cy={312} r={18} fill={skin} /></> : <path d="M-92 120L-104 250L-30 290M92 120L104 250L30 290" fill="none" stroke={body} strokeWidth={34} strokeLinecap="round" />}
    <rect x={-17} y={54} width={34} height={46} rx={10} fill={skin} />
    <ellipse cx={0} cy={22} rx={48} ry={56} fill={back ? hair : skin} />
    {back && <><ellipse cx={-48} cy={26} rx={8} ry={14} fill={skin} /><ellipse cx={48} cy={26} rx={8} ry={14} fill={skin} /></>}
    {!back && <><path d="M-48 12C-40 -34 40 -34 48 12C30 -4 -30 -4 -48 12Z" fill={hair} /><circle cx={-18} cy={26} r={5} fill="#1a1210" /><circle cx={18} cy={26} r={5} fill="#1a1210" /><path d="M-14 50Q0 58 14 50" fill="none" stroke="#5a2a22" strokeWidth={4} strokeLinecap="round" /></>}
  </g>;
};
export const LabRoom: React.FC<{y?: number}> = ({y = 0}) => (
  <>
    <Bg a="#c2d5df" b="#7f98a8" c="#9db4c2" />
    <Canvas style={{top: y}}>
      <rect x={640} y={280} width={390} height={560} rx={6} fill="#e6f3f7" />
      <g><path d="M830 840 C830 700 840 600 820 470" stroke="#7a5a3a" strokeWidth={18} fill="none" /><path d="M820 470C760 450 720 470 690 520C740 500 780 500 820 470ZM820 470C860 430 930 430 980 470C920 470 870 475 820 470ZM820 470C800 410 830 360 860 330C860 390 840 430 820 470Z" fill="#4a9a58" /><path d="M820 480C770 500 730 560 720 610C770 560 800 530 820 480Z" fill="#3a8248" /></g>
      {[...Array(15)].map((_, i) => <rect key={i} x={640} y={280 + i * 40} width={390} height={22} fill="#f4f8fa" opacity={0.92} />)}
      <rect x={640} y={280} width={390} height={560} rx={6} fill="none" stroke="#eef3f5" strokeWidth={14} />
      <rect x={56} y={330} width={470} height={120} rx={8} fill="#1a2430" /><rect x={66} y={340} width={450} height={100} rx={4} fill="none" stroke="#d9c38a" strokeWidth={3} />
      <text x={291} y={386} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#f1e7c8" letterSpacing={3}>МАЙАМИ-МЕТРО</text><text x={291} y={424} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#b9c6d2" letterSpacing={4}>КРИМИНАЛИСТЫ</text>
      <rect x={0} y={1180} width={1080} height={740} fill="#d6dfe4" /><rect x={0} y={1180} width={1080} height={16} fill="#eef3f5" /><rect x={0} y={1196} width={1080} height={724} fill="#aebcc6" opacity={0.35} />
      <g transform="translate(110 790)"><rect x={0} y={380} width={170} height={20} rx={6} fill="#2a3340" /><rect x={60} y={150} width={26} height={240} rx={8} fill="#39465a" /><path d="M72 160C150 150 190 230 150 330" fill="none" stroke="#39465a" strokeWidth={22} /><rect x={20} y={60} width={44} height={110} rx={10} fill="#4a586e" transform="rotate(-18 40 110)" /><circle cx={150} cy={330} r={22} fill="#39465a" /></g>
      <g transform="translate(790 1010)"><rect x={0} y={160} width={190} height={22} rx={6} fill="#c9a96a" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={16 + i * 44} y={20} width={26} height={150} rx={12} fill="#f1f6f8" opacity={0.85} /><rect x={16 + i * 44} y={80} width={26} height={90} rx={12} fill="#b01020" /></g>)}</g>
    </Canvas>
  </>
);
export const Plastic: React.FC<{bulb?: number}> = ({bulb = 1}) => {
  const c = useShot(); const sw = Math.sin(c.t / 24) * 6;
  return (<>
    <Bg a="#0b1a20" b="#0a1216" c="#102a32" />
    <Canvas>
      <defs><linearGradient id="pl" x1={0} x2={1}><stop offset={0} stopColor="#cfe8ee" stopOpacity={0.05} /><stop offset={0.5} stopColor="#e8f6fa" stopOpacity={0.28} /><stop offset={1} stopColor="#cfe8ee" stopOpacity={0.05} /></linearGradient><linearGradient id="cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff1c8" stopOpacity={0.55 * bulb} /><stop offset={1} stopColor="#fff1c8" stopOpacity={0} /></linearGradient></defs>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 190 - 30} y={140} width={200} height={1000} fill="url(#pl)" />)}
      <polygon points="0,1150 1080,1150 1080,1920 0,1920" fill="#0d2128" /><polygon points="0,1150 1080,1150 1080,1180 0,1180" fill="#2a4a54" opacity={0.5} />
      <line x1={540} y1={0} x2={540} y2={300 + sw} stroke="#222" strokeWidth={6} /><circle cx={540} cy={320 + sw} r={26} fill="#fff4d0" />
      <polygon points={`${540 - 30},${330 + sw} ${540 + 30},${330 + sw} ${540 + 360},1200 ${540 - 360},1200`} fill="url(#cone)" />
      <ellipse cx={540} cy={1200} rx={330} ry={46} fill="#fff1c8" opacity={0.16 * bulb} />
      <rect x={290} y={1010} width={500} height={34} rx={8} fill="#8fa4ae" /><rect x={330} y={1044} width={16} height={150} fill="#6e838d" /><rect x={734} y={1044} width={16} height={150} fill="#6e838d" />
    </Canvas></>);
};
export const WarmRoom: React.FC<{lamp?: boolean}> = ({lamp = true}) => (<>
  <Bg a="#8a5a40" b="#3a2018" c="#6a3e2a" />
  <Canvas>
    <rect x={70} y={300} width={330} height={470} rx={8} fill="#1a2a4a" /><rect x={70} y={300} width={330} height={470} rx={8} fill="none" stroke="#e8d6b8" strokeWidth={14} /><rect x={228} y={300} width={14} height={470} fill="#e8d6b8" /><circle cx={300} cy={440} r={46} fill="#f2e8c0" opacity={0.9} />
    {lamp && <><circle cx={850} cy={460} r={300} fill="#ffcf86" opacity={0.28} /><path d="M810 420L890 420L920 520L780 520Z" fill="#f0b860" /><rect x={844} y={520} width={12} height={250} fill="#5a3a24" /></>}
    <rect x={0} y={1230} width={1080} height={690} fill="#4a2a1c" /><rect x={0} y={1230} width={1080} height={14} fill="#a8745a" />
  </Canvas></>);
export const NightRoad: React.FC<{truckX?: number}> = ({truckX = 0}) => {
  const c = useShot(); const sp = (c.t * 14) % 120;
  return (<>
    <Bg a="#08091e" b="#1a2250" c="#161a46" />
    <Canvas>
      <Stars n={50} h={700} /><Moon x={850} y={330} r={110} />
      {[...Array(16)].map((_, i) => <g key={i}><rect x={i * 70 - 20} y={920 - (80 + random('nr' + i) * 280)} width={64} height={80 + random('nr' + i) * 280 + 200} fill="#0d1030" />{[0, 1, 2].map((k) => random('nw' + i + k) > 0.45 ? <rect key={k} x={i * 70 - 8 + k * 20} y={930 - (60 + random('nr' + i) * 250) + k * 36} width={12} height={16} fill="#ffd27a" opacity={0.7} /> : null)}</g>)}
      <polygon points="0,980 1080,980 1080,1920 0,1920" fill="#161824" /><polygon points="500,980 580,980 1080,1920 0,1920" fill="#232738" />
      {[...Array(8)].map((_, i) => {const y = 1000 + ((i * 120 + sp) % 900); const k = (y - 980) / 940; return <rect key={i} x={540 - 8 * k - 3} y={y} width={16 * k + 6} height={50 * k + 8} fill="#e8e0b0" opacity={0.85} />;})}
      <g transform={`translate(${truckX} 0)`}><rect x={180} y={720} width={560} height={270} rx={12} fill="#e4ecf6" /><rect x={180} y={720} width={560} height={40} rx={12} fill="#b9c8dc" /><rect x={740} y={800} width={200} height={190} rx={16} fill="#2f3a52" /><rect x={780} y={820} width={130} height={80} rx={10} fill="#8ec8ff" opacity={0.75} />{[260, 560, 820].map((x, i) => <g key={i}><circle cx={x} cy={992} r={58} fill="#0a0c14" /><circle cx={x} cy={992} r={26} fill="#4a5468" /></g>)}<rect x={176} y={930} width={20} height={40} fill="#ff2a3a" /><circle cx={186} cy={950} r={60} fill="#ff2a3a" opacity={0.28} /><circle cx={940} cy={900} r={90} fill="#fff6d0" opacity={0.35} /><text x={460} y={880} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill="#7aa8d8" letterSpacing={8}>ЛЁД</text></g>
    </Canvas></>);
};
export const OldHouse: React.FC = () => (<>
  <Bg a="#6a4a30" b="#2a1a10" c="#4a3020" />
  <Canvas>
    {[...Array(14)].map((_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1250} fill="#7a5638" opacity={0.5} />)}
    <rect x={0} y={1240} width={1080} height={680} fill="#2a1a12" /><rect x={0} y={1240} width={1080} height={14} fill="#8a6244" />
    <circle cx={180} cy={620} r={260} fill="#ffcf86" opacity={0.22} /><path d="M140 560L220 560L250 660L110 660Z" fill="#e0a850" /><rect x={174} y={660} width={12} height={580} fill="#4a2e1c" />
    <rect x={640} y={900} width={330} height={340} rx={40} fill="#5a2a22" /><rect x={600} y={960} width={70} height={280} rx={30} fill="#6a322a" /><rect x={940} y={960} width={70} height={280} rx={30} fill="#6a322a" />
    <rect x={460} y={340} width={240} height={300} fill="#1c120c" /><rect x={474} y={354} width={212} height={272} fill="#6a5a46" /><circle cx={580} cy={460} r={40} fill="#c9a888" /><path d="M510 620C520 540 640 540 650 620Z" fill="#4a3a30" />
  </Canvas></>);
export const Container: React.FC = () => (<>
  <Bg a="#d8b878" b="#4a3418" c="#b88e52" />
  <Canvas>
    <rect x={0} y={1180} width={1080} height={740} fill="#3a2810" />
    <rect x={120} y={500} width={840} height={700} fill="#8a5a28" />{[...Array(18)].map((_, i) => <rect key={i} x={120 + i * 47} y={500} width={18} height={700} fill="#6a4418" />)}
    <rect x={120} y={500} width={840} height={30} fill="#5a3a14" /><rect x={120} y={1170} width={840} height={30} fill="#5a3a14" />
    <rect x={380} y={620} width={320} height={560} fill="#1a1008" /><polygon points="380,620 700,620 960,1180 120,1180" fill="#fff2c0" opacity={0.25} />
  </Canvas></>);
export const BarsWindow: React.FC = () => (<>
  <Bg a="#9fb8cc" b="#40586c" c="#7a96ac" />
  <Canvas>
    <rect x={170} y={260} width={740} height={1000} fill="#dcecf6" opacity={0.92} />
    {[...Array(7)].map((_, i) => <rect key={i} x={170 + i * 123 + 40} y={260} width={26} height={1000} fill="#10171e" />)}<rect x={170} y={640} width={740} height={26} fill="#10171e" /><rect x={170} y={260} width={740} height={26} fill="#10171e" />
    <rect x={0} y={1260} width={1080} height={660} fill="#2a3a48" />
  </Canvas></>);
export const CarNight: React.FC = () => {
  const c = useShot();
  return (<>
    <Bg a="#05060c" b="#0a0c16" />
    <Canvas>
      <rect x={90} y={200} width={900} height={760} rx={50} fill="#0e1424" />
      {[...Array(18)].map((_, i) => <circle key={i} cx={130 + (random('cb' + i) * 820 + c.t * 0.4) % 840} cy={260 + random('cc' + i) * 600} r={18 + random('cr' + i) * 36} fill={['#ffb04a', '#ff4a4a', '#6aa8ff', '#fff2c0'][i % 4]} opacity={0.35} />)}
      <path d="M0 960L1080 960L1080 1920L0 1920Z" fill="#06070c" /><rect x={90} y={940} width={900} height={40} rx={10} fill="#10121c" /><circle cx={540} cy={1500} r={300} fill="none" stroke="#1a1c2a" strokeWidth={40} />
    </Canvas></>);
};
/* ---------- props ---------- */
export const Dossier: React.FC<{x: number; y: number; w?: number; no: string; sub: string; photo?: React.ReactNode; rows?: [string, string][]; scale?: number}> = ({x, y, w = 700, no, sub, photo, rows = [], scale = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.28, transform: `scale(${scale})`, transformOrigin: '0 0', background: '#c4965a', borderRadius: 22, boxShadow: '0 30px 60px rgba(0,0,0,.55)'}}>
    <div style={{position: 'absolute', left: w * 0.34, top: -26, width: w * 0.32, height: 60, borderRadius: 14, background: '#8a8f98'}} />
    <div style={{position: 'absolute', left: 26, top: 40, right: 26, bottom: 26, background: '#f5efe0', borderRadius: 8, padding: '34px 38px', color: '#2a2218', font: '800 28px Inter'}}>
      <div style={{fontSize: 22, letterSpacing: 3, opacity: 0.65}}>{sub}</div><div style={{fontSize: 56, fontWeight: 900, marginTop: 8, borderBottom: '4px solid #2a2218', paddingBottom: 10}}>{no}</div>
      <div style={{display: 'flex', gap: 28, marginTop: 24}}><div style={{width: 210, height: 250, background: '#46515e', borderRadius: 6, overflow: 'hidden', position: 'relative'}}>{photo}</div><div style={{flex: 1, fontSize: 24}}>{rows.map(([a, b], i) => <div key={i} style={{marginBottom: 14}}><div style={{fontSize: 18, opacity: 0.6, letterSpacing: 2}}>{a}</div><div style={{fontSize: 34, color: b === 'НЕТ' ? '#a01020' : '#2a2218'}}>{b}</div></div>)}</div></div>
      {[0, 1, 2].map((i) => <div key={i} style={{height: 14, background: '#c9c2b0', borderRadius: 7, marginTop: 22, width: `${92 - i * 14}%`}} />)}
    </div></div>
);
export const Phone: React.FC<{x: number; y: number; contacts: {name: string; sub: string; color: string}[]; at?: number}> = ({x, y, contacts, at = 0}) => {
  const c = useShot();
  return (<div style={{position: 'absolute', left: x, top: y, width: 520, height: 1000, borderRadius: 70, background: '#0c0e14', border: '10px solid #2a2e3a', boxShadow: '0 40px 80px rgba(0,0,0,.6)', padding: '70px 30px', overflow: 'hidden'}}>
    <div style={{color: '#8a93a6', font: '700 28px Inter', marginBottom: 22, letterSpacing: 3}}>КОНТАКТЫ</div>
    {contacts.map((k, i) => {const o = interpolate(c.t, [at + i * 8, at + i * 8 + 8], [0, 1], clamp); return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '20px 18px', marginBottom: 14, borderRadius: 24, background: '#171b26', opacity: o, transform: `translateY(${(1 - o) * 30}px)`}}><div style={{width: 84, height: 84, borderRadius: '50%', background: k.color}} /><div><div style={{color: '#fff', font: '800 38px Inter'}}>{k.name}</div><div style={{color: '#8a93a6', font: '600 24px Inter'}}>{k.sub}</div></div></div>;})}
  </div>);
};
export const Card: React.FC<{x: number; y: number; w?: number; title: string; lines?: string[]; type?: number; head?: string}> = ({x, y, w = 760, title, lines = [], type, head = '#c01c28'}) => {
  const c = useShot(); let left = type === undefined ? 999 : Math.floor(interpolate(c.t, [type, type + 40], [0, 70], clamp));
  return (<div style={{position: 'absolute', left: x, top: y, width: w, background: '#f7f1df', borderRadius: 14, boxShadow: '0 30px 60px rgba(0,0,0,.5)', overflow: 'hidden'}}>
    <div style={{background: head, color: '#fff', font: '900 54px Inter', padding: '20px 36px', letterSpacing: 5, textTransform: 'uppercase'}}>{title}</div>
    <div style={{padding: '34px 40px 44px', color: '#1c1710', font: '800 52px Inter', lineHeight: 1.25}}>{lines.map((l, i) => {const sh = Math.max(0, Math.min(l.length, left)); left -= l.length; return <div key={i}>{l.slice(0, sh) || ' '}</div>;})}</div></div>);
};
export const IdBadge: React.FC<{x: number; y: number; who: React.ReactNode; title: string; sub: string}> = ({x, y, who, title, sub}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 560, height: 800}}>
    <div style={{position: 'absolute', left: 250, top: -300, width: 60, height: 330, background: '#1c2a44'}} /><div style={{position: 'absolute', left: 215, top: 0, width: 130, height: 36, borderRadius: 10, background: '#9aa3b2'}} />
    <div style={{position: 'absolute', left: 0, top: 30, width: 560, height: 770, borderRadius: 34, background: '#f4f1ea', boxShadow: '0 40px 80px rgba(0,0,0,.5)', overflow: 'hidden'}}>
      <div style={{background: '#1c2a44', color: '#fff', font: '900 46px Inter', padding: '26px 30px', textAlign: 'center', letterSpacing: 3, textTransform: 'uppercase'}}>{title}</div>
      <div style={{margin: '30px auto 0', width: 300, height: 340, background: '#9db4cf', borderRadius: 10, overflow: 'hidden', position: 'relative'}}>{who}</div>
      <div style={{textAlign: 'center', color: '#1c2a44', font: '900 52px Inter', marginTop: 26}}>{sub}</div><div style={{margin: '20px auto 0', width: 420, height: 18, background: 'repeating-linear-gradient(90deg,#222 0 6px,transparent 6px 12px)'}} />
    </div></div>
);
export const UiPanel: React.FC<{x: number; y: number; w?: number; title: string; children?: React.ReactNode; progress?: number; ok?: boolean}> = ({x, y, w = 860, title, children, progress = 0, ok}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, background: 'rgba(8,22,38,.94)', border: '3px solid #38c8e8', borderRadius: 26, boxShadow: '0 0 60px rgba(56,200,232,.35)', padding: '34px 40px', color: '#bfeaf6', font: '800 30px Inter'}}>
    <div style={{letterSpacing: 4, fontSize: 26, color: '#38c8e8'}}>{title}</div><div style={{display: 'flex', gap: 36, marginTop: 26}}>{children}</div>
    <div style={{marginTop: 30, height: 18, borderRadius: 9, background: '#10304a'}}><div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 9, background: ok ? '#34d27a' : '#38c8e8'}} /></div></div>
);
export const Lens: React.FC<{x: number; y: number; r: number; children: React.ReactNode; ring?: string}> = ({x, y, r, children, ring = '#5ad8f0'}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', overflow: 'hidden', border: `10px solid ${ring}`, boxShadow: `0 0 50px ${ring}88, inset 0 0 60px rgba(0,0,0,.5)`, background: '#0c1220'}}>{children}</div>
);
export const Pawn: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#1a1a22'}) => (<g transform={`translate(${x} ${y}) scale(${s})`}><circle cx={0} cy={-120} r={42} fill={c} /><rect x={-26} y={-84} width={52} height={22} rx={10} fill={c} /><path d="M-30 -62C-14 -20 -50 20 -64 70L64 70C50 20 14 -20 30 -62Z" fill={c} /><rect x={-86} y={70} width={172} height={30} rx={14} fill={c} /></g>);
export const Door: React.FC<{x: number; y: number; open?: number}> = ({x, y, open = 0.5}) => (<g transform={`translate(${x} ${y})`}><rect x={0} y={0} width={340} height={640} fill="#05060a" /><polygon points={`0,0 ${340 * (1 - open)},30 ${340 * (1 - open)},610 0,640`} fill="#3a2a1e" /><polygon points={`${340 * (1 - open)},30 340,0 340,640 ${340 * (1 - open)},610`} fill="#fff2c8" opacity={0.9} /><rect x={-14} y={-14} width={368} height={668} fill="none" stroke="#5a3e2a" strokeWidth={14} /></g>);
export const Cup: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={0} rx={90} ry={22} fill="#e8e0d4" /><path d="M-70 0C-60 90 60 90 70 0Z" fill="#f4eee4" /><path d="M70 10C120 10 120 60 66 64" fill="none" stroke="#f4eee4" strokeWidth={14} /><ellipse cx={0} cy={4} rx={66} ry={14} fill="#5a3a24" /></g>);
export const Limb: React.FC<{x: number; y: number; kind: 'leg' | 'arm' | 'hand'; s?: number}> = ({x, y, kind, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{kind === 'leg' && <><rect x={-24} y={0} width={48} height={190} rx={22} fill="#e8c6a8" /><rect x={-8} y={190} width={16} height={120} fill="#9aa5b2" /><rect x={-30} y={310} width={86} height={36} rx={16} fill="#e8c6a8" /></>}
    {kind === 'arm' && <><rect x={-20} y={0} width={40} height={150} rx={18} fill="#e8c6a8" /><rect x={-7} y={150} width={14} height={90} fill="#9aa5b2" /></>}
    {kind === 'hand' && <><rect x={-30} y={30} width={60} height={70} rx={18} fill="#e8c6a8" />{[-24, -8, 8, 24].map((dx, i) => <rect key={i} x={dx - 6} y={-30 + (i === 1 || i === 2 ? -10 : 0)} width={12} height={70} rx={6} fill="#e8c6a8" />)}</>}</g>
);
export {Grad};

export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; sleeve?: string; skin?: string; point?: boolean}> = ({x, y, s = 1, rot = 0, sleeve = '#2a3140', skin = '#d9a58a', point = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-74} y={150} width={148} height={900} rx={50} fill={sleeve} /><rect x={-80} y={128} width={160} height={46} rx={14} fill="#f1efe8" />
    <defs><linearGradient id="hskin" x1={0} x2={1}><stop offset={0} stopColor={skin} /><stop offset={1} stopColor="#b98266" /></linearGradient></defs>
    <rect x={-58} y={0} width={116} height={150} rx={40} fill="url(#hskin)" />
    {point ? <><rect x={-46} y={-170} width={30} height={190} rx={15} fill="url(#hskin)" /><rect x={-12} y={-20} width={26} height={60} rx={13} fill="url(#hskin)" /><rect x={20} y={-10} width={26} height={60} rx={13} fill="url(#hskin)" /></>
      : <>{[-45, -15, 15, 45].map((dx, i) => <rect key={i} x={dx - 13} y={-72 - (i === 1 || i === 2 ? 14 : 0)} width={26} height={96} rx={13} fill="url(#hskin)" />)}</>}
    <rect x={-92} y={44} width={44} height={96} rx={20} fill="url(#hskin)" transform="rotate(-28 -70 90)" />
  </g>
);
export const LabDesk: React.FC = () => (<Canvas><rect x={0} y={1180} width={1080} height={740} fill="#d6dfe4" /><rect x={0} y={1180} width={1080} height={16} fill="#eef3f5" /><rect x={0} y={1196} width={1080} height={724} fill="#aebcc6" opacity={0.35} /></Canvas>);
