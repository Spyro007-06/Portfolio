// "The Living Core": the site's one sculpture, a kinetic armillary grown from the old instrument's parts. The dial's
// engraved stoneware scale is now the outer ring, cut into six segments that can part; inside it a mirror-chrome
// gimbal ring and a graphite ring with a coral light inlay turn on real pins; the chamfered glass prism rides inside
// that, between spider end plates, around a chrome spindle wound with a glowing coil. Twenty-four titanium blades sit
// on the rim and can lift into orbit along three fine trails. Model units: the outer ring's radius is 1, centred on
// the origin with its axis on Z. Everything that moves is driven by one CoreState (choreography.ts), so the scroll
// story and the sculpture are the same data.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CoreState } from './choreography';

type P = [number, number, number?]; // x, y, fillet radius

/** Replace each corner of a polyline with a tangent arc of the given radius (a real part has no knife edges). */
export function fillet(points: P[], closed = false, steps = 5): THREE.Vector2[] {
  const out: THREE.Vector2[] = [];
  const n = points.length;
  for (let i = 0; i < n; i += 1) {
    const [x, y, r = 0] = points[i];
    const hasPrev = closed || i > 0;
    const hasNext = closed || i < n - 1;
    if (!r || !hasPrev || !hasNext) {
      out.push(new THREE.Vector2(x, y));
      continue;
    }
    const p = new THREE.Vector2(x, y);
    const a = new THREE.Vector2(...(points[(i - 1 + n) % n].slice(0, 2) as [number, number]));
    const b = new THREE.Vector2(...(points[(i + 1) % n].slice(0, 2) as [number, number]));
    const u1 = a.clone().sub(p).normalize();
    const u2 = b.clone().sub(p).normalize();
    const theta = Math.acos(THREE.MathUtils.clamp(u1.dot(u2), -1, 1));
    const d = r / Math.tan(theta / 2);
    const t1 = p.clone().addScaledVector(u1, d);
    const t2 = p.clone().addScaledVector(u2, d);
    const c = p.clone().addScaledVector(u1.clone().add(u2).normalize(), r / Math.sin(theta / 2));
    const a0 = Math.atan2(t1.y - c.y, t1.x - c.x);
    let a1 = Math.atan2(t2.y - c.y, t2.x - c.x);
    let delta = a1 - a0;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    a1 = a0 + delta;
    for (let s = 0; s <= steps; s += 1) {
      const t = a0 + ((a1 - a0) * s) / steps;
      out.push(new THREE.Vector2(c.x + Math.cos(t) * r, c.y + Math.sin(t) * r));
    }
  }
  return out;
}

/** A band revolved round Z: a closed, filleted cross-section (radius, axial position), counter-clockwise. */
function band(profile: P[], segments: number) {
  const loop = fillet(profile, true, 4);
  loop.push(loop[0].clone());
  return new THREE.LatheGeometry(loop, segments).rotateX(Math.PI / 2);
}

function extrude(shape: THREE.Shape, depth: number, bevel: number, crease = Math.PI / 5) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  return toCreasedNormals(g, crease);
}

/** Equilateral triangle centred on its centroid, corners filleted. */
function triangle(side: number, radius: number) {
  const R = side / Math.sqrt(3);
  const pts: P[] = [0, 1, 2].map((k) => {
    const a = Math.PI / 2 + (k * Math.PI * 2) / 3;
    return [Math.cos(a) * R, Math.sin(a) * R, radius];
  });
  return new THREE.Shape(fillet(pts, true, 6));
}

/** End plate as an optical-mount spider: a triangular frame with three spokes to the pivot, so the glass reads
 *  through its ends. Each window is the centre-corner-corner triangle inset by `web` about its incentre. */
function spider(side: number, radius: number, web: number) {
  const shape = triangle(side, radius);
  const R = side / Math.sqrt(3);
  const c = [0, 1, 2].map((k) => {
    const a = Math.PI / 2 + (k * Math.PI * 2) / 3;
    return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R);
  });
  for (let k = 0; k < 3; k += 1) {
    const tri = [new THREE.Vector2(), c[k], c[(k + 1) % 3]];
    const len = tri.map((_, i) => tri[(i + 1) % 3].distanceTo(tri[(i + 2) % 3])); // side opposite each vertex
    const per = len[0] + len[1] + len[2];
    const incentre = new THREE.Vector2();
    tri.forEach((p, i) => incentre.addScaledVector(p, len[i] / per));
    const area = Math.abs((tri[1].x - tri[0].x) * (tri[2].y - tri[0].y) - (tri[2].x - tri[0].x) * (tri[1].y - tri[0].y)) / 2;
    const s = 1 - web / (area / (per / 2));
    const hole: P[] = tri.map((p) => {
      const q = incentre.clone().lerp(p, s);
      return [q.x, q.y, 0.018];
    });
    shape.holes.push(new THREE.Path(fillet(hole, true, 4)));
  }
  return shape;
}

