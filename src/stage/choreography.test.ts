// node --test: the scroll story must be a pure function of scroll position.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAPTER, CORE_KEYS, FINALE_END, HERO_END, HERO_MID, HERO_START, POSE_KEYS, STAGES, coreAt, exhibitLight, galleryY, placeCore, resolvePose,
  type CoreState, type Exhibit, type Placement, type Pose, type Scroll, type Slot,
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

const VH = 900;
const slot = (top: number, bottom: number, size: number, x = 1000, ceiling = -Infinity): Slot =>
  ({ top, bottom, x, rest: VH / 2, size, ceiling, stage: 0, variant: 0 });
// A hero and About pair that nearly touch, then a slot behind a long case study, then one behind a short one.
const SLOTS = [slot(72, 796, 480), slot(1035, 1494, 400, 1100), slot(4000, 4400, 340, 300), slot(4900, 5300, 340, 1000)];
const place = (scroll: number) => placeCore({} as Placement, SLOTS, scroll, VH);

test('the sculpture never crosses copy between two slots that do not touch', () => {
  for (let k = 1; k < SLOTS.length - 1; k += 1) {
    const [a, b] = [SLOTS[k], SLOTS[k + 1]];
    for (let scroll = a.top - VH; scroll <= b.bottom; scroll += 3) {
      const p = place(scroll);
      if (!p.visible) continue;
      const top = p.y - p.size / 2;
      const bottom = p.y + p.size / 2;
      // On screen, the copy between them spans from a's bottom edge to b's top edge.
      assert.ok(bottom <= a.bottom - scroll + 0.5 || top >= b.top - scroll - 0.5, `scroll ${scroll}: ${top}..${bottom}`);
    }
  }
});

test('placement is continuous: no jumps on screen, at any scroll', () => {
  let last = place(-200);
  for (let scroll = -199; scroll <= 6000; scroll += 1) {
    const p = place(scroll);
    if (p.visible && last.visible) {
      assert.ok(Math.abs(p.y - last.y) < 4 && Math.abs(p.x - last.x) < 4 && Math.abs(p.size - last.size) < 4, `scroll ${scroll}`);
    }
    last = p;
  }
});

test('a held sculpture stays inside its slot', () => {
  // The last slot is excepted: it is already whole on screen when the sculpture is handed to it, so it climbs in
  // across the bottom edge, briefly below the slot.
  for (const [k, s] of SLOTS.slice(0, -1).entries()) {
    for (let scroll = s.top - VH; scroll <= s.bottom; scroll += 7) {
      const p = place(scroll);
      if (p.visible && p.t === 0 && p.a === k) {
        assert.ok(p.y - p.size / 2 >= s.top - scroll - 0.5 && p.y + p.size / 2 <= Math.max(s.bottom - scroll, VH) + 0.5, `slot ${k} @ ${scroll}`);
      }
    }
  }
});

test('stages land on their keyframes, clamp beyond them and blend between', () => {
  const out = {} as CoreState;
  for (const [i, stage] of STAGES.entries()) assert.deepEqual({ ...coreAt(out, i) }, { ...stage });
  assert.deepEqual({ ...coreAt(out, -3) }, { ...STAGES[0] });
  assert.deepEqual({ ...coreAt(out, 99) }, { ...STAGES.at(-1) });
  coreAt(out, 2.5);
  for (const key of CORE_KEYS) {
    const [lo, hi] = [Math.min(STAGES[2][key], STAGES[3][key]), Math.max(STAGES[2][key], STAGES[3][key])];
    assert.ok(out[key] >= lo - 1e-9 && out[key] <= hi + 1e-9, key);
  }
});

test('beside a sticky column the sculpture stays below its foot, drawing in to nothing as the slot ends', () => {
  const ceiling = 560;
  const slots = [slot(2000, 3600, 290, 300, ceiling), slot(5200, 5800, 300)];
  for (let scroll = 1000; scroll <= 4000; scroll += 2) {
    const p = placeCore({} as Placement, slots, scroll, VH);
    if (!p.visible) continue;
    assert.ok(p.y - p.size / 2 >= ceiling - 0.5, `above the column at ${scroll}`);
    assert.ok(p.y + p.size / 2 <= 3600 - scroll + 0.5, `past the slot at ${scroll}`);
  }
  assert.equal(placeCore({} as Placement, slots, 3600 - ceiling, VH).visible, false);
});
