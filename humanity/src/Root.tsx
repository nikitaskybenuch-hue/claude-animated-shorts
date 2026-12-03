import React from 'react';
import {Composition} from 'remotion';
import {CharSheet} from './CharSheet';
import {Episode7Time, Ep7Cover} from './ep07time/Comp';
import {TOTAL as TOTAL7} from './ep07time/timeline';
import {Episode8Night, Ep8Cover} from './ep08night/Comp';
import {TOTAL as TOTAL8} from './ep08night/timeline';
import {Episode6Journey} from './ep06journey/Comp';
import {Episode6Wide} from './ep06journey/CompWide';
import {TOTAL as TOTAL6} from './ep06journey/timeline';
import {Episode1Long, TOTAL1L, Episode2Long, TOTAL2L} from './long/LongComp';
import {Episode5Full, TOTAL as TOTAL5} from './ep05full/Comp';
import {Humanity} from './Humanity';
import {Episode1HQ} from './ep01hq/Comp';
import {Episode2Rome} from './ep02rome/Comp';
import TL2 from './ep02rome/timeline.json';
import {Episode3Voyager} from './ep03voyager/Comp';
import {Episode4Voyager2} from './ep04voyager2/Comp';
import {TOTAL as TOTAL4} from './ep04voyager2/timeline';
import {TOTAL as TOTAL3, FPS as FPS3} from './ep03voyager/timeline';
export const Root: React.FC = () => (
  <>
    <Composition id="CharPoses" component={CharSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="CharOutfits" component={CharSheet} defaultProps={{mode: 'outfits'}} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="Episode5Full" component={Episode5Full} durationInFrames={Math.round(TOTAL5 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Episode1Long" component={Episode1Long} durationInFrames={Math.round(TOTAL1L * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Episode2Long" component={Episode2Long} durationInFrames={Math.round(TOTAL2L * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Episode6Wide" component={Episode6Wide} durationInFrames={Math.round(TOTAL6 * 30)} fps={30} width={1920} height={1080} />
    <Composition id="Episode6Journey" component={Episode6Journey} durationInFrames={Math.round(TOTAL6 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Episode7Time" component={Episode7Time} durationInFrames={Math.round(TOTAL7 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Ep7Cover" component={Ep7Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Ep7CoverWide" component={Ep7Cover} defaultProps={{wide: true}} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Episode8Night" component={Episode8Night} durationInFrames={Math.round(TOTAL8 * 30)} fps={30} width={1920} height={1080} />
    <Composition id="Ep8Cover" component={Ep8Cover} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Humanity" component={Humanity} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Episode1HQ" component={Episode1HQ} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="Episode2Rome" component={Episode2Rome} durationInFrames={(TL2 as any).frames} fps={30} width={1080} height={1920} />
    <Composition id="Episode3Voyager" component={Episode3Voyager} durationInFrames={Math.round(TOTAL3 * FPS3)} fps={FPS3} width={1080} height={1920} />
    <Composition id="Episode4Voyager2" component={Episode4Voyager2} durationInFrames={Math.round(TOTAL4 * FPS3)} fps={FPS3} width={1080} height={1920} />
  </>
);
