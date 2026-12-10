/**
 * The glyph field on the room's back wall (after tovmach.com): a 6 px grid of marks (speck, small square, hollow
 * square, solid square) whose size follows a slowly drifting noise, dithered with a 4×4 Bayer matrix. The pointer
 * leaves an orange trail that fades. Canvas 2D: one path per colour per frame.
 * shortcut: the trail is decaying splats, not tovmach's fluid simulation (no swirl); a WebGL fluid pass would add it.
 */
const PITCH = 6, GROUND = "#0d0d0d", GLYPH = [0x22, 0x22, 0x20], ACCENT = [0xff, 0x4f, 0x1f];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
const SHADES = 6; // trail colour steps, glyph → accent

// Classic 2D gradient noise, about −0.7…0.7.
const perm = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255, s = 1337; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const grad = (h: number, x: number, y: number) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
  const u = fade(xf), v = fade(yf);
  const aa = perm[perm[X] + Y], ab = perm[perm[X] + Y + 1], ba = perm[perm[X + 1] + Y], bb = perm[perm[X + 1] + Y + 1];
  const x1 = grad(aa, xf, yf) + u * (grad(ba, xf - 1, yf) - grad(aa, xf, yf));
  const x2 = grad(ab, xf, yf - 1) + u * (grad(bb, xf - 1, yf - 1) - grad(ab, xf, yf - 1));
  return x1 + v * (x2 - x1);
}
/** Tone 0…0.84 at a point of the wall (CSS px) and time (s): tovmach's two-octave drift. */
export function tone(px: number, py: number, t: number) {
  const qx = px / 620, qy = py / 620;
  const a = noise(qx - t * 0.02, qy + t * 0.012);
  const b = noise(qx * 2.4 + a + t * 0.018, qy * 2.4 + a);
  return Math.min(0.84, Math.max(0, 0.36 + 0.34 * a + 0.2 * b));
}
/** Which mark a cell gets: 0 none, 1 speck, 2 small, 3 hollow, 4 solid. */
export const level = (t: number, cx: number, cy: number) =>
  Math.max(0, Math.min(4, Math.floor(Math.min(0.999, Math.max(0, t)) * 5 + (BAYER[(cy & 3) * 4 + (cx & 3)] - 0.5) * 0.8)));

export function initField(canvas: HTMLCanvasElement, wall: HTMLElement, { still }: { still: boolean }) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const shades = Array.from({ length: SHADES }, (_, i) => {
    const k = i / (SHADES - 1);
    return `rgb(${GLYPH.map((g, j) => Math.round(g + (ACCENT[j] - g) * k)).join(",")})`;
  });
  let W = 0, H = 0, cols = 0, rows = 0, dye = new Float32Array(0), coarse = new Float32Array(0), ccols = 0;
  let t = Math.random() * 100, last = 0, raf = 0, live = true, dyeOn = false;

  const size = () => {
    W = wall.clientWidth; H = wall.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / PITCH); rows = Math.ceil(H / PITCH);
    dye = new Float32Array(cols * rows);
    ccols = Math.ceil(cols / 4) + 2;
    coarse = new Float32Array(ccols * (Math.ceil(rows / 4) + 2));
  };

  const draw = () => {
    // Tone changes over ~600 px: sample every 4th cell and interpolate.
    const crows = coarse.length / ccols;
    for (let j = 0; j < crows; j++) for (let i = 0; i < ccols; i++) coarse[j * ccols + i] = tone(i * 4 * PITCH, j * 4 * PITCH, t);
    ctx.fillStyle = GROUND; ctx.fillRect(0, 0, W, H);
    const solid = shades.map(() => new Path2D()), hollow = shades.map(() => new Path2D());
    const u = PITCH / 12;
    for (let cy = 0; cy < rows; cy++) {
      const fy = cy / 4, j = fy | 0, ty = fy - j;
      for (let cx = 0; cx < cols; cx++) {
        const fx = cx / 4, i = fx | 0, tx = fx - i, o = j * ccols + i;
        const tn = (coarse[o] * (1 - tx) + coarse[o + 1] * tx) * (1 - ty) + (coarse[o + ccols] * (1 - tx) + coarse[o + ccols + 1] * tx) * ty;
        const d = Math.min(dye[cy * cols + cx], 1.5);
        const lv = level(tn + d * 0.9, cx, cy);
        if (!lv) continue;
        const k = d <= 0.03 ? 0 : Math.min(SHADES - 1, Math.round(Math.min(1, (d - 0.03) / 0.37) * (SHADES - 1)));
        const x = cx * PITCH + PITCH / 2, y = cy * PITCH + PITCH / 2;
        if (lv === 3) { const r = 3.8 * u; hollow[k].rect(x - r, y - r, r * 2, r * 2); continue; }
        const r = lv === 4 ? 4.5 * u : lv === 2 ? 2 * u : u;
        solid[k].rect(x - r, y - r, r * 2, r * 2);
      }
    }
    ctx.lineWidth = Math.max(0.7 * u, 1);
    shades.forEach((c, k) => { ctx.fillStyle = c; ctx.fill(solid[k]); ctx.strokeStyle = c; ctx.stroke(hollow[k]); });
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    if (dt && dt < 1 / 31) { raf = requestAnimationFrame(frame); return; } // 30 fps is plenty for a texture
    last = now;
    t += dt;
    if (dyeOn) {
      const k = Math.exp(-2 * dt);
      let any = false;
      for (let i = 0; i < dye.length; i++) { dye[i] *= k; if (dye[i] > 0.02) any = true; else dye[i] = 0; }
      dyeOn = any;
    }
    draw();
    if (live) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && live && !still) raf = requestAnimationFrame(frame); };

  // Pointer → wall px: the wall is a flat, axis-aligned projection, so its client rect maps straight across.
  let px = NaN, py = NaN;
  const splat = (x: number, y: number) => {
    const R = 60, c0 = Math.max(0, Math.floor((x - R) / PITCH)), c1 = Math.min(cols - 1, Math.ceil((x + R) / PITCH));
    const r0 = Math.max(0, Math.floor((y - R) / PITCH)), r1 = Math.min(rows - 1, Math.ceil((y + R) / PITCH));
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      const dx = cx * PITCH + PITCH / 2 - x, dy = cy * PITCH + PITCH / 2 - y;
      const i = cy * cols + cx;
      dye[i] = Math.min(1.5, dye[i] + 0.26 * Math.exp(-(dx * dx + dy * dy) / (R * R * 0.25)));
    }
    dyeOn = true;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = wall.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (x < 0 || y < 0 || x > W || y > H) { px = NaN; return; }
    const steps = Number.isNaN(px) ? 1 : Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 20));
    for (let s = 1; s <= steps; s++) splat(px + (x - px) * s / steps || x, py + (y - py) * s / steps || y);
    px = x; py = y;
    run();
  };

  size();
  draw();
  new ResizeObserver(() => { size(); draw(); }).observe(wall);
  if (!still) {
    addEventListener("pointermove", move, { passive: true });
    new IntersectionObserver(([en]) => { live = en.isIntersecting; if (live) run(); }).observe(wall.closest(".room-stage") ?? wall);
    document.addEventListener("visibilitychange", () => { live = !document.hidden; if (live) { last = 0; run(); } });
    run();
  }
  return { draw };
}
