import { level } from "./field";

/**
 * Dotted photos: each photo starts as the glyph field's marks (speck, small, hollow, solid square on the same 6 px
 * grid, paper on ink), sized by how bright the photo is there. When it scrolls into view the marks grow in from the top
 * and the dots then fade to the real photo. Afterwards a mouse leaves an orange dot trail across it, as on the room's
 * back wall. Reduced motion: no canvas, just the photo.
 */
const LOADER = 1500; // ms: the CSS loader (poster.css) has lifted by then
const INK = "#121212", PAPER = "#f1eee5", ACCENT = "#ff4f1f";
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
const REVEAL = 1.3; // s
// The glyph field's 6 px grid, finer on small photos so a face still reads (at least ~40 columns).
const pitchFor = (w: number) => Math.max(3, Math.min(6, w / 40));

/** Brightness per cell, 0…1, of the image as object-fit: cover would crop it into a cols × rows box. */
export function sample(img: HTMLImageElement, cols: number, rows: number, posX = 0.5, posY = 0.5) {
  const c = document.createElement("canvas");
  c.width = cols; c.height = rows;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
  g.drawImage(img, (cols - w) * posX, (rows - h) * posY, w, h);
  const px = g.getImageData(0, 0, cols, rows).data, lum = new Float32Array(cols * rows);
  let lo = 1, hi = 0;
  for (let i = 0; i < lum.length; i++) {
    const v = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    lum[i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  // Stretch to the full range so a dim phone shot still uses every mark.
  const k = hi - lo > 0.05 ? 1 / (hi - lo) : 1;
  for (let i = 0; i < lum.length; i++) lum[i] = Math.min(0.999, (lum[i] - lo) * k);
  return lum;
}

function dotted(img: HTMLImageElement) {
  const cv = document.createElement("canvas");
  cv.className = "dots";
  cv.setAttribute("aria-hidden", "true");
  img.after(cv);
  const g = cv.getContext("2d")!;
  let PITCH = 6, W = 0, H = 0, cols = 0, rows = 0, lum = new Float32Array(0), dye = new Float32Array(0);
  let p = 0, started = false, startAt = 0, raf = 0, last = 0, dyeOn = false;

  const cell = (lv: number, x: number, y: number, s: number, path: Path2D, hollow: Path2D) => {
    const u = PITCH / 12;
    if (lv === 3) { const r = 3.8 * u * s; hollow.rect(x - r, y - r, r * 2, r * 2); return; }
    const r = (lv === 4 ? 4.5 : lv === 2 ? 2 : 1) * u * s;
    path.rect(x - r, y - r, r * 2, r * 2);
  };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    const grow = Math.min(1, p / 0.65), fade = Math.max(0, (p - 0.65) / 0.35);
    if (fade < 1) {
      g.globalAlpha = 1 - fade;
      g.fillStyle = INK; g.fillRect(0, 0, W, H);
      const solid = new Path2D(), hollow = new Path2D();
      for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
        const lv = level(lum[cy * cols + cx], cx, cy);
        if (!lv) continue;
        // Each mark grows in on its own beat: a sweep from the top, broken up by the dither order.
        const s = Math.min(1, Math.max(0, (grow * 1.6 - (cy / rows) * 0.9 - BAYER[(cy & 3) * 4 + (cx & 3)] * 0.3) / 0.4));
        if (s > 0) cell(lv, cx * PITCH + PITCH / 2, cy * PITCH + PITCH / 2, s, solid, hollow);
      }
      g.fillStyle = PAPER; g.fill(solid);
      g.strokeStyle = PAPER; g.lineWidth = Math.max(0.7 * PITCH / 12, 1); g.stroke(hollow);
    }
    if (dyeOn) {
      const solid = new Path2D(), hollow = new Path2D();
      g.globalAlpha = 1;
      for (let i = 0; i < dye.length; i++) {
        if (dye[i] < 0.03) continue;
        const cx = i % cols, cy = (i / cols) | 0;
        const lv = level(Math.min(0.999, lum[i] * 0.6 + dye[i] * 0.5), cx, cy);
        if (lv) cell(lv, cx * PITCH + PITCH / 2, cy * PITCH + PITCH / 2, Math.min(1, dye[i] * 2), solid, hollow);
      }
      g.fillStyle = ACCENT; g.fill(solid);
      g.strokeStyle = ACCENT; g.stroke(hollow);
    }
    g.globalAlpha = 1;
  };
  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (started && p < 1 && now >= startAt) p = Math.min(1, p + dt / REVEAL);
    if (dyeOn) {
      const k = Math.exp(-2.4 * dt);
      dyeOn = false;
      for (let i = 0; i < dye.length; i++) { dye[i] *= k; if (dye[i] >= 0.03) dyeOn = true; }
    }
    draw();
    if ((started && p < 1) || dyeOn) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // The canvas sits exactly over the photo: same layout box, same corners.
  const fit = () => {
    if (!img.complete || !img.naturalWidth || !img.offsetWidth) return;
    const cs = getComputedStyle(img);
    W = img.offsetWidth; H = img.offsetHeight;
    Object.assign(cv.style, { left: `${img.offsetLeft}px`, top: `${img.offsetTop}px`, width: `${W}px`, height: `${H}px`, borderRadius: cs.borderRadius, zIndex: cs.zIndex });
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    PITCH = pitchFor(W);
    cols = Math.ceil(W / PITCH); rows = Math.ceil(H / PITCH);
    const [px, py] = cs.objectPosition.split(" ").map(v => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
    lum = sample(img, cols, rows, px, py);
    dye = new Float32Array(cols * rows);
    draw();
  };
  if (img.complete) fit(); else img.addEventListener("load", fit, { once: true });
  new ResizeObserver(fit).observe(img);

  {
    new IntersectionObserver((es, io) => {
      if (es.some(e => e.isIntersecting)) { started = true; startAt = Math.max(performance.now(), LOADER); io.disconnect(); run(); }
    }, { threshold: 0.35 }).observe(img);
    // The trail: the canvas lets the pointer through, so listen on the photo's container.
    (img.parentElement ?? img).addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || p < 1 || !cols) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      if (x < 0 || y < 0 || x > W || y > H) return;
      const R = 34;
      for (let cy = Math.max(0, ((y - R) / PITCH) | 0); cy < Math.min(rows, (y + R) / PITCH); cy++)
        for (let cx = Math.max(0, ((x - R) / PITCH) | 0); cx < Math.min(cols, (x + R) / PITCH); cx++) {
          const dx = cx * PITCH + PITCH / 2 - x, dy = cy * PITCH + PITCH / 2 - y, i = cy * cols + cx;
          dye[i] = Math.min(1, dye[i] + 0.35 * Math.exp(-(dx * dx + dy * dy) / (R * R * 0.3)));
        }
      dyeOn = true;
      run();
    }, { passive: true });
  }
}

export function initDots() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const img of document.querySelectorAll<HTMLImageElement>("img[data-dots]")) dotted(img);
}
