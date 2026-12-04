// "The instrument": a desk-scale optical object, modelled procedurally. A glazed stoneware dial with an engraved
// scale, floating on a turned graphite foot over a shadow reveal; a satin bearing and a chrome stem; a brushed-titanium
// yoke; and a chamfered glass prism held between satin end plates on chrome pins with knurled, coral-anodized knobs.
// All dimensions are in decimetres (the dial is ~27 cm across); the root sits on the floor at y = 0.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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

function lathe(profile: P[], segments = 128) {
  return new THREE.LatheGeometry(fillet(profile), segments);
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

/* ---------- the object ---------- */

export type Instrument = {
  root: THREE.Group;
  /** Turntable yaw (radians) — the yoke turns on the bearing over the engraved scale. */
  turntable: THREE.Group;
  /** Prism pivot (radians around X) — the prism, plates, pins and knobs turn together. */
  pivot: THREE.Group;
  dispose(): void;
};

export const PIVOT_Y = 1.7;

export function createInstrument(detail: { textureSize: number; segments: number }): Instrument {
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  const speckleMap = keep(speckle(detail.textureSize));
  speckleMap.repeat.set(5, 1);
  const brushMap = keep(brushed(detail.textureSize));
  brushMap.repeat.set(1, 6);

  const glazeMap = keep(mottle(detail.textureSize / 2, 17, 185, 110));
  glazeMap.repeat.set(3, 1);
  const ceramic = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#e4ded2',
      map: speckleMap,
      roughness: 0.55,
      roughnessMap: glazeMap,
      vertexColors: true, // baked occlusion, see the dial
      clearcoat: 1,
      clearcoatRoughness: 0.16,
    }),
  );
  const titanium = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#c3c6c9', // a touch cool, so it reads as titanium under the tungsten key rather than bronze
      metalness: 1,
      roughness: 0.38,
      roughnessMap: brushMap,
      anisotropy: 0.8,
    }),
  );
  // Five metals, told apart by roughness and tint rather than by colour: mirror chrome, satin, brushed titanium,
  // coral anodizing and dark graphite.
  const chrome = keep(new THREE.MeshPhysicalMaterial({ color: '#e6e5e1', metalness: 1, roughness: 0.05 }));
  const satin = keep(new THREE.MeshPhysicalMaterial({ color: '#bdbab4', metalness: 1, roughness: 0.24 }));
  const graphite = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#46474c',
      metalness: 1,
      roughness: 0.36,
      roughnessMap: brushMap, // turned: the streaks run round the circumference, like lathe marks
      clearcoat: 0.4,
      clearcoatRoughness: 0.22,
    }),
  );
  const anodized = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#ff5a3a',
      metalness: 0.92,
      roughness: 0.38,
      roughnessMap: brushMap,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    }),
  );
  const engraving = keep(new THREE.MeshStandardMaterial({ color: '#3a3632', roughness: 0.55, metalness: 0.2 }));
  const glass = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0,
      roughness: 0.02,
      transmission: 1,
      thickness: 0.85,
      ior: 1.52,
      dispersion: 1.3, // a trace of spectrum at the edges, not a rainbow across the faces
      attenuationColor: new THREE.Color('#dfe4ff'),
      attenuationDistance: 2.4,
      specularIntensity: 1,
      envMapIntensity: 1.35,
    }),
  );

  const root = new THREE.Group();
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = root) => {
    keep(geometry);
    const m = new THREE.Mesh(geometry, material);
    m.layers.enable(1); // contact-shadow casters
    m.layers.enable(2); // reflected in the floor
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const seg = detail.segments;

  // Foot: turned graphite, a little smaller than the dial, with a chamfered top edge that catches one line of light and
  // a recessed neck under the dial, so the stoneware floats over a dark shadow reveal.
  mesh(
    lathe(
      [
        [0, 0.012],
        [1.16, 0.012, 0.005],
        [1.16, 0, 0.005],
        [1.25, 0, 0.008],
        [1.272, 0.022, 0.008],
        [1.272, 0.098, 0.006],
        [1.246, 0.118, 0.004],
        [1.19, 0.118, 0.003],
        [1.19, 0.16],
        [0, 0.16],
      ],
      seg,
    ),
    graphite,
  );

  // Dial: flared stoneware wall, round-over, a grooved top with a recessed centre field.
  const dial = mesh(
    lathe(
      [
        [0, 0.148],
        [1.24, 0.148, 0.004],
        [1.3, 0.152, 0.008],
        [1.34, 0.27, 0.04],
        [1.27, 0.32, 0.03],
        [1.09, 0.32, 0.006],
        [1.07, 0.302, 0.006],
        [1.035, 0.302, 0.006],
        [1.015, 0.32, 0.006],
        [0.99, 0.32, 0.012],
        [0.95, 0.3, 0.01],
        [0, 0.3],
      ],
      seg,
    ),
    ceramic,
  );
  // Baked ambient occlusion: the glaze darkens where light cannot reach it — under the bearing's overhang, inside
  // the groove and along the foot. Stored as vertex colours, which multiply the glaze.
  {
    const p = dial.geometry.attributes.position;
    const ao = new Float32Array(p.count * 3);
    const step = THREE.MathUtils.smoothstep;
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i);
      const r = Math.hypot(p.getX(i), p.getZ(i));
      let v = 0.72 + 0.28 * step(y, 0.15, 0.24);
      if (y > 0.29) v *= 0.55 + 0.45 * step(r, 0.47, 0.82);
      if (y < 0.319 && r > 1.0 && r < 1.1) v *= 0.7;
      ao.fill(v, i * 3, i * 3 + 3);
    }
    dial.geometry.setAttribute('color', new THREE.BufferAttribute(ao, 3));
  }

  // Engraved scale: 120 ticks, longer every 5° and 15°... read as a dial from any angle.
  const tick = new THREE.BoxGeometry(0.012, 0.008, 1);
  keep(tick);
  const ticks = new THREE.InstancedMesh(tick, engraving, 120);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 120; i += 1) {
    const a = (i / 120) * Math.PI * 2;
    const len = i % 10 === 0 ? 0.1 : i % 5 === 0 ? 0.07 : 0.045;
    const r = 1.255 - len / 2;
    m4.compose(
      new THREE.Vector3(Math.cos(a) * r, 0.3205, Math.sin(a) * r),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2),
      new THREE.Vector3(1, 1, len),
    );
    ticks.setMatrixAt(i, m4);
  }
  ticks.receiveShadow = true;
  root.add(ticks);

  const turntable = new THREE.Group();
  root.add(turntable);

  // Bearing disc, its coral index mark, the stem and its anodized collar.
  mesh(lathe([[0, 0.3], [0.47, 0.3, 0.012], [0.47, 0.375, 0.022], [0.41, 0.392, 0.01], [0, 0.392]], seg), satin, turntable);
  // Index pointer over the engraved scale: turning the yoke reads off the dial.
  const index = mesh(new THREE.BoxGeometry(0.68, 0.01, 0.024), anodized, turntable);
  index.position.set(0.81, 0.333, 0);
  mesh(lathe([[0, 0.39], [0.074, 0.39, 0.01], [0.074, 0.66], [0, 0.66]], 48), chrome, turntable);
  mesh(lathe([[0.07, 0.44], [0.1, 0.44, 0.012], [0.112, 0.46, 0.01], [0.112, 0.505, 0.01], [0.1, 0.52, 0.012], [0.07, 0.52]], 64), anodized, turntable);

  // Yoke: a U milled from plate, bevelled, with a pin hole in each arm.
  const arm = 1.08;
  const armTop = (cx: number) =>
    Array.from({ length: 17 }, (_, k) => new THREE.Vector2(cx + Math.cos((k / 16) * Math.PI) * 0.08, PIVOT_Y + Math.sin((k / 16) * Math.PI) * 0.08));
  const yoke = new THREE.Shape([
    ...fillet([
      [-1.16, PIVOT_Y],
      [-1.16, 0.62, 0.09],
      [1.16, 0.62, 0.09],
      [1.16, PIVOT_Y],
    ]),
    ...armTop(arm).slice(1),
    ...fillet([
      [1.0, PIVOT_Y],
      [1.0, 0.8, 0.11],
      [-1.0, 0.8, 0.11],
      [-1.0, PIVOT_Y],
    ]).slice(1),
    ...armTop(-arm).slice(1, -1),
  ]);
  for (const x of [-arm, arm]) yoke.holes.push(new THREE.Path().absarc(x, PIVOT_Y, 0.03, 0, Math.PI * 2, true));
  mesh(extrude(yoke, 0.12, 0.016), titanium, turntable);

  // Prism assembly on the pivot.
  const pivot = new THREE.Group();
  pivot.position.y = PIVOT_Y;
  turntable.add(pivot);

  const prismLength = 1.8;
  const prism = extrude(triangle(0.95, 0.045), prismLength, 0.02, Math.PI / 4);
  prism.rotateY(Math.PI / 2);
  const prismMesh = mesh(prism, glass, pivot);
  prismMesh.castShadow = false; // clear glass casts a caustic, not a shadow
  prismMesh.layers.disable(2); // left out of the floor reflection, which would need a second transmission pass

  const plate = extrude(spider(1.07, 0.07, 0.034), 0.03, 0.008);
  plate.rotateY(Math.PI / 2);
  for (const s of [-1, 1]) {
    const p = mesh(plate.clone(), satin, pivot);
    p.position.x = s * (prismLength / 2 + 0.045);
  }
  keep(plate);

  const pin = new THREE.CylinderGeometry(0.026, 0.026, 0.3, 32);
  pin.rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) mesh(pin.clone(), chrome, pivot).position.x = s * 1.07;
  keep(pin);

  // Knurled knobs: a lathe profile whose radius is displaced into 40 straight ridges across the grip band.
  const knob = lathe([[0, 0], [0.1, 0, 0.012], [0.12, 0.014, 0.008], [0.12, 0.1, 0.008], [0.104, 0.12, 0.012], [0, 0.12]], 160);
  const pos = knob.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.115 || y < 0.024 || y > 0.09) continue;
    const a = Math.atan2(z, x);
    const ridge = 1 - 0.045 * Math.abs(Math.sin(a * 20));
    pos.setXYZ(i, x * ridge, y, z * ridge);
  }
  knob.computeVertexNormals();
  for (const s of [-1, 1]) {
    const g = knob.clone();
    g.rotateZ(-s * (Math.PI / 2));
    mesh(g, anodized, pivot).position.x = s * 1.17;
  }
  keep(knob);

  return {
    root,
    turntable,
    pivot,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
