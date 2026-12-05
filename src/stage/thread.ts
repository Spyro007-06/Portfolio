// The live thread: one WebGL canvas fixed behind the page, drawing the strand that path.ts lays out. The camera is
// locked to the page: the scene's z = 0 plane is the document, one unit to one CSS pixel, under an off-axis frustum
// that keeps that plane exactly on the viewport, so the thread scrolls with the text while anything off the plane
// (the coil, the loops, the knot) moves in true perspective, and pointer parallax never shifts the line off its marks.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { build, headAt, pointAt, type Node, type Strand, type Thread } from './path';

export type Tier = 'high' | 'balanced';
/** What the page feeds each frame: scroll in px, pointer in −1…1 (already eased), intro progress 0…1, time in s. */
export type Frame = { scroll: number; px: number; py: number; intro: number; time: number };

/** The reading line, as a fraction of the viewport's height: the thread is drawn down to it. Mirrored in Stage.tsx. */
export const READ = 0.6;
const RADIAL = 10;
const CORAL = new THREE.Color('#ff684a');
const PERI = new THREE.Color('#a8b8ff');

/** A tube along a strand's samples, with parallel-transport frames (no twisting at the loops) and a radius per sample.
 *  Built in world space (y up), so the doc's y is flipped here. Carries the arc length and spin weight per vertex. */
function tube(strand: Strand) {
  const n = strand.rad.length;
  const P = strand.pos;
  const pos = new Float32Array(n * RADIAL * 3);
  const nor = new Float32Array(n * RADIAL * 3);
  const arc = new Float32Array(n * RADIAL);
  const spin = new Float32Array(n * RADIAL);
  const p = (i: number) => new THREE.Vector3(P[3 * i], -P[3 * i + 1], P[3 * i + 2]);
  const T = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const dir = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    T.subVectors(p(Math.min(n - 1, i + 1)), p(Math.max(0, i - 1))).normalize();
    if (i === 0) N.set(Math.abs(T.x) < 0.9 ? 1 : 0, Math.abs(T.x) < 0.9 ? 0 : 1, 0);
    N.addScaledVector(T, -N.dot(T));
    if (N.lengthSq() < 1e-8) N.set(-T.y, T.x, 0);
    N.normalize();
    B.crossVectors(T, N);
    const c = p(i);
    for (let v = 0; v < RADIAL; v += 1) {
      const a = (v / RADIAL) * Math.PI * 2;
      dir.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      const k = i * RADIAL + v;
      pos[3 * k] = c.x + dir.x * strand.rad[i];
      pos[3 * k + 1] = c.y + dir.y * strand.rad[i];
      pos[3 * k + 2] = c.z + dir.z * strand.rad[i];
      nor[3 * k] = dir.x;
      nor[3 * k + 1] = dir.y;
      nor[3 * k + 2] = dir.z;
      arc[k] = strand.s[i];
      spin[k] = strand.spin[i];
    }
  }
  const index = new Uint32Array((n - 1) * RADIAL * 6);
  let o = 0;
  for (let i = 0; i < n - 1; i += 1) {
    for (let v = 0; v < RADIAL; v += 1) {
      const a = i * RADIAL + v;
      const b = i * RADIAL + ((v + 1) % RADIAL);
      const c = a + RADIAL;
      const d = b + RADIAL;
      index.set([a, b, c, b, d, c], o);
      o += 6;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(arc, 1));
  g.setAttribute('aSpin', new THREE.BufferAttribute(spin, 1));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}

/** Satin metal that exists only up to `uHead`: the last stretch before it burns coral (the pen's tip cooling as it
 *  draws), periwinkle pulses run along what is drawn toward the tip, and the hero coil turns about its axis. */
