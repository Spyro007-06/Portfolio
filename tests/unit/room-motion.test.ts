import { describe, expect, it } from "vitest";
import { monotone } from "@/ring";
import { level, tone } from "@/field";

describe("ring spiral", () => {
  const pts: [number, number][] = [[-10, 0.8], [0, 0.8], [10, 0.2], [20, -0.7], [30, -0.74]];
  const f = monotone(pts);
  it("passes through every point and holds the ends", () => {
    for (const [x, y] of pts) expect(f(x)).toBeCloseTo(y, 6);
    expect(f(-99)).toBe(0.8);
    expect(f(99)).toBe(-0.74);
  });
  it("never overshoots between points (the flat start stays flat, the drop stays monotone)", () => {
    for (let x = -10; x <= 0; x += 0.5) expect(f(x)).toBeCloseTo(0.8, 6);
    for (let x = 0; x < 30; x += 0.25) expect(f(x + 0.25)).toBeLessThanOrEqual(f(x) + 1e-9);
  });
});

describe("glyph field", () => {
  it("keeps tone in 0…0.84 and marks in levels 0…4", () => {
    for (let i = 0; i < 500; i++) {
      const t = tone(i * 37.3, i * 11.9, i * 0.7);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(0.84);
      expect(level(t, i, i * 3)).toBeGreaterThanOrEqual(0);
      expect(level(t + 2, i, i * 3)).toBe(4); // a full trail always draws the solid mark
    }
    expect(level(0, 0, 0)).toBe(0);
  });
});
