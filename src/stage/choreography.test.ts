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
  ({ top, bottom, x, rest: ceiling > 0 ? ceiling + (VH - ceiling) / 2 : VH / 2, size, ceiling, stage: 0, variant: 0 });
// A hero and About pair that nearly touch, then a slot behind a long case study, then one behind a short one.
const SLOTS = [slot(72, 796, 480), slot(1035, 1494, 400, 1100), slot(4000, 4400, 340, 300), slot(4900, 5300, 340, 1000)];
const place = (scroll: number) => placeCore({} as Placement, SLOTS, scroll, VH);

/** The fraction of the sculpture's height on screen that lies outside every slot: over copy. */
const overCopy = (p: Placement, scroll: number, slots = SLOTS) => {
  const top = p.y - p.size / 2;
  const bottom = p.y + p.size / 2;
  let inside = 0;
  for (const s of slots) inside += Math.max(0, Math.min(bottom, s.bottom - scroll) - Math.max(top, s.top - scroll, s.ceiling));
  return 1 - inside / (bottom - top);
};

test('at full strength the sculpture is only ever in negative space; over copy it has receded', () => {
  for (let scroll = 0; scroll <= 5400; scroll += 2) {
    const p = place(scroll);
    const over = overCopy(p, scroll);
    if (p.presence > 0.999) assert.ok(over < 0.002, `full strength over copy at ${scroll}: ${over.toFixed(3)}`);
    if (over > 0.3 + 1e-6) assert.ok(p.presence < 1e-9, `not receded over copy at ${scroll}: ${p.presence}`);
    // Across copy it only moves once it has receded; two slots that nearly touch share a glide.
    const glide = p.a !== p.b && SLOTS[p.b].top - SLOTS[p.a].bottom < 0.4 * VH;
    if (p.presence > 1e-9 && !glide) assert.ok([SLOTS[p.a].x, SLOTS[p.b].x].some((x) => Math.abs(p.x - x) < 0.5), `moving at ${scroll}`);
  }
});

test('it never leaves the screen, and comes forward to full strength in every slot', () => {
  for (let scroll = 0; scroll <= 4900; scroll += 3) { // to where the last slot, at the foot of the page, is at the top
    const p = place(scroll);
    assert.ok(p.visible && p.y > 0 && p.y < VH, `off screen at ${scroll}`);
  }
  for (const s of SLOTS) {
    const p = place(s.top + s.size / 2 - s.rest + 20);
    assert.ok(p.presence === 1 && p.size === s.size, `not at full strength in the slot at ${s.top}`);
  }
});

test('placement is continuous: no jumps on screen, at any scroll', () => {
  let last = place(-200);
  for (let scroll = -199; scroll <= 6000; scroll += 1) {
    const p = place(scroll);
    if (p.visible && last.visible) {
      assert.ok(Math.abs(p.y - last.y) < 4 && Math.abs(p.x - last.x) < 4 && Math.abs(p.size - last.size) < 4, `scroll ${scroll}`);
      assert.ok(Math.abs(p.presence - last.presence) < 0.05, `presence jumps at ${scroll}`);
    }
    last = p;
  }
});

test('a held sculpture stays inside its slot', () => {
  for (const [k, s] of SLOTS.entries()) {
    for (let scroll = s.top - VH; scroll <= s.bottom; scroll += 7) {
      const p = place(scroll);
      if (p.a === k && p.b === k) {
        assert.ok(p.y - p.size / 2 >= s.top - scroll - 0.5 && p.y + p.size / 2 <= s.bottom - scroll + 0.5, `slot ${k} @ ${scroll}`);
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

test('beside a sticky column it keeps below the column at full strength, and has receded before they close', () => {
  const ceiling = 560;
  const slots = [slot(2000, 3600, 290, 300, ceiling), slot(5200, 5800, 300)];
  for (let scroll = 1000; scroll <= 4000; scroll += 2) {
    const p = placeCore({} as Placement, slots, scroll, VH);
    if (p.presence < 1e-9) continue;
    assert.ok(p.y - p.size / 2 >= ceiling - 0.5, `over the column at ${scroll}`);
    assert.ok(overCopy(p, scroll, slots) <= 0.3 + 1e-6, `over copy at ${scroll}`);
  }
  assert.equal(placeCore({} as Placement, slots, 3600 - ceiling, VH).presence, 0);
});

test('arriving under a sticky column, it comes forward only below the column', () => {
  const ceiling = 560;
  const slots = [slot(0, 700, 300), slot(2000, 3600, 290, 300, ceiling), slot(5200, 5800, 300)];
  for (let scroll = 0; scroll <= 5000; scroll += 2) {
    const p = placeCore({} as Placement, slots, scroll, VH);
    const over = overCopy(p, scroll, slots);
    if (p.presence > 0.999) assert.ok(over < 0.002, `full strength over copy at ${scroll}: ${over.toFixed(3)}`);
    if (over > 0.3 + 1e-6) assert.ok(p.presence < 1e-9, `not receded over copy at ${scroll}: ${p.presence}`);
  }
});
