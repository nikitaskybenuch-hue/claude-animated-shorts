import React from 'react';
import {Composition} from 'remotion';
import {Test} from './Test';
export const Root: React.FC = () => (<>
  <Composition id="DexterS1" component={Test} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Composition id="TestDexter" component={Test} durationInFrames={150} fps={30} width={1080} height={1920} />
</>);
