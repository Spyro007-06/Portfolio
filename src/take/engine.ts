// The live take. The name is drawn once, huge, on a canvas; every chapter's copy (the [data-block] elements App.tsx
// renders) is placed on the same plane, beside its letter; and scroll drives one camera over it all: a push into the
// gap between the T and the H, a crane from letter to letter, a reading pan down each chapter, and a pull back out to
// the whole name. Runs only where LIVE matches (src/App.tsx); everywhere else the same markup is a static page.
import Lenis from 'lenis';
import { person } from '../content';
import { fit, sample, type Cam, type Key } from './camera';
import { chapters } from './chapters';

/** World units per em of the name's type: large, so text printed beside a letter is never a few px in world. */
const EM = 4000;
const DRAW = 100;
const FONT = `500 ${DRAW}px "Bodoni Moda"`;
/** The width the compositions were set at: there, 1 em of a chapter's copy is 16 px on screen at its stop. */
const REF = 1440;
/** Bodoni Moda's hairline, so the page's rules are drawn exactly as thin as the name's. */
const HAIR = 0.002;
const GROUND = '#090a0d';
// 'lighter' adds: each sub-frame of the motion blur draws (colour − ground) at 1/n, which averages them exactly.
const IVORY = 'rgb(224 219 207)';
const CORAL = 'rgb(246 105 82)';
/** Scroll lengths, in viewport heights: the opening push, a crane between letters, a held beat, the closing pull. */
const OPEN = 1.8;
const CRANE = 1.15;
const BEAT = 0.5;
const CLOSE = 1.8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));
const px = (v: number) => `${v}px`;

/** Starts the take once the name's face has loaded; falls back to the static page if it cannot. Returns a stop. */
export function startTake(): () => void {
  const root = document.documentElement;
  let stop: (() => void) | undefined;
  let cancelled = false;
  const late = new Promise<never>((_, fail) => setTimeout(() => fail(new Error('Bodoni Moda took too long')), 3500));
  Promise.race([Promise.all([document.fonts.load(FONT), document.fonts.load(`italic 400 ${DRAW}px "Bodoni Moda"`)]), late])
    .then(([faces]) => {
      if (!faces.length) throw new Error('Bodoni Moda is not available');
      if (!cancelled && root.classList.contains('take-live')) stop = run();
    })
    .catch(() => cancelled || root.classList.remove('take-live'));
  return () => {
    cancelled = true;
    stop?.();
  };
}

