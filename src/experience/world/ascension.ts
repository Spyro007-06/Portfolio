import * as THREE from 'three';
import {
  getGlowTexture, glowSprite, instanced, scaled, seeded,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Ascension — a celestial landscape at the edge of dawn. Floating islands, each crowned with a small ring of
 * columns, climb out of a sea of cloud towards a gilded gate with a living portal; a ringed planet, a moon, stars
 * and a slow aurora fill the sky. The journey's end, and the Contact chapter's world.
 *
 * Local space: the cloud sea lies at y ≈ 0; the islands climb to the right of the Contact copy towards GATE.
 */

const look: Look = {
  skyTop: '#070a1c',
  skyBottom: '#171329',
  glow: '#e3a986',
  glowDir: [0.35, 0.12, -1],
  glowStrength: 0.3,
  fog: '#262142',
  fogDensity: 0.008,
  hemiSky: '#c9c4f0',
  hemiGround: '#2a2033',
  hemiIntensity: 0.75,
  key: '#ffd9a8',
  keyIntensity: 2.4,
  keyDir: [6, 4, -10],
  rim: '#8fa8ff',
  rimIntensity: 60,
  rimPos: [-10, 10, 10],
  rimDistance: 80,
  exposure: 1,
  scrim: [10, 10, 26, 0.62, 0],
};

const GATE = new THREE.Vector3(24, 31, -78);

/** A floating island: a noisy rock with a flattened, paler top and a tapering underside. */
function islandGeometry(seed: number) {
  const random = seeded(seed);
  const geometry = new THREE.IcosahedronGeometry(1, 3);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const top = new THREE.Color('#bdb5cf');
  const rock = new THREE.Color('#3a3550');
  const phase = random() * 10;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    let y = position.getY(i);
    const z = position.getZ(i);
    const noise = Math.sin(x * 5 + phase) * 0.08 + Math.cos(z * 4.3 - phase) * 0.07 + Math.sin((x + z) * 9) * 0.03;
    const isTop = y > 0.18;
    // Below the waist the rock narrows into an inverted spire.
    const taper = y < 0 ? 1 + y * 0.6 : 1;
    y = isTop ? 0.18 + noise * 0.15 : y * (y < 0 ? 2.6 : 1) + noise;
    position.setXYZ(i, x * taper * (1 + noise), y, z * taper * (1 + noise));
    const color = isTop ? top : rock;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const createAscension: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(9001);

  // The sea of cloud.
  const puffs = scaled(150, quality);
  const clouds = instanced(
    new THREE.SphereGeometry(1, 12, 9),
    new THREE.MeshStandardMaterial({ color: '#9a92c4', roughness: 1, transparent: true, opacity: 0.2, depthWrite: false }),
    Array.from({ length: puffs }, () => ({
      position: [(random() - 0.5) * 240, (random() - 0.5) * 3 - 1, 30 - random() * 230] as const,
      scale: [8 + random() * 12, 1.8 + random() * 2.4, 6 + random() * 8] as const,
    })),
  );
  group.add(clouds);

  // The island stair, each island crowned with columns.
  const islands = new THREE.Group();
  group.add(islands);
  const islandPlacements: Placement[] = [];
  const columns: Placement[] = [];
  for (let i = 0; i < 8; i += 1) {
    const size = 2.2 + random() * 1.6;
    const x = 12 + i * 1.6 + Math.sin(i * 1.3) * 2.2;
    const y = 1 + i * 3.1;
    const z = -8 - i * 8;
    islandPlacements.push({ position: [x, y, z], scale: [size, size * 0.9, size], rotation: [0, random() * Math.PI, 0] });
    if (i % 2 === 0 || i === 7) {
      for (let c = 0; c < 6; c += 1) {
        const angle = (c / 6) * Math.PI * 2;
        columns.push({ position: [x + Math.cos(angle) * size * 0.5, y + size * 0.16 + 0.9, z + Math.sin(angle) * size * 0.5], scale: [1, 1, 1] });
      }
    }
  }
  islands.add(instanced(islandGeometry(42), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }), islandPlacements));
  islands.add(instanced(
    new THREE.CylinderGeometry(0.11, 0.14, 1.8, 10),
    new THREE.MeshStandardMaterial({ color: '#e8dfcc', roughness: 0.6, emissive: '#3a2a10', emissiveIntensity: 0.2 }),
    columns,
  ));

  // The gate: a gilded ring around a living portal, with broken arcs orbiting it.
  const gate = new THREE.Group();
  gate.position.copy(GATE);
  gate.rotation.y = -0.25;
  group.add(gate);
  const gold = new THREE.MeshStandardMaterial({ color: '#e2bf7e', roughness: 0.28, metalness: 0.92, emissive: '#7a5520', emissiveIntensity: 0.45 });
  gate.add(new THREE.Mesh(new THREE.TorusGeometry(9, 0.42, 16, 192), gold));
  gate.add(new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.08, 8, 192), gold));
  const portal = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float a = atan(p.y, p.x);
        float swirl = sin(a * 3.0 + r * 9.0 - uTime * 0.6) * 0.5 + 0.5;
        float veil = sin(a * 7.0 - r * 5.0 + uTime * 0.35) * 0.5 + 0.5;
        float core = pow(1.0 - r, 2.2);
        vec3 dawn = vec3(1.0, 0.82, 0.55);
        vec3 dusk = vec3(0.55, 0.5, 0.95);
        vec3 color = mix(dusk, dawn, core + swirl * 0.25) * (core * 1.3 + swirl * veil * 0.35 * (1.0 - r));
        float edge = 1.0 - smoothstep(0.85, 1.0, r);
        gl_FragColor = vec4(color * edge * 0.32, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  gate.add(new THREE.Mesh(new THREE.CircleGeometry(8.6, 96), portal));
  const arcs = new THREE.Group();
  [0, 2.1, 4.2].forEach((start, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(12 + i * 1.4, 0.14, 8, 64, 1.1 + i * 0.3), gold);
    arc.rotation.z = start;
    arcs.add(arc);
  });
  gate.add(arcs);
  const dawnGlow = glowSprite('#ffcf8f', 26, 0.14);
  dawnGlow.position.set(0, 0, -8);
  gate.add(dawnGlow);

  // The sky: a ringed planet, a moon, stars and an aurora. Fog would erase them at this distance.
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(40, 64, 32),
    new THREE.MeshStandardMaterial({ color: '#4a4f86', roughness: 0.85, emissive: '#14162e', emissiveIntensity: 0.6, fog: false }),
  );
  planet.position.set(170, 135, -300);
  group.add(planet);
  const planetRing = new THREE.Mesh(
    new THREE.RingGeometry(52, 80, 160),
    new THREE.MeshBasicMaterial({ map: getGlowTexture(), color: '#e2c48c', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false }),
  );
  planetRing.position.copy(planet.position);
  planetRing.rotation.set(Math.PI / 2.4, 0.3, 0.2);
  group.add(planetRing);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(5, 48, 24),
    new THREE.MeshBasicMaterial({ color: '#d9d4ea', fog: false }),
  );
  moon.position.set(-30, 92, -230);
  group.add(moon);

  const starCount = scaled(1400, quality);
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(1 - random() * 0.95);
    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * 260;
    starPositions[i * 3 + 1] = Math.cos(phi) * 260 + 10;
    starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 260 - 60;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: '#f2efff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false }));
  group.add(stars);

  const aurora = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z -= pow(p.x * 0.01, 2.0) * 30.0;
        p.y += sin(p.x * 0.025) * 6.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float x = vUv.x * 40.0;
        float bands = sin(x + uTime * 0.12 + sin(x * 0.37 + uTime * 0.07) * 2.5) * 0.5 + 0.5;
        float curtain = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float ends = smoothstep(0.0, 0.2, vUv.x) * (1.0 - smoothstep(0.8, 1.0, vUv.x));
        vec3 color = mix(vec3(0.3, 0.85, 0.75), vec3(0.6, 0.45, 0.95), vUv.y);
        gl_FragColor = vec4(color * pow(bands, 3.0) * curtain * ends * 0.06, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const auroraSheet = new THREE.Mesh(new THREE.PlaneGeometry(340, 70, 96, 1), aurora);
  auroraSheet.position.set(20, 96, -200);
  group.add(auroraSheet);

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      portal.uniforms.uTime.value = seconds;
      aurora.uniforms.uTime.value = seconds;
      arcs.rotation.z = seconds * 0.06;
      islands.position.y = Math.sin(seconds * 0.3) * 0.35;
      clouds.position.x = Math.sin(seconds * 0.03) * 4;
      // The portal opens a little wider as the camera climbs towards it.
      dawnGlow.material.opacity = 0.1 + local * 0.1;
      stars.rotation.y = seconds * 0.004;
    },
  };
};
