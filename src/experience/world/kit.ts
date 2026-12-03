import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { QualityProfile } from '../quality';
import type { SceneDefinition, Vec3 } from '../types';

/** Everything about an environment's atmosphere and lighting that the director blends between environments. */
export interface Look {
  skyTop: string;
  skyBottom: string;
  /** Sun / light-source glow painted into the sky dome. */
  glow: string;
  glowDir: Vec3;
  glowStrength: number;
  /** Fog colour, also the sky's horizon colour so distant geometry melts into the sky. */
  fog: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  key: string;
  keyIntensity: number;
  keyDir: Vec3;
  rim: string;
  rimIntensity: number;
  /** Rim light position, relative to the environment origin. */
  rimPos: Vec3;
  rimDistance: number;
  exposure: number;
  /** Strength of the soft studio reflections every standard material picks up (metals need something to reflect). */
  envIntensity?: number;
  /** Soft wash behind the chapter copy, keeping it readable: RGB, then its opacity on the left and right edges. */
  scrim: readonly [r: number, g: number, b: number, left: number, right: number];
}

export interface Environment {
  /** Positioned at the scene origin by the director. */
  group: THREE.Group;
  look: Look;
  /** Called only while the environment is visible. `local` is the scene's own scroll progress, 0–1. */
  update(local: number, time: number): void;
}

export interface EnvironmentContext {
  scene: SceneDefinition;
  quality: QualityProfile;
}

export type EnvironmentFactory = (context: EnvironmentContext) => Environment;

/** Deterministic random numbers, so every visit builds the same world. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Scale a detail count (instances, segments) by the quality tier, never below 40% of the full-quality count. */
export function scaled(base: number, quality: QualityProfile) {
  return Math.max(1, Math.round(base * (0.4 + 0.6 * quality.geometryScale)));
}

export interface Placement {
  position: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
  color?: THREE.ColorRepresentation;
}

const dummy = new THREE.Object3D();
const tint = new THREE.Color();

