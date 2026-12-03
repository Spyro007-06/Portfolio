import * as THREE from 'three';
import type { Vec3 } from '../types';
import {
  getGlowTexture, glowPoints, instanced, lightShaft, rockIsland, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Expeditions — a sunlit terracotta canyon spanned by monumental arched bridges, a temple facade cut into its wall,
 * eroded rock spires and boulders on its floor, stratified buttes on the horizon, dust in the sunlight and a slow
 * flock circling overhead. The one bright environment: the Projects chapter is ivory with dark text,
 * shown on centred cards, so the canyon is framed symmetrically and the bridges carry the silhouette above them.
 *
 * Local space: the canyon runs along -z from z = +40; its floor is x = ±13, the walls step back in terraces.
 */

const look: Look = {
  skyTop: '#8fb0c6',
  skyBottom: '#e7cfae',
  glow: '#fff1d2',
  glowDir: [0.55, 0.45, -0.7],
  glowStrength: 1,
  fog: '#e6cba8',
  fogDensity: 0.0078,
  hemiSky: '#fcebd3',
  hemiGround: '#6e3520',
  hemiIntensity: 0.95,
  key: '#ffe3ba',
  keyIntensity: 3.8,
  keyDir: [18, 11, 5],
  rim: '#ffd1a0',
  rimIntensity: 0,
  rimPos: [0, 10, 0],
  rimDistance: 10,
  exposure: 0.94,
  scrim: [241, 232, 215, 0.45, 0.25],
};

const STRATA = ['#b5603a', '#c9774a', '#d9a074', '#a14e32', '#e2b48c', '#bf6d45', '#d48b5f'].map((hex) => new THREE.Color(hex));
const CANYON_NEAR = 40;
const CANYON_FAR = -210;

/** One canyon wall: terraced cliffs (vertical faces, then a ledge), banded strata, and a plateau on top. */
function canyonWall(side: -1 | 1, seed: number, quality: Parameters<EnvironmentFactory>[0]['quality']) {
  const random = seeded(seed);
  const along = scaled(240, quality);
  const up = 45;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const color = new THREE.Color();
  const phase = random() * 10;

  for (let i = 0; i <= along; i += 1) {
    const z = CANYON_NEAR + (CANYON_FAR - CANYON_NEAR) * (i / along);
    const height = 36 + Math.sin(z * 0.031 + phase) * 7 + Math.sin(z * 0.11 + phase * 2) * 2.5;
    for (let j = 0; j <= up; j += 1) {
      const u = j / up;
      const steps = u * 5;
      const terrace = Math.floor(steps) + THREE.MathUtils.smoothstep(steps % 1, 0.72, 1);
      // Broad weathering, then vertical rain-cut flutes, then a lip that overhangs each ledge.
      const erosion = Math.sin(z * 0.37 + u * 9 + phase) * 0.7 + Math.sin(z * 1.3 + u * 23) * 0.25
        + Math.abs(Math.sin(z * 1.9 + Math.sin(z * 0.21) * 2)) * -0.55
        - THREE.MathUtils.smoothstep(steps % 1, 0.55, 0.7) * 0.6;
      const plateau = j === up ? 70 : 0;
      const x = side * (13 + terrace * 2.9 + erosion + plateau);
      const y = j === up ? height : u * height;
      positions.push(x, y, z);

      const band = Math.floor(y / 1.7 + Math.sin(z * 0.05 + phase) * 1.3);
      color.copy(STRATA[((band % STRATA.length) + STRATA.length) % STRATA.length]);
      color.multiplyScalar(0.86 + random() * 0.2 + (j === up ? 0.08 : 0));
      colors.push(color.r, color.g, color.b);
    }
  }
  for (let i = 0; i < along; i += 1) {
    for (let j = 0; j < up; j += 1) {
      const a = i * (up + 1) + j;
      const b = a + up + 1;
      if (side > 0) indices.push(a, a + 1, b, b, a + 1, b + 1);
      else indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A monumental bridge: a solid span pierced by round-headed arches, extruded to its thickness. */
function bridgeGeometry(width: number, height: number, arches: number, thickness: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -3);
  shape.lineTo(width / 2, -3);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  const bay = width / arches;
  const archWidth = bay * 0.6;
  const spring = Math.min(height * 0.56, height - archWidth / 2 - 2.4);
  for (let i = 0; i < arches; i += 1) {
    const cx = -width / 2 + bay * (i + 0.5);
    const hole = new THREE.Path();
    hole.moveTo(cx - archWidth / 2, 0);
    hole.lineTo(cx + archWidth / 2, 0);
    hole.lineTo(cx + archWidth / 2, spring);
    hole.absarc(cx, spring, archWidth / 2, 0, Math.PI, false);
    hole.lineTo(cx - archWidth / 2, 0);
    shape.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -thickness / 2);
}

/** Ashlar coursing: offset blocks with mortar joints, tinted per block. White, so it multiplies the material colour. */
function masonryTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (context) {
    const random = seeded(77);
    context.fillStyle = '#c4b19d';
    context.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 4; row += 1) {
      for (let block = -1; block < 2; block += 1) {
        const tone = 232 + Math.floor(random() * 23);
        context.fillStyle = `rgb(${tone}, ${tone - 4}, ${tone - 10})`;
        context.fillRect(block * 128 + (row % 2) * 64 + 3, row * 64 + 3, 122, 58);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  // ExtrudeGeometry's UVs are in world units: two 2.6 m blocks across, four 1.1 m courses up.
  texture.repeat.set(1 / 5.2, 1 / 4.4);
  return texture;
}

/** A butte: a stratified table of rock with stepped ledges and a widening scree slope at its foot (unit size). */
function butteGeometry(seed: number) {
  const random = seeded(seed);
  const phase = random() * 10;
  const geometry = new THREE.CylinderGeometry(1, 1, 1, 22, 14);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const t = y + 0.5;
    const angle = Math.atan2(z, x);
    const ledge = Math.floor(t * 6) / 6;
    const erosion = Math.sin(angle * 5 + phase) * 0.06 + Math.sin(angle * 11 - phase * 2 + t * 9) * 0.04;
    // Sheer upper cliffs, ledges stepping out, a scree apron flaring at the foot.
    const radius = (1 + (t - ledge) * 0.12 + Math.pow(1 - t, 4) * 0.55) * (1 + erosion);
    if (Math.hypot(x, z) > 0.01) {
      position.setX(i, Math.cos(angle) * radius);
      position.setZ(i, Math.sin(angle) * radius);
    }
    color.copy(STRATA[Math.floor((t * 7 + erosion * 4 + 7) % STRATA.length)]);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const createExpeditions: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(7331);

  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, flatShading: true });
  group.add(new THREE.Mesh(canyonWall(-1, 11, quality), rock));
  group.add(new THREE.Mesh(canyonWall(1, 23, quality), rock));

  const sand = new THREE.Mesh(
    new THREE.PlaneGeometry(60, CANYON_NEAR - CANYON_FAR + 40).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#c48a5e', roughness: 1 }),
  );
  sand.position.set(0, 0, (CANYON_NEAR + CANYON_FAR) / 2);
  group.add(sand);
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(9, CANYON_NEAR - CANYON_FAR + 40).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#7d9a92', roughness: 0.12, metalness: 0.35 }),
  );
  river.position.set(-1.5, 0.08, (CANYON_NEAR + CANYON_FAR) / 2);
  group.add(river);

  // Three bridges, rising as the canyon deepens; the middle one carries an aqueduct tier.
  const sandstone = new THREE.MeshStandardMaterial({ color: '#d9a679', roughness: 0.86, metalness: 0.02 });
  const shadowStone = new THREE.MeshStandardMaterial({ color: '#a8714d', roughness: 0.9 });
  const masonry = new THREE.MeshStandardMaterial({ color: '#d9a679', map: masonryTexture(), roughness: 0.88, metalness: 0.02 });
  const bridges: { z: number; height: number; arches: number; width: number }[] = [
    { z: -26, height: 21, arches: 3, width: 62 },
    { z: -74, height: 27, arches: 5, width: 74 },
    { z: -132, height: 33, arches: 5, width: 84 },
  ];
  // Parapet and cornice: the horizontal lines that make a span read as masonry. Odd arch counts keep the
  // centre open for the camera's path.
  const parapets: Placement[] = [];
  const voussoirs: Placement[] = [];
  bridges.forEach(({ z, height, arches, width }, i) => {
    const span = new THREE.Mesh(bridgeGeometry(width, height, arches, 4.5), masonry);
    // The same arch layout bridgeGeometry cuts: a ring of wedge stones standing proud of both faces, keystone largest.
    const bay = width / arches;
    const radius = (bay * 0.6) / 2;
    const spring = Math.min(height * 0.56, height - radius - 2.4);
    for (let a = 0; a < arches; a += 1) {
      const cx = -width / 2 + bay * (a + 0.5);
      for (let v = 0; v <= 14; v += 1) {
        const angle = (v / 14) * Math.PI;
        const key = v === 7 ? 1.35 : 1;
        voussoirs.push({
          position: [cx + Math.cos(angle) * (radius + 0.45 * key), spring + Math.sin(angle) * (radius + 0.45 * key), z],
          rotation: [0, 0, angle - Math.PI / 2],
          scale: [radius * 0.19, 1.1 * key, 4.9],
        });
      }
    }
    span.position.set(0, 0, z);
    group.add(span);
    parapets.push({ position: [0, height + 0.6, z], scale: [width, 1.2, 5.4] });
    parapets.push({ position: [0, height - 0.5, z], scale: [width, 0.7, 5.2] });
    if (i === 1) {
      const tier = new THREE.Mesh(bridgeGeometry(width * 0.8, 7, 13, 3), shadowStone);
      tier.position.set(0, height + 1.2, z);
      group.add(tier);
    }
  });
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), shadowStone, [...parapets, ...voussoirs]));

  // Obelisks on the canyon floor, each with a gilded pyramidion.
  const obeliskSpots: [number, number][] = [[-10.5, -18], [10, -34], [-10.5, -58], [10, -66]];
  group.add(instanced(new THREE.CylinderGeometry(0.55, 1.05, 13, 4).translate(0, 6.5, 0), sandstone, obeliskSpots.map(([x, z]) => ({ position: [x, 0, z], rotation: [0, Math.PI / 4, 0] }))));
  group.add(instanced(
    new THREE.ConeGeometry(0.78, 1.6, 4).translate(0, 13.8, 0),
    new THREE.MeshStandardMaterial({ color: '#e0b56c', roughness: 0.3, metalness: 0.85 }),
    obeliskSpots.map(([x, z]) => ({ position: [x, 0, z], rotation: [0, Math.PI / 4, 0] })),
  ));

  // Stratified buttes beyond the canyon mouth, paling with distance.
  const mesas: Placement[] = Array.from({ length: 9 }, (_, i) => {
    const height = 26 + random() * 30;
    const radius = 10 + random() * 10;
    return {
      position: [-90 + i * 22 + (random() - 0.5) * 10, height / 2, CANYON_FAR - 40 - random() * 50],
      scale: [radius, height, radius * (0.7 + random() * 0.4)],
      rotation: [0, random() * Math.PI, 0],
      color: new THREE.Color('#ffffff').lerp(new THREE.Color('#f3dcc0'), random() * 0.5),
    };
  });
  group.add(instanced(butteGeometry(5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), mesas));

  // Eroded rock spires on the terraces and at the canyon mouth, and boulders half-buried on its floor: one draw call.
  const spireShape = rockIsland(61, { top: '#a14e32', rock: '#c9774a', deep: '#e2b48c' });
  const rocks: Placement[] = [];
  ([[-19, -12, 9], [21, -40, 12], [-22, -96, 14], [19, -118, 10], [-30, -170, 18], [32, -186, 16], [-14, 14, 6], [15, 6, 7.5]] as const).forEach(([x, z, height]) => {
    // Turned upside down, an island is a spire: its flat top buried, its tapering root pointing at the sky.
    rocks.push({ position: [x, -0.4, z], rotation: [Math.PI, random() * Math.PI, (random() - 0.5) * 0.12], scale: [height * 0.32, height / 2.3, height * 0.3] });
  });
  for (let i = 0; i < scaled(16, quality); i += 1) {
    const side = random() < 0.5 ? -1 : 1;
    const size = 0.6 + Math.pow(random(), 2) * 2.4;
    rocks.push({
      position: [side * (8.5 + random() * 4), size * 0.25, 18 - random() * 150],
      rotation: [(random() - 0.5) * 0.5, random() * Math.PI, (random() - 0.5) * 0.5],
      scale: [size, size * 0.55, size * (0.7 + random() * 0.5)],
    });
  }
  group.add(instanced(spireShape, rock, rocks));

  // A temple facade cut into the left wall: six columns, an entablature and pediment, and a dark doorway.
  const facadeX = -12.6;
  const facadeZ = -50;
  group.add(instanced(new THREE.CylinderGeometry(0.55, 0.62, 1, 14).translate(0, 0.5, 0), sandstone,
    Array.from({ length: 6 }, (_, i) => ({ position: [facadeX + 0.9, 1.2, facadeZ - 6.25 + i * 2.5] as Vec3, scale: [1, 11, 1] as Vec3 }))));
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), shadowStone, [
    { position: [facadeX + 0.4, 0.6, facadeZ], scale: [3.4, 1.2, 17] },
    { position: [facadeX + 0.6, 12.9, facadeZ], scale: [2.6, 1.4, 16.4] },
    { position: [facadeX - 0.3, 4.5, facadeZ], scale: [0.4, 6.6, 3.2], color: '#3a1c12' },
  ]));
  // The pediment: a low triangle drawn along the wall (local x → world z), extruded out towards the canyon (→ +x).
  const gable = new THREE.Shape([new THREE.Vector2(-8.2, 0), new THREE.Vector2(8.2, 0), new THREE.Vector2(0, 3)]);
  const pediment = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 1.8, bevelEnabled: false }).rotateY(Math.PI / 2), masonry);
  pediment.position.set(facadeX - 0.4, 13.6, facadeZ);
  group.add(pediment);

  // Dust hanging in the sunlit air of the canyon.
  const dustCount = scaled(220, quality);
  const dust = glowPoints(Array.from({ length: dustCount }, () => [
    (random() - 0.5) * 24,
    2 + random() * 26,
    20 - random() * 140,
  ] as Vec3), '#fff0d6', 0.22, 0.5);
  group.add(dust);

  // Sunlight raking down into the canyon from the upper right.
  const sun = shaftMaterial('#ffe0b0', 0.22);
  [
    { x: 24, z: -30, radius: 5 },
    { x: 30, z: -70, radius: 6.5 },
    { x: 20, z: -110, radius: 5.5 },
    { x: 34, z: -150, radius: 7 },
  ].forEach(({ x, z, radius }) => {
    const shaft = lightShaft(radius * 0.45, radius, 72, sun);
    shaft.position.set(x, 58, z);
    shaft.rotation.z = 0.42;
    group.add(shaft);
  });

  // Veils of haze hanging across the canyon, drifting.
  const hazeMaterial = new THREE.MeshBasicMaterial({ map: getGlowTexture(), color: '#f6e6cf', transparent: true, opacity: 0.32, depthWrite: false });
  const haze = new THREE.Group();
  [-45, -95, -150, -190].forEach((z, i) => {
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(150, 30), hazeMaterial);
    veil.position.set(0, 6 + i * 3, z);
    haze.add(veil);
  });
  group.add(haze);

  // A flock circling high above the canyon.
  const birdGeometry = new THREE.BufferGeometry();
  birdGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.9, 0.12, 0.2, 0, 0, -0.25, 0, 0, 0.35,
    0.9, 0.12, 0.2, 0, 0, 0.35, 0, 0, -0.25,
  ], 3));
  birdGeometry.computeVertexNormals();
  const flock = instanced(
    birdGeometry,
    new THREE.MeshBasicMaterial({ color: '#4b2c22', side: THREE.DoubleSide }),
    Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2;
      const radius = 18 + random() * 9;
      return {
        position: [Math.cos(angle) * radius, (random() - 0.5) * 5, Math.sin(angle) * radius] as const,
        rotation: [0, -angle, (random() - 0.5) * 0.5] as const,
        scale: 0.7 + random() * 0.5,
      };
    }),
  );
  const flockCenter = new THREE.Group();
  flockCenter.position.set(6, 44, -60);
  flockCenter.add(flock);
  group.add(flockCenter);

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      sun.uniforms.uTime.value = seconds;
      haze.position.x = Math.sin(seconds * 0.05) * 6;
      haze.children.forEach((veil, i) => { veil.position.y = 6 + i * 3 + Math.sin(seconds * 0.12 + i) * 0.8; });
      flockCenter.rotation.y = seconds * 0.06;
      dust.position.x = Math.sin(seconds * 0.07) * 1.5;
      dust.position.y = Math.sin(seconds * 0.11) * 0.6;
      flockCenter.position.y = 44 + Math.sin(seconds * 0.2) * 1.5 - local * 3;
    },
  };
};