function threadMaterial() {
  const uniforms = {
    uHead: { value: 0 },
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uSpinC: { value: new THREE.Vector3() },
    uSpinAxis: { value: new THREE.Vector3(0, 1, 0) },
    uHot: { value: CORAL },
    uCool: { value: PERI },
  };
  const material = new THREE.MeshStandardMaterial({ color: '#e9e3d6', metalness: 1, roughness: 0.3 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aS;
attribute float aSpin;
varying float vS;
uniform float uSpin;
uniform vec3 uSpinC;
uniform vec3 uSpinAxis;
vec3 spinAbout(vec3 v, float a) {
  float c = cos(a);
  return v * c + cross(uSpinAxis, v) * sin(a) + uSpinAxis * dot(uSpinAxis, v) * (1.0 - c);
}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
float spinA = uSpin * aSpin;
objectNormal = spinAbout(objectNormal, spinA);`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
transformed = spinAbout(transformed - uSpinC, spinA) + uSpinC;
vS = aS;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vS;
uniform float uHead;
uniform float uTime;
uniform vec3 uHot;
uniform vec3 uCool;`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
if (vS > uHead) discard;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float behind = uHead - vS;
float hot = exp(-behind / 150.0);
totalEmissiveRadiance += uHot * (hot * hot * 2.6 + hot * 0.45);
float ph = fract((vS - uTime * 380.0) / 1700.0);
float pulse = smoothstep(0.0, 0.018, ph) * (1.0 - smoothstep(0.018, 0.07, ph));
totalEmissiveRadiance += uCool * pulse * 0.75 * smoothstep(80.0, 520.0, behind);`,
      );
  };
  return { material, uniforms };
}

/** A soft round glow, white at the core: the tip of the thread and the halo of a lit milestone. */
function glowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,246,236,1)');
  g.addColorStop(0.12, 'rgba(255,190,160,0.9)');
  g.addColorStop(0.35, 'rgba(255,104,74,0.35)');
  g.addColorStop(1, 'rgba(255,104,74,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function createThread(canvas: HTMLCanvasElement, tier: Tier, nodes: Node[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const dpr = () => Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : 1.5);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = true;

  const main = threadMaterial();
  const extra = [threadMaterial(), threadMaterial()];
  const mainMesh = new THREE.Mesh(new THREE.BufferGeometry(), main.material);
  const extraMeshes = extra.map((m) => new THREE.Mesh(new THREE.BufferGeometry(), m.material));
  for (const mesh of [mainMesh, ...extraMeshes]) {
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  const glow = glowTexture();
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }));
  spark.renderOrder = 10;
  scene.add(spark);
  const light = new THREE.PointLight(CORAL, 0, 0, 2);
  scene.add(light);

  const beadGeometry = new THREE.SphereGeometry(1, 28, 18);
  type Bead = { mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>; halo: THREE.Sprite; s: number; lit: number };
  let beads: Bead[] = [];
  let thread: Thread | null = null;
  let unit = 1;

  const clearBeads = () => {
    for (const b of beads) {
      scene.remove(b.mesh, b.halo);
      b.mesh.material.dispose();
      b.halo.material.dispose();
    }
    beads = [];
  };

  /** Lay the thread along the page's nodes. Called again on every layout change (resize, fonts, late images). */
  const setNodes = (nodes: Node[]) => {
    unit = Math.min(1.35, Math.max(0.75, window.innerWidth / 1440));
    thread = build(nodes, unit);
    mainMesh.geometry.dispose();
    extraMeshes.forEach((m) => m.geometry.dispose());
    clearBeads();
    if (!thread) return;
    mainMesh.geometry = tube(thread.main);
    extraMeshes.forEach((m, i) => (m.geometry = thread!.strands[i] ? tube(thread!.strands[i]) : new THREE.BufferGeometry()));
    const s = thread.spin;
    if (s) {
      main.uniforms.uSpinC.value.set(s.x, -s.y, s.z);
      main.uniforms.uSpinAxis.value.set(s.ax, -s.ay, s.az).normalize();
    }
    beads = thread.beads.map((b) => {
      const mesh = new THREE.Mesh(beadGeometry, new THREE.MeshStandardMaterial({ color: '#e9e3d6', metalness: 1, roughness: 0.25, emissive: CORAL, emissiveIntensity: 0 }));
      mesh.position.set(b.x, -b.y, b.z);
      mesh.scale.setScalar(4.6 * unit);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      halo.position.copy(mesh.position);
      halo.scale.setScalar(64 * unit);
      scene.add(mesh, halo);
      return { mesh, halo, s: b.s, lit: 0 };
    });
  };

  let width = 0;
  let height = 0;
  let ratio = 0;
  const tip = { x: 0, y: 0, z: 0, spin: 0 };
  const tipV = new THREE.Vector3();
  const centre = new THREE.Vector3();
  let last = 0;

  const render = (f: Frame) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw !== width || vh !== height || dpr() !== ratio) {
      [width, height, ratio] = [vw, vh, dpr()];
      renderer.setPixelRatio(ratio);
      renderer.setSize(vw, vh, false);
    }
    const dt = Math.min(0.1, Math.max(0, f.time - last));
    last = f.time;

    // The page-locked, off-axis camera: the page plane fills the viewport exactly, wherever the pointer leans it.
    const D = vh * 1.25;
    const ox = f.px * 26 * unit;
    const oy = -f.py * 18 * unit;
    camera.position.set(vw / 2 + ox, -(f.scroll + vh / 2) + oy, D);
    camera.updateMatrixWorld();
    const near = 20;
    const k = near / D;
    camera.projectionMatrix.makePerspective((-vw / 2 - ox) * k, (vw / 2 - ox) * k, (vh / 2 - oy) * k, (-vh / 2 - oy) * k, near, D + 3000);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const read = f.scroll + vh * READ;
    let head = 0;
    if (thread) {
      head = Math.max(headAt(thread.main, read), f.intro * thread.intro);
      thread.strands.forEach((strand, i) => (extra[i].uniforms.uHead.value = headAt(strand, read)));
    }
    const angle = f.time * 0.22;
    main.uniforms.uHead.value = head;
    main.uniforms.uSpin.value = angle;
    for (const m of [main, ...extra]) m.uniforms.uTime.value = f.time;

    // The tip: the glow and its light ride the head, turned with the coil while it is still inside it.
    if (thread && head > 0) {
      pointAt(thread.main, head, tip);
      tipV.set(tip.x, -tip.y, tip.z);
      if (tip.spin > 0) {
        centre.copy(main.uniforms.uSpinC.value);
        tipV.sub(centre).applyAxisAngle(main.uniforms.uSpinAxis.value, angle * tip.spin).add(centre);
      }
      spark.position.copy(tipV);
      const flicker = 1 + 0.06 * Math.sin(f.time * 13) + 0.04 * Math.sin(f.time * 31);
      spark.scale.setScalar(96 * unit * flicker);
      light.position.copy(tipV).z += 40 * unit;
      light.intensity = 9e4 * unit * unit;
      spark.visible = true;
    } else {
      spark.visible = false;
      light.intensity = 0;
    }

    // Milestones light as the thread reaches them, and dim again if the reader goes back above them.
    for (const b of beads) {
      b.lit += ((head >= b.s ? 1 : 0) - b.lit) * Math.min(1, dt * 5);
      b.mesh.material.emissiveIntensity = b.lit * 1.6;
      b.halo.material.opacity = b.lit * 0.55;
    }

    renderer.render(scene, camera);
  };

  // Every program (thread, beads, glows) is compiled before the first visible frame, off the main thread where the
  // driver allows it.
  setNodes(nodes);
  await renderer.compileAsync(scene, camera);

  return {
    setNodes,
    render,
    dispose() {
      clearBeads();
      beadGeometry.dispose();
      mainMesh.geometry.dispose();
      extraMeshes.forEach((m) => m.geometry.dispose());
      [main, ...extra].forEach((m) => m.material.dispose());
      spark.material.dispose();
      glow.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}

export type ThreadView = Awaited<ReturnType<typeof createThread>>;
