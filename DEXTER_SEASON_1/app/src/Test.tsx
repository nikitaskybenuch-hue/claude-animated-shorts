import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, random} from 'remotion';
import {Dexter} from './Dexter';
export const Test: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 150], [1, 1.12]);
  const sway = Math.sin(f / 38) * 14;
  const blink = f % 90 > 84 ? 1 : 0;
  const smile = interpolate(f, [90, 130], [1, 0.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #1c2a46 0%, #0a0f1d 55%, #030408 100%)', overflow: 'hidden'}}>
      {/* far layer: lab window lights */}
      <AbsoluteFill style={{transform: `translateX(${sway * -0.6}px) scale(1.08)`, filter: 'blur(14px)'}}>
        {[...Array(9)].map((_, i) => (<div key={i} style={{position: 'absolute', left: 60 + i * 120, top: 260 + (i % 3) * 90, width: 70, height: 360, background: i % 2 ? '#ff2a3a' : '#2a6bff', opacity: 0.18}} />))}
      </AbsoluteFill>
      {/* glass panel with red splatter */}
      <AbsoluteFill style={{transform: `translateX(${sway * -1.2}px)`}}>
        <svg width="1080" height="1920"><g opacity="0.85" fill="#b0101c">
          {[...Array(26)].map((_, i) => (<circle key={i} cx={620 + random('x' + i) * 400} cy={300 + random('y' + i) * 700} r={3 + random('r' + i) * 14} />))}
          {[...Array(7)].map((_, i) => (<rect key={'d' + i} x={640 + i * 52} y={420} width={5} height={120 + random('h' + i) * 260} rx={2} />))}
        </g></svg>
      </AbsoluteFill>
      {/* character */}
      <div style={{position: 'absolute', left: 90, top: 380, width: 900, height: 1200, transform: `translateX(${sway}px) scale(${push}) rotate(${sway * 0.04}deg)`, transformOrigin: '50% 30%', filter: 'drop-shadow(0 30px 60px rgba(0,0,0,.7))'}}>
        <Dexter look={{blink, smile, lookX: Math.sin(f / 50), lookY: 0.2, brow: interpolate(f, [90, 130], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      </div>
      {/* fog + particles */}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(120,20,30,.35), transparent 45%)'}} />
      {[...Array(40)].map((_, i) => (<div key={i} style={{position: 'absolute', left: (random('px' + i) * 1080 + f * (0.4 + random('v' + i))) % 1080, top: (random('py' + i) * 1920 - f * (0.5 + random('w' + i) * 1.2) + 1920) % 1920, width: 4 + random('s' + i) * 6, height: 4 + random('s' + i) * 6, borderRadius: '50%', background: '#fff', opacity: 0.1 + random('o' + i) * 0.25, filter: 'blur(1px)'}} />))}
      {/* vignette + grain */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.75) 100%)'}} />
      <svg width="1080" height="1920" style={{position: 'absolute', mixBlendMode: 'overlay', opacity: 0.35}}><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 5} /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg>
    </AbsoluteFill>
  );
};
