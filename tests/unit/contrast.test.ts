import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("src/styles/tokens.css", "utf8");
const token = (name: string) => new RegExp(`--${name}: *(#[0-9a-fA-F]{6})`).exec(css)![1];

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Every text pairing the stylesheet uses.
describe("text contrast (WCAG AA, 4.5:1)", () => {
  it.each([
    ["ink", "paper"],
    ["ink-soft", "paper"],
    ["paper", "ink"],
    ["concrete", "ink"],
    ["stone", "ink"],
    ["vermilion", "ink"],
    ["ink", "vermilion"],
    ["ink", "stone"],
  ])("%s on %s", (fg, bg) => {
    expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
  });
});
