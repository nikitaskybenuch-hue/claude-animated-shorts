import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, SPECS} from './people';
export const Lineup: React.FC = () => (
  <AbsoluteFill style={{background: '#10131f'}}>
    {Object.keys(SPECS).map((k, i) => (
      <div key={k} style={{position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 480, width: 540, height: 480}}>
        <Person who={k} />
        <div style={{position: 'absolute', bottom: 6, left: 14, color: '#fff', font: '700 28px Inter'}}>{k}</div>
      </div>
    ))}
  </AbsoluteFill>
);
