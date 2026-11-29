import React from 'react';
import {Composition} from 'remotion';
import {Humanity} from './Humanity';
import {Episode1HQ} from './ep01hq/Comp';
export const Root: React.FC = () => (
  <>
    <Composition id="Humanity" component={Humanity} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Episode1HQ" component={Episode1HQ} durationInFrames={1800} fps={30} width={1080} height={1920} />
  </>
);
