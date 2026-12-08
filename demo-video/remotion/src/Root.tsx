import React from 'react';
import { Composition } from 'remotion';
import { SittoDemo } from './Video';
import { timeline, FPS } from './timeline';
import { SittoShort, short } from './short/Short';

export const Root: React.FC = () => (
  <>
    <Composition id="SittoDemo" component={SittoDemo} durationInFrames={timeline.total} fps={FPS} width={1920} height={1080} />
    <Composition id="SittoShort" component={SittoShort} durationInFrames={short.total} fps={FPS} width={1080} height={1920} />
  </>
);