/* ---------- procedural surface textures ---------- */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void, srgb: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Stoneware glaze: warm ivory with sparse iron specks. */
function speckle(size: number) {
  let seed = 9;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return canvasTexture(
    size,
    (ctx, s) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < s * 3.2; i += 1) {
        const r = rand() < 0.92 ? 0.5 + rand() * 0.8 : 1.2 + rand() * 1.4;
        ctx.fillStyle = `rgba(${70 + rand() * 40}, ${58 + rand() * 30}, ${48 + rand() * 20}, ${0.25 + rand() * 0.55})`;
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    true,
  );
}

/** Brushed metal roughness: fine streaks along U (roughnessMap reads the green channel as a multiplier). */
function brushed(size: number) {
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return canvasTexture(
    size,
    (ctx, s) => {
      ctx.fillStyle = 'rgb(205,205,205)';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < s * 1.6; i += 1) {
        const v = 150 + rand() * 105;
        ctx.strokeStyle = `rgba(${v},${v},${v},${0.25 + rand() * 0.5})`;
        ctx.lineWidth = rand() < 0.85 ? 1 : 2;
        const y = rand() * s;
        const x = rand() * s;
        ctx.beginPath();
        ctx.moveTo(x - s * (0.2 + rand() * 0.8), y);
        ctx.lineTo(x + s * (0.2 + rand() * 0.8), y);
        ctx.stroke();
      }
    },
    false,
  );
}

/** Soft blotches for roughness maps: glaze that pooled unevenly in the kiln, concrete polished by hand. Drawn across
 *  the tile's seams, so it repeats without an edge. */
