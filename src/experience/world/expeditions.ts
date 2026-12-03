import * as THREE from 'three';
import {
  getGlowTexture, instanced, lightShaft, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Expeditions — a sunlit terracotta canyon spanned by monumental arched bridges, mesas on the horizon, haze in the
 * air and a slow flock circling overhead. The one bright environment: the Projects chapter is ivory with dark text,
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
  const along = scaled(150, quality);
  const up = 30;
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
      const erosion = Math.sin(z * 0.37 + u * 9 + phase) * 0.7 + Math.sin(z * 1.3 + u * 23) * 0.25;
      const plateau = j === up ? 70 : 0;
      const x = side * (13 + terrace * 2.9 + erosion + plateau);
      const y = j === up ? height : u * height;
      positions.push(x, y, z);

      const band = Math.floor(y / 2.4 + Math.sin(z * 0.05 + phase) * 1.3);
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
  const bridges: { z: number; height: number; arches: number; width: number }[] = [
    { z: -26, height: 21, arches: 3, width: 62 },
    { z: -74, height: 27, arches: 5, width: 74 },
    { z: -132, height: 33, arches: 5, width: 84 },
  ];
  // Parapet and cornice: the horizontal lines that make a span read as masonry. Odd arch counts keep the
  // centre open for the camera's path.
  const parapets: Placement[] = [];
  bridges.forEach(({ z, height, arches, width }, i) => {
    const span = new THREE.Mesh(bridgeGeometry(width, height, arches, 4.5), sandstone);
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
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), shadowStone, parapets));

  // Obelisks on the canyon floor, each with a gilded pyramidion.
  const obeliskSpots: [number, number][] = [[-10.5, -18], [10, -34], [-10.5, -58], [10, -66]];
  group.add(instanced(new THREE.CylinderGeometry(0.55, 1.05, 13, 4).translate(0, 6.5, 0), sandstone, obeliskSpots.map(([x, z]) => ({ position: [x, 0, z], rotation: [0, Math.PI / 4, 0] }))));
  group.add(instanced(
    new THREE.ConeGeometry(0.78, 1.6, 4).translate(0, 13.8, 0),
    new THREE.MeshStandardMaterial({ color: '#e0b56c', roughness: 0.3, metalness: 0.85 }),
    obeliskSpots.map(([x, z]) => ({ position: [x, 0, z], rotation: [0, Math.PI / 4, 0] })),
  ));

  // Mesas beyond the canyon mouth.
  const mesas: Placement[] = Array.from({ length: 9 }, (_, i) => {
    const height = 26 + random() * 30;
    const radius = 10 + random() * 10;
    return {
      position: [-90 + i * 22 + (random() - 0.5) * 10, height / 2, CANYON_FAR - 40 - random() * 50],
      scale: [radius, height, radius * (0.7 + random() * 0.4)],
      rotation: [0, random() * Math.PI, 0],
      color: STRATA[i % STRATA.length].clone().lerp(new THREE.Color('#e6cba8'), 0.25),
    };
  });
  group.add(instanced(new THREE.CylinderGeometry(0.82, 1, 1, 7), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), mesas));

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
      flockCenter.position.y = 44 + Math.sin(seconds * 0.2) * 1.5 - local * 3;
    },
  };
};
