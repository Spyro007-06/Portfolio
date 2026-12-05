// node --test: the thread must pass through the page's nodes and draw steadily, in order, as the reader scrolls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, headAt, pointAt, type Node } from './path.ts';

const node = (kind: Node['kind'], x: number, y: number, w = 0, h = 0, z = 0): Node => ({ kind, x, y, w, h, z, phase: 0.6 });

// A page in miniature: hero coil, a lane with a loop, a braid, two beads, a swoop and the knot.
const page: Node[] = [
  node('coil', 900, 80, 400, 600),
  node('pass', 120, 900, 0, 0),
  node('loop', 90, 1200, 60, 60),
  node('braid', 70, 1600, 100, 900),
  node('bead', 120, 2700),
  node('bead', 120, 3000),
  node('pass', 600, 3300, 0, 0, 140),
  node('knot', 800, 3400, 420, 420),
];

test('every pass and bead lies exactly on the thread', () => {
  const t = build(page, 1)!;
  const p = { x: 0, y: 0, z: 0, spin: 0 };
  for (const b of t.beads) {
    pointAt(t.main, b.s, p);
    assert.ok(Math.hypot(p.x - b.x, p.y - b.y) < 1e-3, `bead at ${b.y} is off the thread`);
  }
  assert.deepEqual(
    t.beads.map((b) => [b.x, b.y]),
    [
      [120, 2700],
      [120, 3000],
    ],
  );
});

test('the drawn length never shrinks as the reading line moves down, and covers the whole thread at the end', () => {
  const t = build(page, 1)!;
  let prev = -1;
  for (let y = -200; y <= 4200; y += 7) {
    const s = headAt(t.main, y);
    assert.ok(s >= prev, `drawn length went back at y=${y}`);
    prev = s;
  }
  assert.equal(headAt(t.main, -200), 0);
  assert.equal(headAt(t.main, 5000), t.main.length);
  for (const strand of t.strands) assert.equal(headAt(strand, 5000), strand.length);
});

test('a form draws steadily while the reading line crosses it, never all at once', () => {
  const t = build(page, 1)!;
  // The knot spans y 3400..3820 and is finished a little past its middle: no 10 px of reading may draw more than a
  // tenth of it.
  const knotStart = headAt(t.main, 3400);
  const knotEnd = headAt(t.main, 3631);
  assert.ok(knotEnd - knotStart > 1000, 'the knot should be long');
  assert.equal(knotEnd, t.main.length);
  for (let y = 3400; y < 3631; y += 10) assert.ok(headAt(t.main, y + 10) - headAt(t.main, y) < (knotEnd - knotStart) / 10);
});

test('the intro ends at the bottom of the hero coil, where the coil turns into the page line', () => {
  const t = build(page, 1)!;
  const p = pointAt(t.main, t.intro, { x: 0, y: 0, z: 0, spin: 0 });
  // The coil's box is x 900..1300, y 80..680; its narrow end sits on the axis, low in the box.
  assert.ok(Math.abs(p.x - 1100) <= 21 && p.y > 560 && p.y < 680, `intro ends at ${p.x}, ${p.y}`);
  assert.ok(t.intro > 0 && t.intro < headAt(t.main, 900));
  assert.ok(t.spin && Math.abs(t.spin.x - 1100) < 1e-9);
});

test('between nodes in the lane the line runs straight down it', () => {
  const t = build(page, 1)!;
  const p = { x: 0, y: 0, z: 0, spin: 0 };
  // Between the two beads (x = 120, y 2700 and 3000) the line may not stray from the lane.
  for (let s = t.beads[0].s; s <= t.beads[1].s; s += 10) assert.ok(Math.abs(pointAt(t.main, s, p).x - 120) < 2, `strays to ${p.x} at y ${p.y}`);
});

test('the braid strands part from the main line and close into it again', () => {
  const t = build(page, 1)!;
  for (const strand of t.strands) {
    const n = strand.rad.length;
    assert.ok(Math.abs(strand.pos[0] - 120) < 1e-6 && Math.abs(strand.pos[3 * (n - 1)] - 120) < 1e-6);
  }
});

test('too few nodes builds nothing', () => {
  assert.equal(build([node('pass', 0, 0)], 1), null);
});
