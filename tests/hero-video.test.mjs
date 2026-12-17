import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HERO_MOBILE_MEDIA_QUERY,
  selectHeroShowreelSrc,
  shouldRecoverHeroPlayback,
} from '../src/utils/heroVideo.js';

test('selectHeroShowreelSrc picks mobile video on mobile viewports and desktop video otherwise', () => {
  assert.equal(HERO_MOBILE_MEDIA_QUERY, '(max-width: 720px)');
  const sources = { desktop: '/assets/hero_video_new.mp4', mobile: '/assets/hero_video_mobile.mp4' };
  assert.equal(selectHeroShowreelSrc(true, sources), '/assets/hero_video_mobile.mp4');
  assert.equal(selectHeroShowreelSrc(false, sources), '/assets/hero_video_new.mp4');
  assert.equal(selectHeroShowreelSrc(true, { desktop: '/assets/hero_video_new.mp4', mobile: '' }), '/assets/hero_video_new.mp4');
});

test('shouldRecoverHeroPlayback resumes paused or ended hero video only when visible and in view', () => {
  assert.equal(shouldRecoverHeroPlayback({ paused: true, visible: true, inView: true }), true);
  assert.equal(shouldRecoverHeroPlayback({ paused: false, ended: true, visible: true, inView: true }), true);
  assert.equal(shouldRecoverHeroPlayback({ paused: false, ended: false, visible: true, inView: true }), false);
  assert.equal(shouldRecoverHeroPlayback({ paused: true, visible: false, inView: true }), false);
  assert.equal(shouldRecoverHeroPlayback({ paused: true, visible: true, inView: false }), false);
  assert.equal(shouldRecoverHeroPlayback({ paused: true, visible: true, inView: true, failed: true }), false);
  assert.equal(shouldRecoverHeroPlayback({ paused: true, visible: true, inView: true, autoplayBlocked: true }), false);
});