function run(): () => void {
  const root = document.documentElement;
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const canvas = $<HTMLCanvasElement>('.take__view');
  const ctx = canvas.getContext('2d')!;
  const world = $('.take__world');
  const chapterLabel = $('.hud__chapter');
  const tc = $('.hud__tc span');
  const marks = [...document.querySelectorAll<HTMLAnchorElement>('.hud__index a')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  ctx.font = FONT;
  const NAME = person.name.toUpperCase();
  const adv = (s: string) => (ctx.measureText(s).width / DRAW) * EM;
  // Each glyph's origin includes the kerning to the letter before it.
  const glyphs = [...NAME].flatMap((ch, i) => (ch === ' ' ? [] : [{ ch, x: adv(NAME.slice(0, i + 1)) - adv(ch) }]));
  const nameW = adv(NAME);
  const cap = 0.75 * EM;

  // Print each block on the plane, at its chapter's size: 16 px per em at the chapter's stop, at REF.
  const placed = chapters.map((c) => {
    const ox = glyphs.find((g) => g.ch === c.ch)!.x;
    const els = Object.entries(c.blocks).map(([key, b]) => {
      const el = world.querySelector<HTMLElement>(`[data-block="${key}"]`)!;
      Object.assign(el.style, {
        left: px(ox + b.x * EM),
        width: px(b.w * EM),
        fontSize: px((16 * c.w * EM) / REF),
        [b.from === 'bottom' ? 'bottom' : 'top']: px(b.from === 'bottom' ? -b.y * EM : b.y * EM),
      });
      return el;
    });
    return { c, els, composed: { x: ox + c.x * EM, y: c.y * EM, w: c.w * EM }, cam: { x: 0, y: 0, w: 1, roll: 0 } as Cam };
  });
  /** The closing frame: the whole name, with the sign-off under it. */
  const wide = (): Cam => ({ x: nameW / 2, y: -cap / 2, w: nameW / 0.84, roll: 0 });
  const signoff = $('[data-block="signoff"]');
  Object.assign(signoff.style, { left: '0px', top: px(0.16 * EM), width: px(nameW), fontSize: px((16 * nameW) / 0.84 / REF) });
  const blocks = [...placed.flatMap((p) => p.els), signoff];
  for (const el of blocks) [...el.children].forEach((child, i) => (child as HTMLElement).style.setProperty('--i', String(i)));
  world.style.setProperty('--hair', px(HAIR * EM));

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let keys: Key[] = [];
  /** Each chapter's scroll window, from its stop to the end of its reading pan, and the camera's height over it. */
  let spans: { inAt: number; outAt: number; y: number; pan: number }[] = [];
  let ending = { start: 0, end: 0, cam: wide() };
  let prev: Cam | null = null;

  function layout() {
    vw = root.clientWidth;
    vh = innerHeight;
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    keys = [{ at: 0, cam: wide() }];
    spans = [];
    let at = 0;
    for (const p of placed) {
      const box = {
        left: Math.min(...p.els.map((el) => el.offsetLeft)),
        right: Math.max(...p.els.map((el) => el.offsetLeft + el.offsetWidth)),
        top: Math.min(...p.els.map((el) => el.offsetTop)),
        bottom: Math.max(...p.els.map((el) => el.offsetTop + el.offsetHeight)),
      };
      p.cam = { ...fit(p.composed, box, vw, vh, REF), roll: 0 };
      at += (keys.length === 1 ? OPEN : CRANE) * vh;
      keys.push({ at, cam: p.cam, move: 'crane' });
      const inAt = at;
      // Read on: pan down by however far the copy runs past the frame, 1:1 with the scroll, easing in 3% on the way.
      const z = vw / p.cam.w;
      const reach = Math.max((p.c.reach ?? -1) * EM, box.bottom) + 96 / z;
      const pan = Math.max(0, reach - (p.cam.y + (p.cam.w * vh) / vw / 2));
      at += BEAT * vh + pan * z;
      keys.push({ at, cam: { ...p.cam, y: p.cam.y + pan, w: p.cam.w * 0.97 }, move: 'pan' });
      spans.push({ inAt, outAt: at, y: p.cam.y, pan });
    }
    const end = { ...wide(), y: -cap / 2 + 0.1 * EM };
    ending = { start: at, end: at + CLOSE * vh, cam: end };
    keys.push({ at: ending.end, cam: end, move: 'crane' });
    keys.push({ at: ending.end + 0.4 * vh, cam: end, move: 'pan' });
    document.body.style.height = px(ending.end + 1.4 * vh);
    prev = null;
  }

  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 });
  const go = (at: number) => lenis.scrollTo(at, { duration: 2.4, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) });
  /** The scroll position where the camera, reading down chapter ci, has `el` in the middle of the frame. */
  const toward = (ci: number, el: HTMLElement) => {
    const s = spans[ci];
    let y = el.offsetHeight / 2;
    for (let n: HTMLElement | null = el; n && n !== world; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
    return s.inAt + (s.pan ? clamp01((y - s.y) / s.pan) : 0) * (s.outAt - s.inAt);
  };

  // In-page links (the viewfinder's letters, the skip link) fly the camera to their chapter.
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const ci = a ? chapters.findIndex((c) => `#${c.id}` === a.hash) : -1;
    if (ci < 0) return;
    e.preventDefault();
    go(spans[ci].inAt);
    document.getElementById(chapters[ci].id)?.focus({ preventScroll: true });
  };
  // Tabbing through the copy takes the camera to whatever has focus.
  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    if (!el.matches(':focus-visible') || el.dataset.chapter) return;
    const ci = el.closest<HTMLElement>('[data-chapter]')?.dataset.chapter;
    if (ci) lenis.scrollTo(toward(+ci, el), { immediate: true });
    else if (signoff.contains(el)) lenis.scrollTo(ending.end, { immediate: true });
  };
  document.addEventListener('click', onClick);
  world.addEventListener('focusin', onFocus);
  addEventListener('resize', layout);

  function draw(cam: Cam, from: Cam) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Motion blur: a 180° shutter, the later half of the frame's travel sampled as finely as its speed needs.
    const diag = Math.hypot(vw, vh) / 2;
    const travel = Math.hypot(cam.x - from.x, cam.y - from.y) * (vw / cam.w) + Math.abs(Math.log(cam.w / from.w)) * diag + Math.abs(cam.roll - from.roll) * diag;
    const n = reduced ? 1 : Math.min(9, Math.max(1, Math.ceil(travel / 10)));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 / n;
    ctx.font = FONT;
    for (let i = 0; i < n; i++) {
      const s = n === 1 ? 1 : 0.5 + (0.5 * (i + 1)) / n;
      const m = matrix({ x: from.x + (cam.x - from.x) * s, y: from.y + (cam.y - from.y) * s, w: from.w * (cam.w / from.w) ** s, roll: from.roll + (cam.roll - from.roll) * s });
      ctx.setTransform(dpr * m[0], dpr * m[1], dpr * m[2], dpr * m[3], dpr * m[4], dpr * m[5]);
      ctx.scale(EM / DRAW, EM / DRAW);
      for (const g of glyphs) {
        ctx.fillStyle = g.ch === '.' ? CORAL : IVORY;
        ctx.fillText(g.ch, (g.x * DRAW) / EM, 0);
      }
    }
  }

  /** World to screen: roll and zoom about the camera's point, which lands at the centre of the viewport. */
  function matrix(c: Cam) {
    const z = vw / c.w;
    const cos = Math.cos(c.roll) * z;
    const sin = Math.sin(c.roll) * z;
    return [cos, sin, -sin, cos, vw / 2 - (cos * c.x - sin * c.y), vh / 2 - (sin * c.x + cos * c.y)];
  }

  function setOpacity(el: HTMLElement, o: number) {
    const v = o.toFixed(3);
    if (el.style.getPropertyValue('--o') === v) return;
    el.style.setProperty('--o', v);
    // Faded copy stays focusable (Tab brings the camera to it) but never catches the pointer.
    el.style.pointerEvents = o > 0.5 ? '' : 'none';
  }

  let current = -2;
  let paused = false;
  let lastY = 0;
  let sharp = false;
  let raf = 0;
  function frame(t: number) {
    raf = requestAnimationFrame(frame);
    // A case study is open: the take holds still under it.
    const modal = !!document.querySelector('dialog[open]');
    if (modal !== paused) {
      paused = modal;
      if (modal) lenis.stop();
      else lenis.start();
    }
    lenis.raf(t);
    const y = scrollY;
    const cam = sample(keys, y);
    // At the landing the camera is handheld: a breath of drift that dies away as soon as the push begins.
    const hold = reduced ? 0 : 1 - ramp(0, 0.2 * vh, y);
    if (hold > 0) {
      const s = t / 1000;
      cam.x += hold * cam.w * 0.0022 * Math.sin(s * 0.37);
      cam.y += hold * cam.w * 0.0016 * Math.sin(s * 0.29 + 1.3);
      cam.roll += hold * 0.0011 * Math.sin(s * 0.21 + 0.4);
    }
    // Draw until a frame has been drawn without travel: the last frame of a move is always a sharp one.
    const still = !!prev && cam.x === prev.x && cam.y === prev.y && cam.w === prev.w && cam.roll === prev.roll;
    if (!(still && sharp)) {
      draw(cam, prev ?? cam);
      sharp = !prev || still;
      prev = cam;
      world.style.transform = `matrix(${matrix(cam).join(',')})`;
    }
    if (still && y === lastY) return;
    lastY = y;

    // Copy resolves as the camera arrives, by how close the frame is to its chapter's own, and only near its chapter:
    // a neighbour's copy at the edge of the frame stays dark until the camera sets off towards it.
    placed.forEach((p, ci) => {
      const { inAt, outAt } = spans[ci];
      const away = Math.max(inAt - y, y - outAt, 0) / (CRANE * vh);
      const o = ramp(0.62, 0.97, p.cam.w / cam.w) * (1 - ramp(0.35, 0.9, away));
      for (const el of p.els) setOpacity(el, o);
    });
    setOpacity(signoff, y > ending.start ? ramp(0.75, 1, ending.cam.w / cam.w) : 0);

    const now = y >= ending.end - 1 ? chapters.length : spans.findLastIndex((s) => y >= s.inAt - 0.6 * CRANE * vh);
    if (now !== current) {
      current = now;
      chapterLabel.textContent = now < 0 ? 'Take 01' : now < chapters.length ? `${chapters[now].ch} — ${chapters[now].label}` : 'End of take';
      for (const m of marks) m.toggleAttribute('aria-current', m.hash === `#${chapters[now]?.id}`);
      root.classList.toggle('is-end', now === chapters.length);
    }
    const secs = (y / vh) * 2;
    tc.textContent = [secs / 3600, (secs / 60) % 60, secs % 60, (secs % 1) * 24].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
    root.style.setProperty('--scrolled', String(ramp(0, 0.15 * vh, y)));
  }

  history.scrollRestoration = 'manual';
  layout();
  const start = chapters.findIndex((c) => `#${c.id}` === location.hash);
  lenis.scrollTo(start < 0 ? 0 : spans[start].inAt, { immediate: true, force: true });
  raf = requestAnimationFrame(frame);
  // Rack focus once the first frame is down: the lens finds the name.
  requestAnimationFrame(() => root.classList.add('take-ready'));
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) Object.assign(window, { __lenis: lenis, __keys: () => keys, __spans: () => spans });

  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
    document.removeEventListener('click', onClick);
    world.removeEventListener('focusin', onFocus);
    removeEventListener('resize', layout);
    for (const el of blocks) {
      el.removeAttribute('style');
      for (const child of el.children) (child as HTMLElement).style.removeProperty('--i');
    }
    world.removeAttribute('style');
    document.body.style.removeProperty('height');
    for (const m of marks) m.removeAttribute('aria-current');
    root.classList.remove('take-ready', 'is-end');
    root.style.removeProperty('--scrolled');
    history.scrollRestoration = 'auto';
  };
}
