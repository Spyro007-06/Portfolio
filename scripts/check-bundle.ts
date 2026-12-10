// Fails the build if a JS budget row is over its gzip limit. Rows whose entry doesn't exist yet are skipped.
import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

interface Chunk { fileName: string; facadeModuleId: string | null; imports: string[] }
const dist = join(process.cwd(), "dist");
const chunks: Chunk[] = JSON.parse(readFileSync(join(dist, "bundle-sizes.json"), "utf8"));
const byFile = new Map(chunks.map(c => [c.fileName, c]));

const gz = (file: string) => gzipSync(readFileSync(join(dist, file))).length;
function closure(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const i of byFile.get(file)?.imports ?? []) closure(i, seen);
  return seen;
}
const byModule = (suffix: string) =>
  chunks.find(c => c.facadeModuleId?.replace(/\\/g, "/").endsWith(suffix))?.fileName;

const html = readFileSync(join(dist, "index.html"), "utf8");
const entry = /<script type="module" src="\/([^"]+\.js)"/.exec(html)?.[1];

const rows: { name: string; limit: number; entries: (string | undefined)[]; extra: string[] }[] = [
  { name: "First screen", limit: 30_000, entries: [entry], extra: existsSync(join(dist, "boot.js")) ? ["boot.js"] : [] },
  { name: "Motion", limit: 75_000, entries: [byModule("src/motion/index.ts")], extra: [] },
  { name: "Demos", limit: 40_000, entries: [byModule("src/motion/demos.ts")], extra: [] },
  // gsap core (~27 KB) is counted in this chunk too, as in Demos; the exhibit code itself is ~2 KB.
  { name: "Exhibits", limit: 35_000, entries: [byModule("src/motion/exhibits.ts")], extra: [] },
];

let failed = false;
for (const r of rows) {
  if (r.entries.some(e => !e)) { console.log(`${r.name.padEnd(16)} skipped (not built yet)`); continue; }
  const files = new Set<string>();
  for (const e of r.entries) closure(e!, files);
  let size = [...files].reduce((n, f) => n + gz(f), 0);
  for (const f of r.extra) if (existsSync(join(dist, f))) size += gz(f);
  const ok = size <= r.limit;
  failed ||= !ok;
  console.log(`${r.name.padEnd(16)} ${(size / 1000).toFixed(1).padStart(7)} KB / ${r.limit / 1000} KB ${ok ? "ok" : "OVER"}`);
}
if (failed) process.exit(1);
