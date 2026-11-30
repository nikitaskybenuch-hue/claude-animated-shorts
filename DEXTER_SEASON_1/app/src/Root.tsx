import React from 'react';
import {Composition} from 'remotion';
import {Main, TOTAL_FRAMES} from './Main';
import {Lineup} from './Lineup';
export const Root: React.FC = () => (<>
  <Composition id="DexterS1" component={Main} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Lineup" component={Lineup} durationInFrames={30} fps={30} width={1080} height={1920} />
</>);