/** One draw call for many copies of a mesh. */
export function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, placements: readonly Placement[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
  placements.forEach((placement, index) => {
    dummy.position.set(...placement.position);
    dummy.rotation.set(...(placement.rotation ?? [0, 0, 0]));
    if (typeof placement.scale === 'number') dummy.scale.setScalar(placement.scale);
    else dummy.scale.set(...(placement.scale ?? [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    if (placement.color !== undefined) mesh.setColorAt(index, tint.set(placement.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Volumetric-looking light: an additive, open-ended cone that is brightest near its top, fades towards the floor
 * and softens at its silhouette edges. Animate `uniforms.uTime` for a slow shimmer.
 */
export function shaftMaterial(color: THREE.ColorRepresentation, opacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vec3 viewNormal = normalize(normalMatrix * normal);
        vFacing = abs(dot(viewNormal, normalize(-viewPosition.xyz)));
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        float along = smoothstep(0.0, 0.75, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
        float edge = pow(vFacing, 2.2);
        float shimmer = 0.8 + 0.2 * sin(uTime * 0.5 + vUv.x * 18.85 + vUv.y * 3.0);
        gl_FragColor = vec4(uColor * along * edge * shimmer * uOpacity, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** An open cone of light, `height` tall, hanging down from its top at the origin. */
export function lightShaft(radiusTop: number, radiusBottom: number, height: number, material: THREE.Material) {
  const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32, 1, true);
  geometry.translate(0, -height / 2, 0);
  return new THREE.Mesh(geometry, material);
}

/** Energy that travels along a tube's length (uv.x). Animate `uniforms.uTime`. */
export function flowMaterial(color: THREE.ColorRepresentation, opacity: number, speed = 0.35) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
      uSpeed: { value: speed },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      void main() {
        float pulse = fract(vUv.x * 3.0 - uTime * uSpeed);
        float head = smoothstep(0.0, 0.08, pulse) * (1.0 - smoothstep(0.08, 0.55, pulse));
        float core = 0.22 + head * 1.6;
        gl_FragColor = vec4(uColor * core * uOpacity, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

let glowTexture: THREE.CanvasTexture | null = null;

/** A soft radial falloff, shared by every glow in the world. */
export function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.18, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

/** Many soft glows (lamps, embers, braziers) in one draw call. */
export function glowPoints(positions: readonly Vec3[], color: THREE.ColorRepresentation, size: number, opacity: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions.flat(), 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({
    map: getGlowTexture(),
    color,
    size,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  }));
}

/** A single large glow that always faces the camera. */
export function glowSprite(color: THREE.ColorRepresentation, size: number, opacity: number) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  sprite.scale.setScalar(size);
  return sprite;
}

/** A pool of light on a surface: a flat glow, facing +Y. */
export function lightPool(color: THREE.ColorRepresentation, size: number, opacity: number) {
  const geometry = new THREE.PlaneGeometry(size, size);
  geometry.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    map: getGlowTexture(),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
}

/** Frees the textures shared across environments. */
export function disposeShared() {
  glowTexture?.dispose();
  glowTexture = null;
}

/** The sky: a camera-following dome with a vertical gradient, a horizon that matches the fog and a light-source glow. */
export function createSky() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uBottom: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGlowDir: { value: new THREE.Vector3(0, 0, -1) },
    uGlowStrength: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      uniform vec3 uGlow;
      uniform vec3 uGlowDir;
      uniform float uGlowStrength;
      varying vec3 vDirection;
      void main() {
        vec3 direction = normalize(vDirection);
        float height = direction.y;
        vec3 color = height > 0.0
          ? mix(uHorizon, uTop, pow(smoothstep(0.0, 0.65, height), 0.75))
          : mix(uHorizon, uBottom, smoothstep(0.0, 0.4, -height));
        float facing = max(dot(direction, normalize(uGlowDir)), 0.0);
        color += uGlow * uGlowStrength * (pow(facing, 7.0) * 0.55 + pow(facing, 60.0) * 0.9);
        float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        color += (noise - 0.5) / 255.0;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(320, 48, 24), material);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** A Look resolved into three.js values, with world-space rim position, ready to blend without allocating. */
export class LookState {
  skyTop = new THREE.Color();
  skyBottom = new THREE.Color();
  glow = new THREE.Color();
  glowDir = new THREE.Vector3();
  glowStrength = 0;
  fog = new THREE.Color();
  fogDensity = 0;
  hemiSky = new THREE.Color();
  hemiGround = new THREE.Color();
  hemiIntensity = 0;
  key = new THREE.Color();
  keyIntensity = 0;
  keyDir = new THREE.Vector3();
  rim = new THREE.Color();
  rimIntensity = 0;
  rimPos = new THREE.Vector3();
  rimDistance = 0;
  exposure = 1;
  envIntensity = 0.3;
  scrim: [number, number, number, number, number] = [0, 0, 0, 0, 0];

  static from(look: Look, origin: Vec3) {
    const state = new LookState();
    state.skyTop.set(look.skyTop);
    state.skyBottom.set(look.skyBottom);
    state.glow.set(look.glow);
    state.glowDir.set(...look.glowDir).normalize();
    state.glowStrength = look.glowStrength;
    state.fog.set(look.fog);
    state.fogDensity = look.fogDensity;
    state.hemiSky.set(look.hemiSky);
    state.hemiGround.set(look.hemiGround);
    state.hemiIntensity = look.hemiIntensity;
    state.key.set(look.key);
    state.keyIntensity = look.keyIntensity;
    state.keyDir.set(...look.keyDir).normalize();
    state.rim.set(look.rim);
    state.rimIntensity = look.rimIntensity;
    state.rimPos.set(...look.rimPos).add(new THREE.Vector3(...origin));
    state.rimDistance = look.rimDistance;
    state.exposure = look.exposure;
    state.envIntensity = look.envIntensity ?? 0.3;
    state.scrim = [...look.scrim];
    return state;
  }

  copy(from: LookState) {
    return this.blend(from, from, 0);
  }

  blend(a: LookState, b: LookState, t: number) {
    const mix = (x: number, y: number) => x + (y - x) * t;
    this.skyTop.lerpColors(a.skyTop, b.skyTop, t);
    this.skyBottom.lerpColors(a.skyBottom, b.skyBottom, t);
    this.glow.lerpColors(a.glow, b.glow, t);
    this.glowDir.lerpVectors(a.glowDir, b.glowDir, t).normalize();
    this.glowStrength = mix(a.glowStrength, b.glowStrength);
    this.fog.lerpColors(a.fog, b.fog, t);
    this.fogDensity = mix(a.fogDensity, b.fogDensity);
    this.hemiSky.lerpColors(a.hemiSky, b.hemiSky, t);
    this.hemiGround.lerpColors(a.hemiGround, b.hemiGround, t);
    this.hemiIntensity = mix(a.hemiIntensity, b.hemiIntensity);
    this.key.lerpColors(a.key, b.key, t);
    this.keyIntensity = mix(a.keyIntensity, b.keyIntensity);
    this.keyDir.lerpVectors(a.keyDir, b.keyDir, t).normalize();
    this.rim.lerpColors(a.rim, b.rim, t);
    this.rimIntensity = mix(a.rimIntensity, b.rimIntensity);
    this.rimPos.lerpVectors(a.rimPos, b.rimPos, t);
    this.rimDistance = mix(a.rimDistance, b.rimDistance);
    this.exposure = mix(a.exposure, b.exposure);
    this.envIntensity = mix(a.envIntensity, b.envIntensity);
    for (let i = 0; i < 5; i += 1) this.scrim[i] = mix(a.scrim[i], b.scrim[i]);
    return this;
  }
}

/** Cheap deterministic 3D trig noise in about [-1, 1], for shaping procedural rock and terrain on the CPU. */
function trigNoise(x: number, y: number, z: number, phase: number) {
  return Math.sin(x * 5.1 + phase) * 0.45
    + Math.sin(z * 4.7 - phase * 1.3) * 0.35
    + Math.sin((x + z) * 9.3 + y * 7.1 + phase) * 0.15
    + Math.sin(y * 13 + x * 3.3 - phase) * 0.1;
}

/**
 * A floating island of unit size: a flat, weathered top (radius ≈ 1, at y ≈ 0) over a craggy, stratified underside
 * that tapers into an inverted spire about 2.3 units deep. Faceted on purpose: it reads as cut stone at a distance.
 */
export function rockIsland(seed: number, colors: { top: THREE.ColorRepresentation; rock: THREE.ColorRepresentation; deep: THREE.ColorRepresentation }) {
  const random = seeded(seed);
  const phase = random() * 20;
  const geometry = new THREE.IcosahedronGeometry(1, 4);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const top = new THREE.Color(colors.top);
  const rock = new THREE.Color(colors.rock);
  const deep = new THREE.Color(colors.deep);
  const color = new THREE.Color();
  const values: number[] = [];
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const n = trigNoise(x, y, z, phase);
    let height: number;
    let spread: number;
    if (y > 0.22) {
      height = n * 0.035;
      spread = 1 + n * 0.06;
      color.copy(top).multiplyScalar(0.92 + n * 0.1);
    } else {
      const depth = (0.22 - y) / 1.22;
      // Ledges every few strata, so the cliff reads as layered stone rather than a smooth cone.
      const ledge = Math.floor(depth * 7) / 7;
      height = -depth * 2.3 + n * 0.12;
      spread = Math.pow(1 - depth, 1.5) * (1 + n * 0.22) * (1 + (depth - ledge) * 0.35) + 0.02;
      const band = Math.sin(depth * 26 + n * 2) * 0.5 + 0.5;
      color.copy(rock).lerp(deep, Math.min(1, depth * 1.4)).multiplyScalar(0.82 + band * 0.24);
    }
    position.setXYZ(i, x * spread, height, z * spread);
    values.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(values, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A mountain range: a long ridge of sharp, eroded peaks, lit by the key light and faded by the fog into layered
 * silhouettes. `width` runs along x, `depth` along z; the crest sits on z = 0.
 */
export function mountainRange(seed: number, options: { width: number; depth: number; height: number; low: THREE.ColorRepresentation; high: THREE.ColorRepresentation; segments?: number }) {
  const random = seeded(seed);
  const phase = random() * 50;
  const segments = options.segments ?? 160;
  const geometry = new THREE.PlaneGeometry(options.width, options.depth, segments, 18).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const low = new THREE.Color(options.low);
  const high = new THREE.Color(options.high);
  const color = new THREE.Color();
  const values: number[] = [];
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const u = x / options.width;
    // Ridged noise: sharp crests where the waves fold over.
    let ridge = 0;
    let amplitude = 1;
    let frequency = 7;
    for (let octave = 0; octave < 4; octave += 1) {
      ridge += Math.pow(1 - Math.abs(Math.sin(u * frequency + phase * (octave + 1))), 2) * amplitude;
      amplitude *= 0.48;
      frequency *= 2.1;
    }
    const across = Math.exp(-Math.pow((z / options.depth) * 2.6, 2) * 2);
    const height = options.height * (ridge / 1.9) * across * (0.75 + 0.25 * Math.sin(u * 3 + phase)) + (random() - 0.5) * 0.6;
    position.setY(i, height);
    color.copy(low).lerp(high, Math.min(1, Math.max(0, height / options.height)));
    values.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(values, 3));
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
}

/**
 * An ocean of cloud in one draw call: a horizontal sheet whose density, self-shadowing and drift come from fbm noise
 * in world space, so neighbouring sheets and the camera's motion stay continuous. Fog fades it into the horizon.
 * Animate `uniforms.uTime`.
 */
export function cloudSea(options: { size: number; scale: number; lit: THREE.ColorRepresentation; shade: THREE.ColorRepresentation; opacity: number; sun: readonly [x: number, z: number]; cover?: number }) {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 },
    uScale: { value: options.scale },
    uLit: { value: new THREE.Color(options.lit) },
    uShade: { value: new THREE.Color(options.shade) },
    uSun: { value: new THREE.Vector2(...options.sun).normalize() },
    uOpacity: { value: options.opacity },
    uCover: { value: options.cover ?? 0.34 },
  }]);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vWorld;
      #include <fog_pars_vertex>
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xz;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uScale;
      uniform vec3 uLit;
      uniform vec3 uShade;
      uniform vec2 uSun;
      uniform float uOpacity;
      uniform float uCover;
      varying vec2 vWorld;
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 5; i++) {
          value += amplitude * noise(p);
          p = p * 2.03 + vec2(1.7, 9.2);
          amplitude *= 0.5;
        }
        return value;
      }
      void main() {
        vec2 p = vWorld * uScale + vec2(uTime * 0.010, uTime * 0.004);
        float density = fbm(p);
        // Light from the sun's side: denser cloud a step towards the sun shades the cloud behind it.
        float towardSun = fbm(p + uSun * 0.08);
        float light = clamp((density - towardSun) * 5.0 + 0.6, 0.0, 1.0);
        vec3 color = mix(uShade, uLit, light);
        color = mix(color, uLit, smoothstep(0.62, 0.9, density) * 0.35);
        float alpha = smoothstep(uCover, uCover + 0.36, density) * uOpacity;
        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(options.size, options.size).rotateX(-Math.PI / 2), material);
  return { mesh, uniforms };
}

/**
 * Bakes static meshes that share one material into a single geometry, so they cost one draw call. Each mesh's own
 * position, rotation and scale are baked in; the source geometries are disposed.
 */
export function mergeMeshes(meshes: readonly THREE.Mesh[], material: THREE.Material) {
  const geometries = meshes.map((mesh) => {
    mesh.updateMatrix();
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    mesh.geometry.dispose();
    return geometry;
  });
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  if (!merged) throw new Error('mergeMeshes: incompatible geometries');
  return new THREE.Mesh(merged, material);
}

const beamHelper = new THREE.Object3D();
/** A placement for a unit box (1 × 1 × 1) stretched into a beam from `from` to `to`. */
export function beam(from: Vec3, to: Vec3, thickness: number, depth = thickness): Placement {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  beamHelper.position.copy(start).lerp(end, 0.5);
  beamHelper.lookAt(end);
  const { x, y, z } = beamHelper.rotation;
  return { position: beamHelper.position.toArray() as Vec3, rotation: [x, y, z], scale: [thickness, depth, start.distanceTo(end)] };
}
