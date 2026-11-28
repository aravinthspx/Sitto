import React from 'react';
import { Composition } from 'remotion';
import { SittoDemo } from './Video';
import { timeline, FPS } from './timeline';

export const Root: React.FC = () => (
  <Composition id="SittoDemo" component={SittoDemo} durationInFrames={timeline.total} fps={FPS} width={1920} height={1080} />
);
