import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, OUTFITS, Pose} from './Person2';

const POSES: Pose[] = ['stand', 'walk', 'sit', 'talk', 'point', 'sow', 'work', 'cheer', 'dance', 'phone', 'back'];
const OUTF: any[] = ['tunic', 'fur', 'robe', 'coat', 'dress', 'modern', 'toga', 'armor'];
const HAIR: any[] = ['short', 'bun', 'long', 'cap', 'hood', 'tophat', 'hat', 'helmet', 'crest', 'laurel', 'none'];
export const CharSheet: React.FC<{mode?: 'poses' | 'outfits'}> = ({mode = 'poses'}) => {
  const t = useCurrentFrame() / 30;
  const items = mode === 'poses' ? POSES.map((p, i) => ({pose: p === 'back' ? 'stand' : p, back: p === 'back', outfit: 'tunic', hair: 'short', i})) : OUTF.map((o, i) => ({pose: 'stand', back: false, outfit: o, hair: HAIR[i], i}));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0a1646,#050b26)'}}>
      <svg width={1080} height={1920}>
        {items.map((it: any, k) => { const col = k % 3, row = Math.floor(k / 3); const o = OUTFITS[k % 8];
          return <Person key={k} x={190 + col * 350} y={420 + row * 440} s={1.5} t={t} pose={it.pose} outfit={it.outfit} hairStyle={it.hair} back={it.back} body={o.body} skin={o.skin} hair={o.hair} light={1} alive mouth="smile" />; })}
      </svg>
    </AbsoluteFill>
  );
};
