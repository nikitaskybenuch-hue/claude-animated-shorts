import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, SPECS} from './people';
export const Lineup: React.FC = () => (
  <AbsoluteFill style={{background: '#10131f'}}>
    {Object.keys(SPECS).map((k, i) => (
      <div key={k} style={{position: 'absolute', left: (i % 3) * 360, top: Math.floor(i / 3) * 420, width: 360, height: 420}}><Person who={k} rimL="#6a7a9a" rimR="#6a7a9a" /></div>
    ))}
  </AbsoluteFill>
);
