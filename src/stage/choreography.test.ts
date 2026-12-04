// node --test: the scroll story must be a pure function of scroll position.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAPTER, FINALE_END, HERO_END, HERO_MID, HERO_START, POSE_KEYS, exhibitLight, galleryY, resolvePose, type Exhibit, type Pose, type Scroll,
} from './choreography.ts';

const pose = (s: Scroll, exhibits: Exhibit[] = []) => resolvePose({} as Pose, s, exhibits);
const at = (chapter: Scroll['chapter'], v: Partial<Scroll> = {}): Scroll => ({ chapter, hero: 0, work: 0, contact: 0, ...v });

test('hero and finale land exactly on their key poses and clamp beyond them', () => {
  assert.deepEqual(pose(at(CHAPTER.hero, { hero: 0 })), HERO_START);
  assert.deepEqual(pose(at(CHAPTER.hero, { hero: 1 })), HERO_END);
  assert.deepEqual(pose(at(CHAPTER.hero, { hero: 3 })), HERO_END);
  assert.deepEqual(pose(at(CHAPTER.hero, { hero: -2 })), HERO_START);
  assert.deepEqual(pose(at(CHAPTER.finale, { contact: 1 })), FINALE_END);
});

test('the same scroll position always gives the same pose, whatever came before', () => {
  const direct = pose(at(CHAPTER.hero, { hero: 0.37 }));
  const out = {} as Pose;
  for (const h of [1, 0, 0.9, 0.12, 0.37]) resolvePose(out, at(CHAPTER.hero, { hero: h }));
  assert.deepEqual(out, direct);
});

test('hero poses change continuously with scroll', () => {
  const span = (k: (typeof POSE_KEYS)[number]) =>
    Math.max(Math.abs(HERO_END[k] - HERO_START[k]), Math.abs(HERO_MID[k] - HERO_START[k]), Math.abs(HERO_END[k] - HERO_MID[k]));
  for (let i = 0; i < 100; i += 1) {
    const a = pose(at(CHAPTER.hero, { hero: i / 100 }));
    const b = pose(at(CHAPTER.hero, { hero: (i + 1) / 100 }));
    for (const k of POSE_KEYS) assert.ok(Math.abs(a[k] - b[k]) <= span(k) * 0.05 + 1e-9, `${k} jumps at ${i}%`);
  }
});

test('the hero camera keeps moving: no scroll range where it stalls', () => {
  for (let i = 5; i < 95; i += 1) {
    const a = pose(at(CHAPTER.hero, { hero: i / 100 }));
    const b = pose(at(CHAPTER.hero, { hero: (i + 1) / 100 }));
    assert.ok(Math.abs(a.az - b.az) + Math.abs(a.radius - b.radius) > 1e-3, `camera stalls at ${i}%`);
  }
});

test('the gallery camera only ever moves down the wall as the page moves down', () => {
  for (let w = -1; w < 8; w += 0.25) assert.ok(galleryY(w + 0.25) < galleryY(w));
});

test('an exhibit is fully lit when centred, dark far away, and symmetric either side', () => {
  assert.equal(exhibitLight(3, 3), 1);
  assert.equal(exhibitLight(6, 3), 0);
  assert.equal(exhibitLight(3.8, 3), exhibitLight(2.2, 3));
});

test('the gallery empties after the last plate', () => {
  const exhibits = [{ id: 'agri', at: 6, x: 0, w: 0.5, h: 0.4 }];
  const near = pose(at(CHAPTER.gallery, { work: 6 }), exhibits);
  const after = pose(at(CHAPTER.gallery, { work: 8 }), exhibits);
  assert.ok(near.spot > 0 && after.spot === 0 && after.env < near.env);
});