export function mottle(size: number, seed: number, base: number, spread: number) {
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return canvasTexture(
    size,
    (ctx, s) => {
      ctx.fillStyle = `rgb(${base},${base},${base})`;
      ctx.fillRect(0, 0, s, s);
      ctx.filter = `blur(${s / 48}px)`;
      for (let i = 0; i < 90; i += 1) {
        const v = Math.round(base + (rand() - 0.5) * spread);
        const x = rand() * s;
        const y = rand() * s;
        const r = s * (0.04 + rand() * 0.12);
        ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
        ctx.beginPath();
        for (const dx of [-s, 0, s]) {
          for (const dy of [-s, 0, s]) {
            ctx.moveTo(x + dx + r, y + dy);
            ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      }
    },
    false,
  );
}

/* ---------- the sculpture ---------- */

const SEGMENTS = 6;
const FRAGMENTS = 24;
const ORBITS = [
  { radius: 1.3, tilt: [0.42, 0.18], speed: 0.07 },
  { radius: 1.44, tilt: [-0.3, 0.62], speed: -0.05 },
  { radius: 1.58, tilt: [0.95, -0.4], speed: 0.04 },
] as const;
/** The trails are drawn after the paper is cut out of the room (they blend, so they cannot hold the stencil). */
export const TRAIL_LAYER = 3;

const trailShader = {
  uniforms: { uTrail: { value: 0 }, uFade: { value: 1 }, uPhase: { value: [0, 0, 0] }, uHead: { value: new THREE.Color('#ff6a45') }, uTail: { value: new THREE.Color('#9fb2ff') } },
  vertexShader: /* glsl */ `
    attribute float aAngle;
    attribute float aOrbit;
    uniform float uPhase[3];
    varying float vGlow;
    void main() {
      float phase = aOrbit < 0.5 ? uPhase[0] : aOrbit < 1.5 ? uPhase[1] : uPhase[2];
      // Eight blades ride each orbit; each one leaves a short comet tail behind it on an otherwise faint line.
      float u = fract((aAngle - phase) / 0.7853982);
      vGlow = pow(1.0 - u, 7.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTrail;
    uniform float uFade;
    uniform vec3 uHead;
    uniform vec3 uTail;
    varying float vGlow;
    void main() {
      float a = (0.1 + 0.9 * vGlow) * uTrail;
      vec3 color = mix(uTail, uHead, smoothstep(0.35, 1.0, vGlow)) * (0.55 + 1.4 * vGlow);
      // Premultiplied: over the room it brightens, over paper it reads as a fine coloured line.
      gl_FragColor = vec4(color * a, a * 0.85);
      #include <colorspace_fragment>
      gl_FragColor *= uFade; // receded, as displayed: the same share the ghost pass keeps of the sculpture
    }`,
};

/** Motes: a field of fine points on loose orbits of their own round the sculpture, the effect that surrounds it. Each
 *  mote has a radius, a starting angle, a speed and a seed; the stage decides how many are lit and how far they range,
 *  and Precision draws them into three flat rings, like the index rings of an instrument. */
const moteShader = {
  uniforms: {
    uTime: { value: 0 }, uSpin: { value: 0 }, uMotes: { value: 0 }, uFade: { value: 1 }, uOrder: { value: 0 }, uSpread: { value: 0 },
    uPx: { value: 1 }, uHead: { value: new THREE.Color('#ff6a45') }, uTail: { value: new THREE.Color('#9fb2ff') },
  },
  vertexShader: /* glsl */ `
    attribute vec4 aMote; // radius, angle, speed (turns a second, signed), seed
    attribute vec2 aTilt; // its orbit plane, about X then Y
    uniform float uTime;
    uniform float uSpin;
    uniform float uMotes;
    uniform float uOrder;
    uniform float uSpread;
    uniform float uPx;
    varying float vSeed;
    varying float vLit;
    void main() {
      float seed = aMote.w;
      float ring = 1.1 + 0.11 * floor(seed * 3.0);
      float r = mix(aMote.x * (1.0 + 0.3 * uSpread), ring, uOrder);
      float a = aMote.y + (uTime * aMote.z + uSpin * (0.4 + seed)) * 6.2832;
      vec3 p = vec3(cos(a) * r, sin(a) * r, (seed - 0.5) * 0.06 * (1.0 - uOrder));
      vec2 tilt = aTilt * (1.0 - uOrder);
      p.yz = mat2(cos(tilt.x), sin(tilt.x), -sin(tilt.x), cos(tilt.x)) * p.yz;
      p.xz = mat2(cos(tilt.y), -sin(tilt.y), sin(tilt.y), cos(tilt.y)) * p.xz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      // More of them light as the stage asks for more; each twinkles slowly on its own clock.
      vLit = clamp((uMotes - seed * 0.92) * 8.0, 0.0, 1.0) * (0.55 + 0.45 * sin(uTime * (0.9 + seed * 1.7) + aMote.y * 5.0));
      vSeed = seed;
      gl_PointSize = uPx * (0.6 + 0.9 * fract(seed * 7.31));
    }`,
  fragmentShader: /* glsl */ `
    uniform float uFade;
    uniform vec3 uHead;
    uniform vec3 uTail;
    varying float vSeed;
    varying float vLit;
    void main() {
      float a = smoothstep(0.5, 0.12, length(gl_PointCoord - 0.5)) * vLit;
      vec3 color = mix(uTail, uHead, smoothstep(0.25, 0.75, fract(vSeed * 3.7)));
      gl_FragColor = vec4(color * a, a * 0.9); // premultiplied, like the trails
      #include <colorspace_fragment>
      gl_FragColor *= uFade;
    }`,
};

export type Look = { fade: number; px: number; spin: number };

export type Core = {
  root: THREE.Group;
  /** The glow inside the core. Kept out of `root` so hiding the sculpture never changes the scene's light count, which
   *  would recompile every material on the page; the studio places it and darkens it instead. */
  light: THREE.PointLight;
  /** Every surface material, so the studio can give them their environment and the paper stencil. */
  materials: THREE.MeshPhysicalMaterial[];
  /** `scale` is the sculpture's world scale, which the inner light's reach and strength follow. `look` is how it is seen:
   *  `fade` its strength (1 in negative space, lower behind the copy), `px` device pixels per model unit on screen, and
   *  `spin` extra turns the motes have been swept by the scroll. */
  apply(state: CoreState, time: number, scale: number, look?: Look): void;
  dispose(): void;
};

export function createCore(detail: { textureSize: number; segments: number; motes: number }): Core {
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const seg = detail.segments;

  const speckleMap = keep(speckle(detail.textureSize));
  speckleMap.repeat.set(2.2, 2.2);
  const brushMap = keep(brushed(detail.textureSize));
  brushMap.repeat.set(1, 6);
  const glazeMap = keep(mottle(detail.textureSize / 2, 17, 185, 110));
  glazeMap.repeat.set(1.4, 1.4);

  // The instrument's five metals, its stoneware and its glass, unchanged: chrome, satin, brushed titanium, graphite and
  // coral anodizing, told apart by roughness rather than colour.
  const ceramic = new THREE.MeshPhysicalMaterial({ color: '#e4ded2', map: speckleMap, roughness: 0.55, roughnessMap: glazeMap, clearcoat: 1, clearcoatRoughness: 0.16 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: '#c3c6c9', metalness: 1, roughness: 0.34, roughnessMap: brushMap, anisotropy: 0.8 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#e6e5e1', metalness: 1, roughness: 0.05 });
  const satin = new THREE.MeshPhysicalMaterial({ color: '#bdbab4', metalness: 1, roughness: 0.24 });
  const graphite = new THREE.MeshPhysicalMaterial({ color: '#46474c', metalness: 1, roughness: 0.36, roughnessMap: brushMap, clearcoat: 0.4, clearcoatRoughness: 0.22 });
  const anodized = new THREE.MeshPhysicalMaterial({ color: '#ff5a3a', metalness: 0.92, roughness: 0.38, roughnessMap: brushMap, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const engraving = new THREE.MeshPhysicalMaterial({ color: '#3a3632', roughness: 0.55, metalness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.32, ior: 1.52, dispersion: 1.3,
    attenuationColor: new THREE.Color('#dfe4ff'), attenuationDistance: 1.2, specularIntensity: 1,
  });
  // The light itself: the coil and the inlay are emissive, the only orange that is not a reflection.
  const coilMaterial = new THREE.MeshPhysicalMaterial({ color: '#160805', emissive: '#ff5530', roughness: 0.4 });
  const inlayMaterial = new THREE.MeshPhysicalMaterial({ color: '#1a0b07', emissive: '#ff6a40', roughness: 0.3 });
  const materials = [ceramic, titanium, chrome, satin, graphite, anodized, engraving, glass, coilMaterial, inlayMaterial];
  materials.forEach((m) => {
    keep(m);
    m.fog = false; // the sets dissolve into fog; the sculpture never does
  });

  const root = new THREE.Group();
  const mesh = <T extends THREE.Mesh>(m: T, parent: THREE.Object3D, shadow = true) => {
    m.layers.enable(1); // contact-shadow casters
    m.layers.enable(2); // reflected in the floor
    m.castShadow = shadow;
    parent.add(m);
    return m;
  };
  const part = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) => mesh(new THREE.Mesh(keep(geometry), material), parent);
  const flat = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
  const merge = (parts: THREE.BufferGeometry[], groups = false) => {
    const out = mergeGeometries(parts.map((g) => flat(g)), groups);
    parts.forEach((g) => g.dispose());
    return out!;
  };

  /* Outer ring: the engraved scale, six stoneware segments. Each segment is drawn round +X and placed by its instance
     matrix, so parting the ring is six matrices, not six meshes. */
  const outer = new THREE.Group();
  root.add(outer);
  const span = (Math.PI * 2) / SEGMENTS - 0.07;
  const sector = new THREE.Shape();
  sector.absarc(0, 0, 1, -span / 2, span / 2, false);
  sector.absarc(0, 0, 0.865, span / 2, -span / 2, true);
  const depth = 0.07;
  const bevel = 0.012;
  const ticks: THREE.BufferGeometry[] = [];
  for (let i = -9; i <= 9; i += 1) {
    const a = (i * Math.PI) / 60; // every 3°
    const len = i % 5 === 0 ? 0.075 : 0.034; // long every 15°
    for (const side of [-1, 1]) {
      const t = new THREE.BoxGeometry(0.0065, len, 0.003);
      t.rotateZ(a - Math.PI / 2);
      t.translate(Math.cos(a) * (0.985 - len / 2), Math.sin(a) * (0.985 - len / 2), side * (depth / 2 + bevel - 0.0005));
      ticks.push(t);
    }
  }
  const segmentGeometry = keep(merge([extrude(sector, depth, bevel), merge(ticks)], true));
  const segments = mesh(new THREE.InstancedMesh(segmentGeometry, [ceramic, engraving], SEGMENTS), outer);

  /* Middle ring: a mirror-chrome gimbal band, crowned on its outer face, on two pins across X into the scale. */
  const middle = new THREE.Group();
  root.add(middle);
  const middleBand = band([[0.752, -0.05, 0.01], [0.79, -0.05, 0.012], [0.8, 0, 0.03], [0.79, 0.05, 0.012], [0.752, 0.05, 0.01]], seg);
  const xPin = (from: number, to: number, r: number) => {
    const g = new THREE.CylinderGeometry(r, r, Math.abs(to - from), 24).rotateZ(Math.PI / 2);
    return [g.clone().translate((from + to) / 2, 0, 0), g.translate(-(from + to) / 2, 0, 0)];
  };
  part(merge([middleBand, ...xPin(0.795, 0.875, 0.016)]), chrome, middle);
  // Bearing caps where the pins enter the stoneware: satin, so the joint reads as a fitted part.
  const cap = new THREE.CylinderGeometry(0.03, 0.03, 0.02, 32).rotateZ(Math.PI / 2);
  part(merge([cap.clone().translate(0.86, 0, 0), cap.translate(-0.86, 0, 0)]), satin, middle);

  /* Inner ring: dark graphite with a coral inlay round its inside face (the illuminated pathway), on pins across Y
     into the chrome ring. It carries the prism on pins across its own X, like the old yoke. */
  const inner = new THREE.Group();
  middle.add(inner);
  part(band([[0.585, -0.04, 0.008], [0.625, -0.04, 0.01], [0.625, 0.04, 0.01], [0.585, 0.04, 0.008], [0.585, 0.011], [0.592, 0.007, 0.002], [0.592, -0.007, 0.002], [0.585, -0.011]], seg), graphite, inner);
  part(band([[0.5915, -0.0065], [0.5935, -0.0065], [0.5935, 0.0065], [0.5915, 0.0065]], seg), inlayMaterial, inner);
  const yPin = (from: number, to: number, r: number) => {
    const g = new THREE.CylinderGeometry(r, r, Math.abs(to - from), 24);
    return [g.clone().translate(0, (from + to) / 2, 0), g.translate(0, -(from + to) / 2, 0)];
  };
  // Pins on the prism's axis (X) and to the chrome ring (Y), and the spindle through the glass: all on axes the rings
  // turn about, so they belong to the inner ring and never need their own transform.
  const spindle = new THREE.CylinderGeometry(0.011, 0.011, 1.12, 24).rotateZ(Math.PI / 2);
  part(merge([...yPin(0.62, 0.757, 0.013), ...xPin(0.46, 0.6, 0.02), spindle]), chrome, inner);
  // Knurled coral knobs outside the ring on the prism's axis: forty straight ridges across the grip band.
  const knob = new THREE.LatheGeometry(fillet([[0, 0], [0.062, 0, 0.008], [0.074, 0.009, 0.005], [0.074, 0.062, 0.005], [0.064, 0.074, 0.008], [0, 0.074]]), 120);
  const kp = knob.attributes.position;
  for (let i = 0; i < kp.count; i += 1) {
    const x = kp.getX(i);
    const y = kp.getY(i);
    const z = kp.getZ(i);
    if (Math.hypot(x, z) < 0.07 || y < 0.015 || y > 0.058) continue;
    const ridge = 1 - 0.05 * Math.abs(Math.sin(Math.atan2(z, x) * 20));
    kp.setXYZ(i, x * ridge, y, z * ridge);
  }
  knob.computeVertexNormals();
  part(merge([knob.clone().rotateZ(-Math.PI / 2).translate(0.628, 0, 0), knob.rotateZ(Math.PI / 2).translate(-0.628, 0, 0)]), anodized, inner);

  /* The core: glass prism between satin spider plates, turning on the X pins, with the coil wound round the spindle. */
  const core = new THREE.Group();
  inner.add(core);
  const prismLength = 0.84;
  const prism = extrude(triangle(0.36, 0.022), prismLength, 0.012, Math.PI / 4).rotateY(Math.PI / 2);
  const prismMesh = part(prism, glass, core);
  prismMesh.castShadow = false; // clear glass casts a caustic, not a shadow
  prismMesh.layers.disable(2); // a second transmission pass for the floor reflection would cost more than it shows
  const plate = extrude(spider(0.42, 0.04, 0.02), 0.018, 0.005).rotateY(Math.PI / 2);
  part(merge([plate.clone().translate(prismLength / 2 + 0.026, 0, 0), plate.translate(-prismLength / 2 - 0.026, 0, 0)]), satin, core);
  class Helix extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(t: number, target = new THREE.Vector3()) {
      const a = t * Math.PI * 2 * 11;
      return target.set(-0.36 + t * 0.72, Math.cos(a) * 0.04, Math.sin(a) * 0.04);
    }
  }
  const coil = part(new THREE.TubeGeometry(new Helix(), 520, 0.0055, 6, false), coilMaterial, core);
  coil.castShadow = false;
  const glow = new THREE.PointLight('#ff6a3d', 0, 2, 2);

  /* Fragments: titanium blades. Seated on the rim, lifted onto the three orbits, or aligned as precise index marks. */
  const fragments = mesh(new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.1, 0.016, 0.006)), titanium, FRAGMENTS), root);
  fragments.frustumCulled = false;

  /* Trails: the three orbits as fine lines, merged into one draw. */
  const orbitBasis = ORBITS.map((o) => new THREE.Quaternion().setFromEuler(new THREE.Euler(o.tilt[0], o.tilt[1], 0)));
  const trailGeometry = keep(
    merge(
      ORBITS.map((o, k) => {
        const g = new THREE.TorusGeometry(o.radius, 0.0042, 3, 240);
        const p = g.attributes.position;
        const angle = new Float32Array(p.count);
        for (let i = 0; i < p.count; i += 1) angle[i] = Math.atan2(p.getY(i), p.getX(i));
        g.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1));
        g.setAttribute('aOrbit', new THREE.BufferAttribute(new Float32Array(p.count).fill(k), 1));
        return g.applyQuaternion(orbitBasis[k]);
      }),
    ),
  );
  const trailMaterial = keep(
    new THREE.ShaderMaterial({
      ...trailShader,
      uniforms: THREE.UniformsUtils.clone(trailShader.uniforms),
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    }),
  );
  const trails = new THREE.Mesh(trailGeometry, trailMaterial);
  trails.layers.set(TRAIL_LAYER);
  trails.frustumCulled = false;
  root.add(trails);

  /* Motes: half on the three orbits' planes, half on planes of their own, so the field reads as one cloud. */
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const moteData = new Float32Array(detail.motes * 4);
  const tiltData = new Float32Array(detail.motes * 2);
  for (let i = 0; i < detail.motes; i += 1) {
    const o = ORBITS[i % ORBITS.length];
    const own = i % 2 === 1;
    moteData.set([1.05 + 0.55 * rand() ** 1.4, rand() * Math.PI * 2, (0.012 + rand() * 0.04) * (rand() < 0.7 ? 1 : -1), rand()], i * 4);
    tiltData.set(own ? [(rand() - 0.5) * 1.8, (rand() - 0.5) * 1.8] : [o.tilt[0] + (rand() - 0.5) * 0.2, o.tilt[1] + (rand() - 0.5) * 0.2], i * 2);
  }
  const moteGeometry = keep(new THREE.BufferGeometry());
  moteGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(detail.motes * 3), 3));
  moteGeometry.setAttribute('aMote', new THREE.BufferAttribute(moteData, 4));
  moteGeometry.setAttribute('aTilt', new THREE.BufferAttribute(tiltData, 2));
  const moteMaterial = keep(
    new THREE.ShaderMaterial({
      ...moteShader,
      uniforms: THREE.UniformsUtils.clone(moteShader.uniforms),
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    }),
  );
  const motes = new THREE.Points(moteGeometry, moteMaterial);
  motes.layers.set(TRAIL_LAYER);
  motes.frustumCulled = false;
  root.add(motes);
  const mu = moteMaterial.uniforms;

  /* ---------- per frame ---------- */
  const m4 = new THREE.Matrix4();
  const rz = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qSeat = new THREE.Quaternion();
  const qOrbit = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const seat = new THREE.Vector3();
  const orbit = new THREE.Vector3();
  const align = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const phases = trailMaterial.uniforms.uPhase.value as number[];
  const envBase = new Map<THREE.MeshPhysicalMaterial, number>([[chrome, 1.15], [glass, 1.35], [satin, 1], [titanium, 1], [graphite, 1], [anodized, 1], [ceramic, 0.9], [engraving, 0.6], [coilMaterial, 0.3], [inlayMaterial, 0.4]]);

  return {
    root,
    light: glow,
    materials,
    apply(s, time, scale, look = { fade: 1, px: 1, spin: 0 }) {
      const t = time / 1000;
      // Ambient motion is small and bounded and never changes what the scroll set: the scale drifts, the rings breathe
      // a few hundredths of a radian, the coil turns and the blades travel their orbits.
      outer.rotation.z = s.dial + Math.sin(t * 0.11) * 0.02;
      for (let k = 0; k < SEGMENTS; k += 1) {
        const a = (k * Math.PI * 2) / SEGMENTS;
        const side = k % 2 ? 1 : -1;
        const out = s.spread * (1 + 0.18 * Math.sin(k * 1.7 + 0.4));
        q.setFromAxisAngle(v.set(-Math.sin(a), Math.cos(a), 0), side * s.layer * 0.5);
        m4.makeRotationFromQuaternion(q);
        m4.multiply(rz.makeRotationZ(a)).setPosition(Math.cos(a) * out, Math.sin(a) * out, side * s.layer * 0.35);
        segments.setMatrixAt(k, m4);
      }
      segments.instanceMatrix.needsUpdate = true;

      middle.rotation.set(s.tiltA + Math.sin(t * 0.23) * 0.025, 0, 0);
      middle.position.z = s.layer * 0.18;
      inner.rotation.set(0, s.tiltB + Math.sin(t * 0.17 + 1) * 0.03, 0);
      inner.position.z = s.layer * 0.12;
      core.rotation.x = s.prism + Math.sin(t * 0.31) * 0.04;
      coil.rotation.x = t * 0.8;

      coilMaterial.emissiveIntensity = 0.9 + 3.6 * s.glow;
      inlayMaterial.emissiveIntensity = 0.25 + 2.8 * s.inlay;
      glow.intensity = s.glow * 5 * scale * scale * look.fade;
      glow.distance = 1.5 * scale;
      for (const [m, base] of envBase) m.envMapIntensity = base * s.env;

      // Blades: a weighted blend of three arrangements, so any stage between two keyframes is a real arrangement.
      const wOrbit = s.orbit;
      const wAlign = s.align * (1 - wOrbit);
      for (let o = 0; o < ORBITS.length; o += 1) phases[o] = t * ORBITS[o].speed * Math.PI * 2 + o * 0.9;
      for (let k = 0; k < FRAGMENTS; k += 1) {
        const a = (k * Math.PI * 2) / FRAGMENTS;
        seat.set(Math.cos(a) * (1.04 + s.spread), Math.sin(a) * (1.04 + s.spread), 0);
        qSeat.setFromAxisAngle(zAxis, a + Math.PI / 2);
        align.set(Math.cos(a) * 1.17, Math.sin(a) * 1.17, 0);
        q.setFromAxisAngle(zAxis, a); // aligned: radial, like index marks
        qSeat.slerp(q, wAlign);
        seat.lerp(align, wAlign);
        const o = k % ORBITS.length;
        const b = phases[o] + ((k - o) / ORBITS.length) * (Math.PI / 4);
        orbit.set(Math.cos(b) * ORBITS[o].radius, Math.sin(b) * ORBITS[o].radius, 0).applyQuaternion(orbitBasis[o]);
        qOrbit.setFromAxisAngle(zAxis, b + Math.PI / 2).premultiply(orbitBasis[o]);
        qSeat.slerp(qOrbit, wOrbit);
        seat.lerp(orbit, wOrbit);
        fragments.setMatrixAt(k, m4.compose(seat, qSeat, one));
      }
      fragments.instanceMatrix.needsUpdate = true;
      trailMaterial.uniforms.uTrail.value = s.trail;
      trailMaterial.uniforms.uFade.value = look.fade;
      trails.visible = s.trail > 0.002;

      mu.uTime.value = t;
      mu.uSpin.value = look.spin;
      mu.uMotes.value = s.motes;
      mu.uFade.value = look.fade;
      mu.uOrder.value = s.align * (1 - s.orbit);
      mu.uSpread.value = s.spread;
      mu.uPx.value = look.px * 0.016;
      motes.visible = s.motes > 0.002;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
