// node --test: the One Take camera lands exactly on every key, a push-in only ever closes in, and a long move
// between two close-ups pulls back on the way.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fit, sample, zoomPath, type Cam, type Key } from './camera.ts';

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);
const same = (a: Cam, b: Cam) => (near(a.x, b.x), near(a.y, b.y), near(a.w, b.w), near(a.roll, b.roll));

const wide: Cam = { x: 0, y: 0, w: 30000, roll: 0 };
const t: Cam = { x: -11000, y: -1500, w: 2600, roll: 0 };
const h: Cam = { x: -6000, y: -1500, w: 2600, roll: 0 };
const hLow: Cam = { x: -6000, y: -600, w: 2600, roll: 0 };
const keys: Key[] = [
  { at: 0, cam: wide },
  { at: 1500, cam: t, move: 'crane' },
  { at: 2500, cam: h, move: 'crane' },
  { at: 3400, cam: hLow, move: 'pan' },
];

test('the path starts and ends exactly on its keys', () => {
  for (const [a, b] of [[wide, t], [t, h], [h, hLow]]) {
    const p = zoomPath(a, b);
    same({ ...p(0), roll: 0 }, a);
    same({ ...p(1), roll: 0 }, b);
  }
});

test('the camera sits on every key, and holds before the first and after the last', () => {
  for (const k of keys) same(sample(keys, k.at), k.cam);
  same(sample(keys, -200), wide);
  same(sample(keys, 9000), hLow);
});

test('the push into the T only ever closes in', () => {
  let w = Infinity;
  for (let at = 0; at <= 1500; at += 10) {
    const c = sample(keys, at);
    assert.ok(c.w <= w + 1e-6, `widened at ${at}`);
    w = c.w;
  }
});

test('a crane between two close-ups pulls back on the way, and banks into the move', () => {
  const mid = sample(keys, 2000);
  assert.ok(mid.w > t.w * 1.2, `only ${mid.w}`);
  assert.ok(mid.roll > 0);
});

test('a reading pan moves at constant speed and keeps the frame', () => {
  const a = sample(keys, 2500 + 225);
  const b = sample(keys, 2500 + 450);
  near(b.y - a.y, a.y - h.y);
  near(a.w, h.w);
});

test('a stop keeps its composition where it was set, and keeps type readable elsewhere', () => {
  const f = { x: 1000, y: -2000, w: 3600 };
  const box = { left: 300, right: 1800, top: -2400 };
  assert.deepEqual(fit(f, box, 1440, 900), f);
  const small = fit(f, box, 1024, 768);
  near((16 * f.w * 1024) / 1440 / small.w, 15);
  const big = fit(f, box, 2560, 1440);
  near((16 * f.w * 2560) / 1440 / big.w, 19);
});

test('a stop slides until its copy clears the sides, and rises until its top clears the viewfinder', () => {
  const f = { x: 1000, y: -2000, w: 3600 };
  const wideCopy = fit(f, { left: -400, right: 2200, top: -2400 }, 1440, 900);
  assert.ok(wideCopy.x - wideCopy.w / 2 <= -400 - 48 / (1440 / wideCopy.w) + 1e-6);
  const tall = fit(f, { left: 300, right: 1800, top: -3400 }, 1440, 900);
  near(tall.y - (tall.w * 900) / 1440 / 2, -3400 - 96 / (1440 / tall.w));
});
